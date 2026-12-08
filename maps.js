/* ============================================================================
   먼작귀 라이벌즈 PRO - maps.js
   7종 테마별 압도적 실사 랜드마크 전술 맵 생성기
   (도심 / 산 / 빌딩 / 창고 / 놀이터 / 아파트 / 학교)
   ============================================================================ */
'use strict';

window.MAPS = [
  { id: 'city', name: '도심', size: 170, sky: 0x7cb9e8, fog: 0x9ec5e8, desc: '고층 스카이라인·4거리 횡단보도·신호등·네온 상가·시내버스' },
  { id: 'mountain', name: '산', size: 180, sky: 0x87ceeb, fog: 0xaad4d0, desc: '거대 산봉우리·계단식 암벽 능선·소나무 군락·군용 초소·참호' },
  { id: 'building', name: '빌딩', size: 164, sky: 0x475569, fog: 0x64748b, desc: '초고층 마천루 옥상 헬기장·주변 빌딩숲·대형 공조기·냉각탑' },
  { id: 'warehouse', name: '창고', size: 168, sky: 0x1e293b, fog: 0x334155, desc: '초대형 철골 지붕 트러스·천장 크레인·물류 랙·2단 컨테이너·지게차' },
  { id: 'playground', name: '놀이터', size: 160, sky: 0x93c5fd, fog: 0xbfdbfe, desc: '초대형 미끄럼틀 성채·그네·시소·모래사장·목조 정자·공원숲' },
  { id: 'apartment', name: '아파트', size: 174, sky: 0xfdba74, fog: 0xfed7aa, desc: '노을빛 101~104동 고층 아파트·중앙 분수대·주차장·경비실' },
  { id: 'school', name: '학교', size: 166, sky: 0xbae6fd, fog: 0xe0f2fe, desc: '시계탑 적벽돌 본관·육상 트랙 운동장·축구골대·농구코트·국기게양대' }
];

function _makeSignTex(text, bgHex, fgHex) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex || '#0f172a'; ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = fgHex || '#ffffff'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = fgHex || '#ffffff'; ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  return new THREE.CanvasTexture(c);
}

function _makeMapMats() {
  return {
    asphalt: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.asphalt, bumpMap: PBR_TEXTURES.bump, bumpScale: 0.02, roughness: 0.9 }),
    grass: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.grass, bumpMap: PBR_TEXTURES.bump, bumpScale: 0.02, roughness: 0.94 }),
    sand: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.sand, bumpMap: PBR_TEXTURES.bump, bumpScale: 0.02, roughness: 0.92 }),
    conc: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.concrete, bumpMap: PBR_TEXTURES.concrete, bumpScale: 0.03, roughness: 0.85 }),
    brick: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.brick, bumpMap: PBR_TEXTURES.brick, bumpScale: 0.04, roughness: 0.82 }),
    wood: matWood(),
    glass: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.windowGlass, roughness: 0.14, metalness: 0.72, envMap: envMapTex }),
    steel: matMetal(0x475569, 0.40, 0.75),
    darkSteel: matMetal(0x1f2937, 0.35, 0.85),
    haz: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.hazard, roughness: 0.65 }),
    sandbag: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.sandbag, bumpMap: PBR_TEXTURES.sandbag, bumpScale: 0.04, roughness: 0.95 }),
    bark: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.bark, roughness: 0.92 }),
    rock: new THREE.MeshStandardMaterial({ color: 0x5c646d, map: PBR_TEXTURES.concrete, bumpMap: PBR_TEXTURES.bump, bumpScale: 0.06, roughness: 0.94 }),
    cliffDark: new THREE.MeshStandardMaterial({ color: 0x3f464e, map: PBR_TEXTURES.concrete, roughness: 0.95 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.88 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 }),
    bush: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9, transparent: true, opacity: 0.88 }),
    trackRed: new THREE.MeshStandardMaterial({ color: 0xb94a3e, roughness: 0.92 }),
    whiteLine: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    yellowLine: new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  };
}

/* ==================== SHARED REALISTIC PROP BUILDERS ==================== */
function _buildEnterableBuilding(hx, hz, wallMat, M, opts) {
  const o = opts || {};
  const w = o.w || 12, d = o.d || 12;
  const hw = w / 2, hd = d / 2;
  addColliderBox(hx - hw, 3.6, hz, 0.65, 7.2, d + 0.2, wallMat);
  addColliderBox(hx + hw, 3.6, hz, 0.65, 7.2, d + 0.2, wallMat);
  addColliderBox(hx - hw * 0.6, 3.6, hz - hd, w * 0.42, 7.2, 0.65, wallMat);
  addColliderBox(hx + hw * 0.6, 3.6, hz + hd, w * 0.42, 7.2, 0.65, wallMat);
  addColliderBox(hx + hw * 0.42, 5.6, hz - hd, w * 0.58, 3.2, 0.65, wallMat);
  addColliderBox(hx - hw * 0.42, 5.6, hz + hd, w * 0.58, 3.2, 0.65, wallMat);

  addColliderBox(hx, 3.6, hz, w - 0.2, 0.38, d - 0.2, M.conc);
  addColliderBox(hx, 7.2, hz, w + 0.6, 0.45, d + 0.6, M.conc);
  addColliderBox(hx - hw - 0.1, 7.9, hz, 0.4, 1.0, d + 0.6, M.conc);
  addColliderBox(hx + hw + 0.1, 7.9, hz, 0.4, 1.0, d + 0.6, M.conc);
  addColliderBox(hx, 7.9, hz - hd - 0.1, w + 0.6, 1.0, 0.4, M.conc);
  addColliderBox(hx, 7.9, hz + hd + 0.1, w + 0.6, 1.0, 0.4, M.conc);

  for (const wy of [2.0, 5.4]) {
    for (const wz of [-hd * 0.45, hd * 0.45]) {
      const pL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 0.14), M.glass);
      pL.position.set(hx - hw - 0.35, wy, hz + wz); pL.rotation.y = Math.PI / 2; mapGroup.add(pL);
      const pR = pL.clone(); pR.position.x = hx + hw + 0.35; mapGroup.add(pR);
    }
  }
  if (o.signText) {
    const smat = new THREE.MeshBasicMaterial({ map: _makeSignTex(o.signText, o.signBg || '#0f172a', o.signFg || '#00e5ff') });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.5, 0.35), smat);
    sign.position.set(hx, 4.3, hz + hd + 0.48); mapGroup.add(sign);
  }
  for (let s = 0; s < 7; s++) {
    addColliderBox(hx + hw - 2.2, 0.26 + s * 0.50, hz - hd + 2.2 + s * 1.05, 2.2, 0.48, 1.1, M.wood);
  }
  addColliderBox(hx - hw * 0.5, 8.05, hz - hd * 0.5, 2.0, 1.2, 1.6, M.steel);
}

function _buildVehicle(vx, vz, isBus, bodyColor, M, rotY) {
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.32, metalness: 0.58, envMap: envMapTex });
  const tireMat = matPolymer(0x121417);
  const rimMat = matMetal(0xd1d5db, 0.2, 0.92);
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const swap = rotY && Math.abs(Math.sin(rotY)) > 0.7;

  if (isBus) {
    addColliderBox(vx, 1.75, vz, swap ? 9.2 : 3.1, 2.7, swap ? 3.1 : 9.2, bodyMat);
    const ac = new THREE.Mesh(new THREE.BoxGeometry(swap ? 3.4 : 1.9, 0.4, swap ? 1.9 : 3.4), M.steel);
    ac.position.set(vx, 3.3, vz); mapGroup.add(ac);
    const win = new THREE.Mesh(new THREE.BoxGeometry(swap ? 7.6 : 3.18, 1.05, swap ? 3.18 : 7.6), M.glass);
    win.position.set(vx, 2.1, vz); mapGroup.add(win);
    const wheels = swap ? [[-2.9, -1.52], [-2.9, 1.52], [2.9, -1.52], [2.9, 1.52]] : [[-1.52, -2.9], [1.52, -2.9], [-1.52, 2.9], [1.52, 2.9]];
    wheels.forEach(([wx, wz]) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.36, 12), tireMat);
      if (swap) t.rotation.x = Math.PI / 2; else t.rotation.z = Math.PI / 2;
      t.position.set(vx + wx, 0.55, vz + wz); mapGroup.add(t);
    });
  } else {
    addColliderBox(vx, 1.0, vz, swap ? 5.2 : 2.5, 1.15, swap ? 2.5 : 5.2, bodyMat);
    addColliderBox(vx, 1.85, vz, swap ? 2.8 : 2.2, 0.85, swap ? 2.2 : 2.8, bodyMat);
    const win = new THREE.Mesh(new THREE.BoxGeometry(swap ? 2.9 : 2.26, 0.64, swap ? 2.26 : 2.9), M.glass);
    win.position.set(vx, 1.85, vz); mapGroup.add(win);
    const wheels = swap ? [[-1.6, -1.24], [-1.6, 1.24], [1.6, -1.24], [1.6, 1.24]] : [[-1.24, -1.6], [1.24, -1.6], [-1.24, 1.6], [1.24, 1.6]];
    wheels.forEach(([wx, wz]) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.30, 12), tireMat);
      if (swap) t.rotation.x = Math.PI / 2; else t.rotation.z = Math.PI / 2;
      t.position.set(vx + wx, 0.45, vz + wz);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.33, 8), rimMat);
      if (swap) r.rotation.x = Math.PI / 2; else r.rotation.z = Math.PI / 2;
      r.position.set(vx + wx, 0.45, vz + wz);
      mapGroup.add(t, r);
    });
    const hl = new THREE.Mesh(new THREE.BoxGeometry(swap ? 0.1 : 1.9, 0.22, swap ? 1.9 : 0.1), hlMat);
    hl.position.set(vx + (swap ? 2.62 : 0), 1.05, vz + (swap ? 0 : 2.62));
    const tl = new THREE.Mesh(new THREE.BoxGeometry(swap ? 0.1 : 1.9, 0.22, swap ? 1.9 : 0.1), tlMat);
    tl.position.set(vx - (swap ? 2.62 : 0), 1.05, vz - (swap ? 0 : 2.62));
    mapGroup.add(hl, tl);
  }
}

function _buildContainer(cx, cy, cz, rot90, colorHex, M) {
  const w = rot90 ? 3.1 : 8.6, d = rot90 ? 8.6 : 3.1;
  const cMat = new THREE.MeshStandardMaterial({
    color: colorHex, map: PBR_TEXTURES.corrugated, bumpMap: PBR_TEXTURES.corrugated, bumpScale: 0.05,
    roughness: 0.58, metalness: 0.42, envMap: envMapTex
  });
  addColliderBox(cx, cy + 1.85, cz, w, 3.7, d, cMat);
  [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.74, 0.22), M.steel);
    post.position.set(cx + px, cy + 1.87, cz + pz); mapGroup.add(post);
  });
}

function _buildSandbagBunker(bx, bz, rot90, M) {
  addColliderBox(bx, 0.72, bz, rot90 ? 1.25 : 4.4, 1.44, rot90 ? 4.4 : 1.25, M.sandbag, false);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const bag = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), M.sandbag);
      bag.scale.set(rot90 ? 0.78 : 1.15, 0.46, rot90 ? 1.15 : 0.78);
      const off = (col - 2) * 0.88 + (row % 2) * 0.2;
      bag.position.set(bx + (rot90 ? 0 : off), 0.22 + row * 0.34, bz + (rot90 ? off : 0));
      mapGroup.add(bag);
    }
  }
}

function _buildJerseyBarrier(bx, bz, rot90, M) {
  const w = rot90 ? 1.15 : 4.0, d = rot90 ? 4.0 : 1.15;
  addColliderBox(bx, 0.75, bz, w, 1.5, d, M.conc);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.28, d + 0.04), M.haz);
  strip.position.set(bx, 1.28, bz); mapGroup.add(strip);
}

function _buildPineTree(tx, tz, scale, M) {
  const s = scale || 1.0;
  addColliderBox(tx, 1.8 * s, tz, 0.7 * s, 3.6 * s, 0.7 * s, M.bark, false);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.42 * s, 3.6 * s, 8), M.bark);
  trunk.position.set(tx, 1.8 * s, tz);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.6 * s, 3.8 * s, 9), M.foliage); c1.position.set(tx, 4.2 * s, tz);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(2.0 * s, 3.2 * s, 9), M.foliageLight); c2.position.set(tx, 6.2 * s, tz);
  const c3 = new THREE.Mesh(new THREE.ConeGeometry(1.3 * s, 2.4 * s, 9), M.foliage); c3.position.set(tx, 7.9 * s, tz);
  mapGroup.add(trunk, c1, c2, c3);
}

function _buildBush(bx, bz, M) {
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(1.9, 8, 6), M.bush);
  b1.scale.set(1.3, 0.72, 1.2); b1.position.set(bx, 1.0, bz); mapGroup.add(b1);
}

function _buildStreetlight(lx, lz, dirSign, M) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 7.6, 8), M.steel); pole.position.set(lx, 3.8, lz);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), M.steel); arm.position.set(lx + dirSign * 0.85, 7.55, lz);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.26), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  bulb.position.set(lx + dirSign * 1.55, 7.42, lz);
  mapGroup.add(pole, arm, bulb);
}

/* ==================== 7 UNMISTAKABLE REALISTIC THEME BUILDERS ==================== */
const MAP_THEMES = {

  // 1. 도심 (City): Surrounding Skyscraper Skyline, 4-Way Crosswalk Intersection, Neon Shops, Traffic Lights, City Buses
  city: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    // Surrounding Downtown Skyscraper Skyline (Outside Perimeter for True City Atmosphere)
    for (let i = -3; i <= 3; i++) {
      const h1 = 26 + ((i * 17 + 40) % 28);
      const h2 = 30 + ((i * 23 + 50) % 32);
      const bN = new THREE.Mesh(new THREE.BoxGeometry(18, h1, 14), i % 2 === 0 ? M.conc : M.glass);
      bN.position.set(i * 26, h1 / 2, -half - 14);
      const bS = new THREE.Mesh(new THREE.BoxGeometry(18, h2, 14), i % 2 === 1 ? M.conc : M.glass);
      bS.position.set(i * 26, h2 / 2, half + 14);
      mapGroup.add(bN, bS);
    }
    // Crossroad White Zebra Crosswalks & Yellow Center Dividers
    for (let i = -3; i <= 3; i++) {
      const z1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.5), M.whiteLine); z1.rotation.x = -Math.PI / 2; z1.position.set(i * 3.0, 0.03, -16);
      const z2 = z1.clone(); z2.position.z = 16;
      const z3 = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.6), M.whiteLine); z3.rotation.x = -Math.PI / 2; z3.position.set(-16, 0.03, i * 3.0);
      const z4 = z3.clone(); z4.position.x = 16;
      mapGroup.add(z1, z2, z3, z4);
    }
    // 4 Corner Commercial Buildings with Neon Korean Signs
    const shopInfo = [
      [-34, -34, '24시 편의점', '#0284c7', '#ffffff'],
      [34, -34, '라이벌 카페', '#be123c', '#fef08a'],
      [-34, 34, '먼작귀 마트', '#047857', '#ffffff'],
      [34, 34, 'PRO PC방', '#4338ca', '#00e5ff']
    ];
    shopInfo.forEach(([x, z, txt, bg, fg], idx) => {
      _buildEnterableBuilding(x, z, idx % 2 === 0 ? M.conc : M.brick, M, { w: 14, d: 14, signText: txt, signBg: bg, signFg: fg });
    });
    // Traffic Lights
    [[-14, -14], [14, -14], [-14, 14], [14, 14]].forEach(([tx, tz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.8, 8), M.darkSteel); pole.position.set(tx, 3.4, tz);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.6, 0.45), M.darkSteel); box.position.set(tx, 6.2, tz);
      const redL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 })); redL.position.set(tx, 6.6, tz + 0.25);
      const grnL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e })); grnL.position.set(tx, 5.8, tz + 0.25);
      mapGroup.add(pole, box, redL, grnL);
    });
    _buildVehicle(0, 0, true, 0x2563eb, M, Math.PI / 2);
    _buildVehicle(-24, 2, false, 0xf59e0b, M, 0);
    _buildVehicle(24, -4, false, 0xf59e0b, M, 0);
    _buildVehicle(-6, -38, true, 0x059669, M, 0);
    _buildVehicle(8, 38, false, 0xdc2626, M, Math.PI / 2);
    [[-12, -24, false], [12, 24, false], [-28, 0, true], [28, 0, true], [0, -48, false], [0, 48, false]].forEach(([x, z, r]) => _buildJerseyBarrier(x, z, r, M));
    for (let i = -2; i <= 2; i++) { _buildStreetlight(-15, i * 24, 1, M); _buildStreetlight(15, i * 24, -1, M); }
  },

  // 2. 산 (REAL MOUNTAIN): Towering Mountain Peaks Surrounding Valley, Climbable Terraced Ridge, Rocky Cliffs, Dense Pine Forest, Military Outpost
  mountain: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
    // 1) Massive Surrounding Mountain Peaks Ring (Unmistakable Alpine Horizon!)
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const dist = half + 26 + (i % 3) * 10;
      const mh = 42 + (i % 4) * 16;
      const mr = 28 + (i % 3) * 8;
      const mx = Math.cos(ang) * dist, mz = Math.sin(ang) * dist;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), i % 2 === 0 ? M.cliffDark : M.rock);
      peak.position.set(mx, mh / 2 - 2, mz); mapGroup.add(peak);
      if (mh > 52) {
        const snowCap = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.36, mh * 0.36, 7), snowMat);
        snowCap.position.set(mx, mh * 0.82 - 2, mz); mapGroup.add(snowCap);
      }
    }

    // 2) Central Climbable Terraced Mountain Hill (3-Tier Stepped Ridge!)
    addColliderBox(0, 1.0, 0, 26, 2.0, 22, M.grass);
    addColliderBox(0, 2.8, 0, 17, 1.6, 14, M.rock);
    addColliderBox(0, 4.4, 0, 9, 1.6, 8, M.cliffDark);
    // Natural Rock Ramps up the North & South sides of the central ridge
    for (let s = 0; s < 5; s++) {
      addColliderBox(0, 0.35 + s * 0.72, -13 + s * 1.8, 4.8, 0.72, 2.0, M.rock);
      addColliderBox(0, 0.35 + s * 0.72, 13 - s * 1.8, 4.8, 0.72, 2.0, M.rock);
    }

    // 3) Jagged Cliff Boulders on Flanks
    [[-34, -26, 12, 6.5, 10], [34, 26, 12, 6.5, 10], [-38, 28, 11, 5.5, 9], [38, -28, 11, 5.5, 9]].forEach(([x, z, w, h, d]) => {
      addColliderBox(x, h / 2, z, w, h, d, M.rock);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(Math.min(w, d) * 0.65, h * 0.85, 6), M.cliffDark);
      spire.position.set(x, h + h * 0.3, z); mapGroup.add(spire);
    });

    // 4) 2 Wooden Military Mountain Outpost Cabins & Watchtowers
    _buildEnterableBuilding(-42, 0, M.wood, M, { w: 11, d: 11, signText: '산악 초소 A', signBg: '#3f4f32', signFg: '#fef08a' });
    _buildEnterableBuilding(42, 0, M.wood, M, { w: 11, d: 11, signText: '산악 초소 B', signBg: '#3f4f32', signFg: '#fef08a' });

    // 5) Sandbag Foxholes & Trenches
    [[-16, -24, false], [16, 24, false], [-24, 14, true], [24, -14, true], [0, -48, false], [0, 48, false]].forEach(([x, z, r]) => _buildSandbagBunker(x, z, r, M));

    // 6) Dense Pine Forest (36 trees) & Mountain Bushes
    for (let i = 0; i < 36; i++) {
      const tx = (rand() - 0.5) * (mapCfg.size - 22);
      const tz = (rand() - 0.5) * (mapCfg.size - 32);
      if (Math.abs(tx) < 16 && Math.abs(tz) < 15) continue;
      if (Math.abs(Math.abs(tx) - 42) < 9 && Math.abs(tz) < 9) continue;
      _buildPineTree(tx, tz, 0.95 + rand() * 0.8, M);
    }
    for (let i = 0; i < 18; i++) _buildBush((rand() - 0.5) * (mapCfg.size - 24), (rand() - 0.5) * (mapCfg.size - 34), M);
  },

  // 3. 빌딩 (Skyscraper Rooftop): Helipad 'H', Neighboring Glass Towers, HVAC Chillers, Cooling Towers
  building: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    // Neighboring Skyscraper Towers rising around the rooftop edge
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const bx = Math.cos(ang) * (half + 26), bz = Math.sin(ang) * (half + 26);
      const bh = 36 + (i % 4) * 14;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(20, bh, 20), i % 2 === 0 ? M.glass : M.conc);
      tower.position.set(bx, bh / 2 - 12, bz); mapGroup.add(tower);
    }
    // Central Helipad Circle & 'H'
    const padRing = new THREE.Mesh(new THREE.TorusGeometry(11, 0.55, 8, 36), M.yellowLine); padRing.rotation.x = Math.PI / 2; padRing.position.set(0, 0.06, 0);
    const hL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 10), M.yellowLine); hL.rotation.x = -Math.PI / 2; hL.position.set(-3.2, 0.05, 0);
    const hR = hL.clone(); hR.position.x = 3.2;
    const hM = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.6), M.yellowLine); hM.rotation.x = -Math.PI / 2; hM.position.set(0, 0.05, 0);
    mapGroup.add(padRing, hL, hR, hM);

    [[-32, -26], [32, -26], [-32, 26], [32, 26]].forEach(([x, z]) => _buildEnterableBuilding(x, z, M.conc, M, { w: 13, d: 11 }));
    [[-18, 0], [18, 0], [0, -32], [0, 32], [-48, 0], [48, 0]].forEach(([x, z]) => {
      addColliderBox(x, 1.6, z, 5.2, 3.2, 3.4, M.steel);
      for (const fx of [-1.2, 1.2]) {
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.15, 14), M.darkSteel);
        fan.position.set(x + fx, 3.28, z); mapGroup.add(fan);
      }
    });
    [[-22, -46], [22, -46], [-22, 46], [22, 46]].forEach(([x, z]) => {
      addColliderBox(x, 2.5, z, 4.4, 5.0, 4.4, M.steel, false);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 5.0, 16), M.steel); cyl.position.set(x, 2.5, z); mapGroup.add(cyl);
    });
    for (let i = 0; i < 10; i++) {
      const bx = (rand() - 0.5) * (mapCfg.size - 32), bz = (rand() - 0.5) * (mapCfg.size - 40);
      if (Math.hypot(bx, bz) < 13) continue;
      _buildJerseyBarrier(bx, bz, i % 2 === 0, M);
    }
    const h = half - 3;
    [[-h, -h], [h, -h], [-h, h], [h, h]].forEach(([bx, bz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 11, 8), M.steel); mast.position.set(bx, 5.5, bz);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff1e42 })); beacon.position.set(bx, 11.2, bz);
      mapGroup.add(mast, beacon);
    });
  },

  // 4. 창고 (REAL INDUSTRIAL WAREHOUSE): Overhead Steel Roof Trusses, Gantry Crane, Hanging Industrial Lamps, Towering Pallet Racks, 2-Tier Containers, Forklifts
  warehouse: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    const beamMat = matMetal(0x334155, 0.45, 0.78);
    const craneYel = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4, metalness: 0.55 });
    const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

    // 1) Massive Overhead Steel Warehouse Roof Trusses, Columns & Hanging High-Bay Lamps
    for (let z = -60; z <= 60; z += 24) {
      // Left & Right Structural H-Columns
      const colL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 18, 1.1), beamMat); colL.position.set(-half + 4, 9, z);
      const colR = colL.clone(); colR.position.x = half - 4;
      // Overhead Steel Truss Girder Spanning Entire Warehouse
      const truss = new THREE.Mesh(new THREE.BoxGeometry(mapCfg.size - 6, 1.2, 0.9), beamMat); truss.position.set(0, 17.5, z);
      mapGroup.add(colL, colR, truss);
      // 3 Hanging High-Bay Industrial Lamps per Truss
      for (const lx of [-38, 0, 38]) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), M.darkSteel); cord.position.set(lx, 16.0, z);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.7, 10), M.darkSteel); shade.position.set(lx, 14.8, z);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), lampGlow); bulb.position.set(lx, 14.4, z);
        mapGroup.add(cord, shade, bulb);
      }
    }
    // Yellow Overhead Gantry Bridge Crane Spanning Center
    const craneBridge = new THREE.Mesh(new THREE.BoxGeometry(mapCfg.size - 10, 1.6, 2.6), craneYel);
    craneBridge.position.set(0, 14.2, -6);
    const craneHook = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 2.2), M.darkSteel);
    craneHook.position.set(8, 12.6, -6);
    mapGroup.add(craneBridge, craneHook);

    // 2) Yellow Floor Safety Walkway Lines
    for (const lx of [-24, 24]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.5, mapCfg.size - 20), M.yellowLine);
      line.rotation.x = -Math.PI / 2; line.position.set(lx, 0.03, 0); mapGroup.add(line);
    }

    // 3) Towering Industrial Pallet Racking Shelves (Left & Right Aisles)
    const rackOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 });
    [[-46, -24], [-46, 24], [46, -24], [46, 24]].forEach(([rx, rz]) => {
      addColliderBox(rx, 4.2, rz, 3.2, 8.4, 16, M.steel, false);
      for (const dz of [-7.6, 0, 7.6]) {
        for (const dx of [-1.4, 1.4]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 8.6, 0.24), M.steel);
          post.position.set(rx + dx, 4.3, rz + dz); mapGroup.add(post);
        }
      }
      for (const sy of [2.4, 5.2, 8.0]) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 15.6), rackOrange);
        shelf.position.set(rx, sy, rz); mapGroup.add(shelf);
        // Wooden Cargo Pallets sitting on shelves
        for (const pz of [-4.5, 0, 4.5]) {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 2.8), M.wood);
          crate.position.set(rx, sy + 1.0, rz + pz); mapGroup.add(crate);
        }
      }
    });

    // 4) Double-Stacked Shipping Container Maze
    const colors = [0x1e40af, 0x991b1b, 0x065f46, 0xb45309, 0x334155];
    [
      [-14, 0, -18, false, 0], [-14, 3.7, -18, false, 1],
      [14, 0, 18, false, 2], [14, 3.7, 18, false, 3],
      [0, 0, 0, true, 4], [-22, 0, 22, true, 0], [22, 0, -22, true, 1],
      [0, 0, -34, false, 1], [0, 0, 34, false, 0]
    ].forEach(([x, y, z, r, ci]) => _buildContainer(x, y, z, r, colors[ci], M));

    // 5) Yellow Forklifts & Red/Blue Oil Drums
    [[-10, 12], [10, -12], [-28, -36], [28, 36]].forEach(([fx, fz]) => {
      addColliderBox(fx, 1.1, fz, 2.0, 2.2, 3.2, craneYel);
      const mast = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.6, 0.25), M.darkSteel); mast.position.set(fx, 1.8, fz + 1.65);
      const fork1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 1.5), M.darkSteel); fork1.position.set(fx - 0.4, 0.25, fz + 2.35);
      const fork2 = fork1.clone(); fork2.position.x = fx + 0.4;
      mapGroup.add(mast, fork1, fork2);
    });
    const drumRed = matMetal(0xdc2626, 0.4, 0.6), drumBlue = matMetal(0x2563eb, 0.4, 0.6);
    for (let i = 0; i < 12; i++) {
      const px = (rand() - 0.5) * (mapCfg.size - 40), pz = (rand() - 0.5) * (mapCfg.size - 44);
      addColliderBox(px, 0.75, pz, 1.8, 1.5, 1.8, drumRed, false);
      for (const [dx, dz] of [[-0.45, -0.4], [0.45, -0.4], [0, 0.45]]) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.35, 12), i % 2 === 0 ? drumRed : drumBlue);
        drum.position.set(px + dx, 0.68, pz + dz); mapGroup.add(drum);
      }
    }
  },

  // 5. 놀이터 (Playground): Giant Central Slide Castle, Swings, Seesaws, Park Gazebos, Trees
  playground: function(mapCfg, M, rand) {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.45 });
    const yelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const grnMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45 });

    addColliderBox(0, 1.8, 0, 8.5, 3.6, 8.5, yelMat, false);
    [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 7.2, 10), blueMat); p.position.set(px, 3.6, pz); mapGroup.add(p);
    });
    addColliderBox(0, 3.6, 0, 9.0, 0.4, 9.0, yelMat);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.8, 4), redMat); roof.rotation.y = Math.PI / 4; roof.position.set(0, 8.4, 0); mapGroup.add(roof);
    for (let s = 0; s < 7; s++) {
      addColliderBox(-6.5 - s * 0.85, 0.25 + (6 - s) * 0.5, 0, 0.9, 0.45, 2.6, grnMat);
      addColliderBox(6.5 + s * 0.85, 0.25 + (6 - s) * 0.5, 0, 0.9, 0.45, 2.6, redMat);
    }
    [[-26, -24], [26, -24], [-26, 24], [26, 24]].forEach(([sx, sz]) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.0, 10), yelMat); bar.rotation.z = Math.PI / 2; bar.position.set(sx, 4.4, sz); mapGroup.add(bar);
      for (const ox of [-4.4, 4.4]) {
        const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.8, 8), blueMat); l1.position.set(sx + ox, 2.2, sz - 0.9); l1.rotation.x = 0.35;
        const l2 = l1.clone(); l2.position.z = sz + 0.9; l2.rotation.x = -0.35; mapGroup.add(l1, l2);
      }
      addColliderBox(sx, 1.0, sz, 8.6, 2.0, 1.4, blueMat, false);
    });
    [[-38, 0], [38, 0]].forEach(([gx, gz]) => _buildEnterableBuilding(gx, gz, M.wood, M, { w: 10, d: 10, signText: '어린이 쉼터', signBg: '#047857', signFg: '#fef08a' }));
    const playMats = [redMat, blueMat, yelMat, grnMat];
    for (let i = 0; i < 14; i++) {
      const bx = (rand() - 0.5) * (mapCfg.size - 32), bz = (rand() - 0.5) * (mapCfg.size - 40);
      if (Math.hypot(bx, bz) < 14) continue;
      if (i % 2 === 0) addColliderBox(bx, 0.85, bz, 4.5, 1.7, 0.9, playMats[i % 4]);
      else addColliderBox(bx, 0.65, bz, 3.4, 1.3, 1.1, M.wood);
    }
    for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2; _buildPineTree(Math.cos(ang) * 60, Math.sin(ang) * 56, 1.0, M); }
  },

  // 6. 아파트 (Korean Apartment Complex): 101~104동 High-Rise Towers, Central Fountain, Guard Booths, Parking Lot
  apartment: function(mapCfg, M, rand) {
    const blocks = [[-40, -28, '101동'], [40, -28, '102동'], [-40, 28, '103동'], [40, 28, '104동']];
    blocks.forEach(([ax, az, num]) => {
      _buildEnterableBuilding(ax, az, M.conc, M, { w: 16, d: 14, signText: `먼작귀 아파트 ${num}`, signBg: '#1e293b', signFg: '#ffd166' });
      const upper = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 14), M.conc); upper.position.set(ax, 16.5, az); mapGroup.add(upper);
      for (let fl = 0; fl < 5; fl++) {
        const winBand = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.9, 12.2), M.glass); winBand.position.set(ax, 9.6 + fl * 3.2, az); mapGroup.add(winBand);
      }
    });
    addColliderBox(0, 0.9, 0, 8.0, 1.8, 8.0, M.brick);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.25, 18), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.6 }));
    water.position.set(0, 1.85, 0); mapGroup.add(water);
    [[0, -48], [0, 48]].forEach(([gx, gz]) => {
      addColliderBox(gx, 1.6, gz, 4.2, 3.2, 3.2, M.brick);
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 3.32), M.glass); win.position.set(gx, 2.0, gz); mapGroup.add(win);
    });
    const carCols = [0xe2e8f0, 0x334155, 0x2563eb, 0xdc2626, 0x0f172a, 0x94a3b8];
    [[-16, -24], [-16, -12], [-16, 12], [-16, 24], [16, -24], [16, -12], [16, 12], [16, 24]].forEach(([cx, cz], idx) => {
      _buildVehicle(cx, cz, false, carCols[idx % carCols.length], M, Math.PI / 2);
    });
    for (let i = -2; i <= 2; i++) { _buildStreetlight(-8, i * 22, 1, M); _buildStreetlight(8, i * 22, -1, M); }
    for (let i = 0; i < 12; i++) _buildPineTree((i % 2 === 0 ? -56 : 56), -45 + Math.floor(i / 2) * 18, 1.0, M);
  },

  // 7. 학교 (REAL SCHOOL CAMPUS): Clock-Tower Red Brick Main School Building ("먼작귀 초등학교"), Red Athletic Track Oval, Soccer Field & Goals, Flagpole, Basketball Court, Bleachers, School Buses
  school: function(mapCfg, M, rand) {
    // 1) Iconic Red-Brick Main School Building (West Wing) with Central Clock Tower & School Signboard
    _buildEnterableBuilding(-46, 0, M.brick, M, { w: 15, d: 44, signText: '먼작귀 초등학교', signBg: '#7f1d1d', signFg: '#fef08a' });
    // Central Clock Tower atop Main School Building
    const clockBase = new THREE.Mesh(new THREE.BoxGeometry(6.5, 6.0, 6.5), M.brick); clockBase.position.set(-46, 10.5, 0);
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.25, 20), M.whiteLine);
    clockFace.rotation.z = Math.PI / 2; clockFace.position.set(-42.6, 11.0, 0);
    const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 3.2, 4), M.darkSteel);
    clockRoof.rotation.y = Math.PI / 4; clockRoof.position.set(-46, 15.1, 0);
    mapGroup.add(clockBase, clockFace, clockRoof);

    // East Wing Gymnasium Building
    _buildEnterableBuilding(46, 0, M.brick, M, { w: 14, d: 30, signText: '실내 체육관', signBg: '#1e3a8a', signFg: '#ffffff' });

    // 2) Red Clay Athletic Running Track Oval + Green Infield Grass
    const trackOuter = new THREE.Mesh(new THREE.PlaneGeometry(54, 104), M.trackRed);
    trackOuter.rotation.x = -Math.PI / 2; trackOuter.position.set(0, 0.02, 0);
    const infield = new THREE.Mesh(new THREE.PlaneGeometry(38, 84), M.grass);
    infield.rotation.x = -Math.PI / 2; infield.position.set(0, 0.03, 0);
    const centerCircle = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.25, 6, 32), M.whiteLine);
    centerCircle.rotation.x = Math.PI / 2; centerCircle.position.set(0, 0.05, 0);
    const midLine = new THREE.Mesh(new THREE.PlaneGeometry(38, 0.45), M.whiteLine);
    midLine.rotation.x = -Math.PI / 2; midLine.position.set(0, 0.05, 0);
    mapGroup.add(trackOuter, infield, centerCircle, midLine);

    // 3) Tall School Flagpole & Podium in Front of Main Building
    addColliderBox(-34, 0.6, 0, 4.0, 1.2, 6.0, M.conc);
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 12.5, 8), M.whiteLine);
    flagPole.position.set(-34, 7.2, 0);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 3.0), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
    flag.position.set(-34, 12.2, 1.6);
    mapGroup.add(flagPole, flag);

    // 4) North & South Soccer Goalposts with Back Frame
    [[0, -40], [0, 40]].forEach(([gx, gz]) => {
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), M.whiteLine); pL.position.set(gx - 4.5, 1.6, gz);
      const pR = pL.clone(); pR.position.x = gx + 4.5;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.2, 8), M.whiteLine); bar.rotation.z = Math.PI / 2; bar.position.set(gx, 3.2, gz);
      mapGroup.add(pL, pR, bar);
    });

    // 5) Outdoor Blue Basketball Court & Hoops
    const court = new THREE.Mesh(new THREE.PlaneGeometry(16, 26), new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.85 }));
    court.rotation.x = -Math.PI / 2; court.position.set(22, 0.04, -22); mapGroup.add(court);
    [[22, -34], [22, -10]].forEach(([hx, hz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8), M.darkSteel); pole.position.set(hx, 2.1, hz);
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.12), M.whiteLine); board.position.set(hx, 3.8, hz);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 14), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      hoop.rotation.x = Math.PI / 2; hoop.position.set(hx, 3.35, hz + (hz < -22 ? 0.45 : -0.45));
      mapGroup.add(pole, board, hoop);
      addColliderBox(hx, 2.0, hz, 0.8, 4.0, 0.8, M.darkSteel, false);
    });

    // 6) Stepped Spectator Bleachers (Climbable)
    for (let step = 0; step < 4; step++) addColliderBox(24 + step * 1.4, 0.35 + step * 0.6, 18, 1.4, 0.65, 22, M.conc);

    // 7) Yellow School Buses & Tactical Cover
    _buildVehicle(-14, -52, true, 0xfacc15, M, Math.PI / 2);
    _buildVehicle(14, 52, true, 0xfacc15, M, Math.PI / 2);
    [[-8, -18, false], [8, 18, false], [-10, 14, true], [10, -14, true]].forEach(([x, z, r]) => _buildJerseyBarrier(x, z, r, M));

    for (let i = -3; i <= 3; i++) { _buildPineTree(-64, i * 20, 1.0, M); _buildPineTree(64, i * 20, 1.0, M); }
  }
};

window.buildBattleMap = function(mapCfg) {
  clearGroup(mapGroup);
  clearGroup(entitiesGroup);
  clearGroup(fxGroup);
  mapColliders = [];
  colliderMeshes = [];

  battleScene.background = new THREE.Color(mapCfg.sky);
  battleScene.fog = new THREE.Fog(mapCfg.fog, 52, 225);

  const M = _makeMapMats();
  const half = mapCfg.size / 2;

  const groundMat = mapCfg.id === 'mountain' ? M.grass
    : (mapCfg.id === 'playground' || mapCfg.id === 'school') ? M.sand
    : mapCfg.id === 'warehouse' || mapCfg.id === 'building' ? M.conc
    : M.asphalt;

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(mapCfg.size + 40, mapCfg.size + 40), groundMat);
  ground.rotation.x = -Math.PI / 2;
  mapGroup.add(ground);

  const borderMat = (mapCfg.id === 'school' || mapCfg.id === 'playground') ? M.brick
    : mapCfg.id === 'mountain' ? M.cliffDark
    : M.conc;
  const wallH = mapCfg.id === 'building' ? 2.4 : mapCfg.id === 'warehouse' ? 18.0 : 8.0;
  addColliderBox(0, wallH / 2, -half, mapCfg.size, wallH, 2.2, borderMat);
  addColliderBox(0, wallH / 2, half, mapCfg.size, wallH, 2.2, borderMat);
  addColliderBox(-half, wallH / 2, 0, 2.2, wallH, mapCfg.size, borderMat);
  addColliderBox(half, wallH / 2, 0, 2.2, wallH, mapCfg.size, borderMat);

  let seed = mapCfg.id.charCodeAt(0) * 193 + mapCfg.size * 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const builder = MAP_THEMES[mapCfg.id] || MAP_THEMES.city;
  builder(mapCfg, M, rand);
};
