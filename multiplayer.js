/* ============================================================================
   먼작귀 라이벌즈 PRO - multiplayer.js
   Firebase Realtime Database 기반 실시간 1v1·3v3 멀티플레이 + 온라인 공용 랭킹보드 + 사격 가시화
   ============================================================================ */
'use strict';

(function() {
  const FB_URL_KEY = 'chiikawa_rivals_fb_url';
  const DEFAULT_FB_URL = 'https://chiikawa-rivals-default-rtdb.asia-southeast1.firebasedatabase.app';

  let fbApp = null;
  let fbDb = null;
  let mpConnected = false;

  window.MP = {
    active: false,
    isHost: false,
    roomCode: null,
    myTeam: 'ally',
    myKey: null,
    roomRef: null,
    remotePlayers: {},
    lastSyncTime: 0,
    onlineRankings: []
  };

  function getSavedFbUrl() {
    try { return localStorage.getItem(FB_URL_KEY) || DEFAULT_FB_URL; } catch (e) { return DEFAULT_FB_URL; }
  }

  function sanitizeKey(str) {
    return String(str || 'guest').replace(/[.#$\[\]\/]/g, '_').slice(0, 24);
  }

  window.initFirebaseMP = function(customUrl) {
    const url = (customUrl !== undefined ? customUrl : getSavedFbUrl()).trim().replace(/\/+$/, '');
    if (!url || !url.startsWith('https://')) {
      mpConnected = false;
      updateMPStatusUI('미연결 (Firebase DB 주소를 입력하세요)');
      return false;
    }
    try {
      localStorage.setItem(FB_URL_KEY, url);
      if (typeof firebase === 'undefined') {
        updateMPStatusUI('Firebase SDK 로드 실패');
        return false;
      }
      if (fbApp) {
        try { fbApp.delete(); } catch (e) {}
        fbApp = null; fbDb = null;
      }
      fbApp = firebase.initializeApp({ databaseURL: url }, 'chiikawa_mp_' + Date.now());
      fbDb = fbApp.database();
      mpConnected = true;
      updateMPStatusUI('✅ 온라인 서버 연결됨');
      window.syncOnlineRanking();
      return true;
    } catch (e) {
      mpConnected = false;
      updateMPStatusUI('연결 오류: DB 주소를 확인하세요');
      console.warn('Firebase init error:', e);
      return false;
    }
  };

  function updateMPStatusUI(text) {
    const el = document.getElementById('mp-status-text');
    if (el) el.textContent = text;
  }

  window.syncOnlineRanking = function() {
    if (!mpConnected || !fbDb) return;
    try {
      const acc = getAcc();
      if (!acc || acc.id === '게스트') return;
      const key = sanitizeKey(acc.id);
      fbDb.ref('rankings/' + key).set({
        id: acc.id,
        wins: acc.wins || 0,
        losses: acc.losses || 0,
        kills: acc.kills || 0,
        lp: acc.lp || { '1v1': 100, '3v3': 100, mirror: 100 },
        updatedAt: Date.now()
      });
    } catch (e) {}
  };

  window.fetchOnlineRankings = function(cb) {
    if (!mpConnected || !fbDb) { if (cb) cb([]); return; }
    fbDb.ref('rankings').once('value').then(snap => {
      const val = snap.val() || {};
      const list = Object.values(val);
      window.MP.onlineRankings = list;
      if (cb) cb(list);
    }).catch(() => { if (cb) cb([]); });
  };

  window.openMPModal = function() {
    document.getElementById('mp-modal').classList.add('active');
    const urlInput = document.getElementById('mp-fb-url');
    if (urlInput && !urlInput.value) urlInput.value = getSavedFbUrl();
    if (!mpConnected && getSavedFbUrl()) window.initFirebaseMP();
    renderMPRoomUI();
  };

  window.saveAndConnectFB = function() {
    const url = document.getElementById('mp-fb-url').value.trim();
    if (!url.startsWith('https://')) { showToast('https:// 로 시작하는 Firebase Realtime Database 주소를 입력하세요.'); return; }
    if (window.initFirebaseMP(url)) showToast('온라인 서버 연결 성공!');
  };

  window.createMPRoom = function() {
    if (!mpConnected || !fbDb) { showToast('먼저 상단에 Firebase DB 주소를 입력하고 연결하세요!'); return; }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const acc = getAcc();
    const myKey = sanitizeKey(acc.id) + '_' + Math.floor(Math.random() * 999);
    const modeId = (selectedModeId === '3v3') ? '3v3' : '1v1';

    window.MP.isHost = true;
    window.MP.roomCode = code;
    window.MP.myTeam = 'ally';
    window.MP.myKey = myKey;
    window.MP.roomRef = fbDb.ref('rooms/' + code);

    window.MP.roomRef.set({
      code, host: myKey, mode: modeId, mapId: selectedMapId, state: 'waiting',
      scores: { ally: 0, enemy: 0 }, createdAt: Date.now()
    }).then(() => {
      joinRoomPlayerNode(myKey, acc.id, 'ally');
      attachRoomListeners();
      showToast(`방 생성 완료! 코드: ${code}`);
    });
  };

  window.joinMPRoom = function() {
    if (!mpConnected || !fbDb) { showToast('먼저 상단에 Firebase DB 주소를 입력하고 연결하세요!'); return; }
    const code = document.getElementById('mp-code-input').value.trim();
    if (code.length !== 4) { showToast('4자리 방 코드를 입력하세요.'); return; }
    const ref = fbDb.ref('rooms/' + code);
    ref.once('value').then(snap => {
      const data = snap.val();
      if (!data) { showToast('존재하지 않는 방 코드입니다.'); return; }
      const list = Object.values(data.players || {});
      const allyCnt = list.filter(p => p.team === 'ally').length;
      const enemyCnt = list.filter(p => p.team === 'enemy').length;
      const maxPerTeam = data.mode === '3v3' ? 3 : 1;
      let team = enemyCnt < allyCnt ? 'enemy' : 'ally';
      if (team === 'ally' && allyCnt >= maxPerTeam) team = 'enemy';
      if (team === 'enemy' && enemyCnt >= maxPerTeam) { showToast('방 인원이 가득 찼습니다.'); return; }

      const acc = getAcc();
      const myKey = sanitizeKey(acc.id) + '_' + Math.floor(Math.random() * 999);
      window.MP.isHost = false; window.MP.roomCode = code; window.MP.myTeam = team;
      window.MP.myKey = myKey; window.MP.roomRef = ref;
      selectedModeId = data.mode; selectedMapId = data.mapId;

      joinRoomPlayerNode(myKey, acc.id, team);
      attachRoomListeners();
      showToast(`${code}번 방에 참가했습니다! (${team === 'ally' ? '블루팀' : '레드팀'})`);
    });
  };

  function joinRoomPlayerNode(myKey, displayName, team) {
    const pRef = window.MP.roomRef.child('players/' + myKey);
    const c = CHARACTERS.find(x => x.id === selectedCharId) || CHARACTERS[0];
    pRef.set({
      key: myKey, name: displayName, team, charId: selectedCharId,
      hp: c.hp, maxHp: c.hp, x: 0, y: 1.7, z: team === 'ally' ? 70 : -70,
      yaw: team === 'ally' ? 0 : Math.PI, dead: false
    });
    pRef.onDisconnect().remove();
  }

  function attachRoomListeners() {
    if (!window.MP.roomRef) return;
    window.MP.roomRef.on('value', snap => {
      const data = snap.val();
      if (!data) {
        if (window.MP.active) { showToast('방이 종료되었습니다.'); window.leaveMPRoom(); if (inBattle) exitBattle(); }
        return;
      }
      renderMPRoomUI(data);
      if (data.state === 'playing' && !inBattle) {
        selectedModeId = data.mode || '1v1'; selectedMapId = data.mapId || 'city';
        window.MP.active = true; closeModal('mp-modal'); startBattle(true);
      }
      if (inBattle && window.MP.active && data.scores) {
        allyScore = window.MP.myTeam === 'ally' ? (data.scores.ally || 0) : (data.scores.enemy || 0);
        enemyScore = window.MP.myTeam === 'ally' ? (data.scores.enemy || 0) : (data.scores.ally || 0);
        checkMatchEnd();
      }
      if (inBattle && window.MP.active && data.players) syncRemotePlayersInBattle(data.players);
    });

    // Visualize remote player gunshots (glowing bullet tracer + muzzle flash)
    const shotsRef = window.MP.roomRef.child('shots');
    shotsRef.on('child_added', snap => {
      const s = snap.val();
      if (!s || s.fromKey === window.MP.myKey) return;
      if (Date.now() - (s.ts || 0) > 2000) return;
      if (inBattle && typeof spawnBulletTracer === 'function') {
        const fromV = new THREE.Vector3(s.fx, s.fy, s.fz);
        const toV = new THREE.Vector3(s.tx, s.ty, s.tz);
        const isEnemy = s.team !== window.MP.myTeam;
        spawnBulletTracer(fromV, toV, isEnemy ? 0xff3b30 : 0x38bdf8);
        const rp = window.MP.remotePlayers[s.fromKey];
        if (rp && typeof triggerCharMuzzleFlash === 'function') triggerCharMuzzleFlash(rp.mesh);
      }
    });

    const hitsRef = window.MP.roomRef.child('hits/' + window.MP.myKey);
    hitsRef.on('child_added', snap => {
      const h = snap.val();
      if (!h) return;
      snap.ref.remove();
      if (inBattle && !player.dead) {
        damagePlayer(h.dmg || 20, !!h.isHead);
        if (player.dead && window.MP.roomRef) {
          const scoreTeam = window.MP.myTeam === 'ally' ? 'enemy' : 'ally';
          window.MP.roomRef.child('scores/' + scoreTeam).transaction(v => (v || 0) + 1);
          addKillfeed(`${h.fromName || '상대'} 🔫 ${getAcc().id}`);
        }
      }
    });
  }

  function renderMPRoomUI(roomData) {
    const lobbyBox = document.getElementById('mp-room-box');
    const entryBox = document.getElementById('mp-entry-box');
    if (!lobbyBox || !entryBox) return;
    if (!window.MP.roomCode || !roomData) {
      lobbyBox.style.display = 'none'; entryBox.style.display = 'flex'; return;
    }
    entryBox.style.display = 'none'; lobbyBox.style.display = 'flex';
    document.getElementById('mp-room-code-disp').textContent = roomData.code;
    const mpObj = MAPS.find(m => m.id === roomData.mapId) || MAPS[0];
    document.getElementById('mp-room-meta').textContent = `모드: ${roomData.mode} · 맵: ${mpObj.name}`;
    const players = Object.values(roomData.players || {});
    const allyList = players.filter(p => p.team === 'ally').map(p => `🔵 ${p.name}`).join(', ') || '대기 중...';
    const enemyList = players.filter(p => p.team === 'enemy').map(p => `🔴 ${p.name}`).join(', ') || '대기 중...';
    document.getElementById('mp-room-players').innerHTML = `<div><b>블루팀:</b> ${allyList}</div><div><b>레드팀:</b> ${enemyList}</div>`;
    document.getElementById('mp-start-btn').style.display = window.MP.isHost ? 'block' : 'none';
  }

  window.startMPBattleHost = function() {
    if (!window.MP.isHost || !window.MP.roomRef) return;
    window.MP.roomRef.update({ state: 'playing', scores: { ally: 0, enemy: 0 } });
  };

  window.leaveMPRoom = function() {
    if (window.MP.roomRef) {
      try {
        window.MP.roomRef.off();
        window.MP.roomRef.child('shots').off();
        if (window.MP.myKey) {
          window.MP.roomRef.child('hits/' + window.MP.myKey).off();
          window.MP.roomRef.child('players/' + window.MP.myKey).remove();
        }
        if (window.MP.isHost) window.MP.roomRef.remove();
      } catch (e) {}
    }
    window.MP.active = false; window.MP.isHost = false; window.MP.roomCode = null;
    window.MP.roomRef = null; window.MP.remotePlayers = {};
    renderMPRoomUI(null);
  };

  function syncRemotePlayersInBattle(playersMap) {
    const activeKeys = new Set();
    Object.values(playersMap).forEach(p => {
      if (p.key === window.MP.myKey) return;
      activeKeys.add(p.key);
      let rp = window.MP.remotePlayers[p.key];
      if (!rp) {
        const mesh = buildChiikawaModel(p.charId || 'chiikawa');
        if (typeof attachGunToCharacter === 'function') attachGunToCharacter(mesh);
        entitiesGroup.add(mesh);
        rp = {
          key: p.key,
          name: p.name + (p.team === window.MP.myTeam ? ' [아군]' : ' [적]'),
          team: p.team === window.MP.myTeam ? 'ally' : 'enemy',
          mesh,
          pos: new THREE.Vector3(p.x || 0, Math.max(0, (p.y || 1.7) - 1.7), p.z || 0),
          targetPos: new THREE.Vector3(p.x || 0, Math.max(0, (p.y || 1.7) - 1.7), p.z || 0),
          yaw: p.yaw || 0, hp: p.hp || 200, maxHp: p.maxHp || 200, dead: !!p.dead,
          flinchTimer: 0, hitFlashTimer: 0, runPhase: 0, isRemote: true
        };
        window.MP.remotePlayers[p.key] = rp;
      }
      rp.targetPos.set(p.x || 0, Math.max(0, (p.y || 1.7) - 1.7), p.z || 0);
      rp.yaw = p.yaw || 0; rp.hp = p.hp || 0; rp.maxHp = p.maxHp || 200; rp.dead = !!p.dead;
      rp.mesh.visible = !rp.dead;
    });
    Object.keys(window.MP.remotePlayers).forEach(k => {
      if (!activeKeys.has(k)) { entitiesGroup.remove(window.MP.remotePlayers[k].mesh); delete window.MP.remotePlayers[k]; }
    });
  }

  window.mpSendMyState = function(now) {
    if (!window.MP.active || !window.MP.roomRef || !window.MP.myKey) return;
    if (now - window.MP.lastSyncTime < 55) return;
    window.MP.lastSyncTime = now;
    window.MP.roomRef.child('players/' + window.MP.myKey).update({
      x: Math.round(player.pos.x * 100) / 100, y: Math.round(player.pos.y * 100) / 100,
      z: Math.round(player.pos.z * 100) / 100, yaw: Math.round(player.yaw * 100) / 100,
      hp: player.hp, maxHp: player.maxHp, dead: player.dead
    });
  };

  window.mpBroadcastShot = function(fromPos, toPos) {
    if (!window.MP.active || !window.MP.roomRef) return;
    const ref = window.MP.roomRef.child('shots').push({
      fromKey: window.MP.myKey, team: window.MP.myTeam,
      fx: Math.round(fromPos.x * 100) / 100, fy: Math.round(fromPos.y * 100) / 100, fz: Math.round(fromPos.z * 100) / 100,
      tx: Math.round(toPos.x * 100) / 100, ty: Math.round(toPos.y * 100) / 100, tz: Math.round(toPos.z * 100) / 100,
      ts: Date.now()
    });
    setTimeout(() => { try { ref.remove(); } catch (e) {} }, 1200);
  };

  window.mpSendHitToRemote = function(remoteKey, dmg, isHead, isMelee) {
    if (!window.MP.active || !window.MP.roomRef) return;
    window.MP.roomRef.child('hits/' + remoteKey).push({
      dmg, isHead: !!isHead, isMelee: !!isMelee, fromName: getAcc().id, ts: Date.now()
    });
  };

  window.mpUpdateRemoteMeshes = function(dt) {
    Object.values(window.MP.remotePlayers).forEach(rp => {
      if (rp.dead) return;
      const dist = rp.pos.distanceTo(rp.targetPos);
      rp.pos.lerp(rp.targetPos, Math.min(1, dt * 14));
      rp.mesh.position.copy(rp.pos); rp.mesh.rotation.y = rp.yaw + Math.PI;
      if (dist > 0.06) {
        rp.runPhase += dt * 12;
        const legL = rp.mesh.getObjectByName('legL'), legR = rp.mesh.getObjectByName('legR');
        if (legL && legR) { legL.rotation.x = Math.sin(rp.runPhase) * 0.6; legR.rotation.x = -Math.sin(rp.runPhase) * 0.6; }
      }
      if (typeof updateEntityHitReaction === 'function') updateEntityHitReaction(rp, dt);
    });
  };
})();
