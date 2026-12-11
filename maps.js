/* ============================================================================
   먼작귀 라이벌즈 PRO - maps.js
   7종 테마별 고밀도 전술 장애물 · 스폰 시야 차단 · 2층/옥상 완전 등반 계단 · 철창 도탄
   ============================================================================ */
'use strict';

window.MAPS = [
  { id: 'city', name: '도심', size: 170, sky: 0x7cb9e8, fog: 0x9ec5e8, desc: '2층·옥상 진입 상가·고밀도 차량/버스·공사장 철창·시야차단 교차로' },
  { id: 'mountain', name: '산', size: 180, sky: 0x87ceeb, fog: 0xaad4d0, desc: '5단 산봉우리 등반·울창한 소나무숲·거대 바위·2층/옥상 초소' },
  { id: 'building', name: '빌딩', size: 164, sky: 0x475569, fog: 0x64748b, desc: '옥상 헬기장·2층/옥상 기계실·대형 공조기·냉각탑·철창 난간' },
  { id: 'warehouse', name: '창고', size: 168, sky: 0x1e293b, fog: 0x334155, desc: 'H빔 트러스·2층 캣워크·문 열린 컨테이너 미로·철창·지게차' },
  { id: 'playground', name: '놀이터', size: 160, sky: 0x93c5fd, fog: 0xbfdbfe, desc: '미끄럼틀 타워·철제 정글짐·2층/옥상 쉼터·그네·시소·공원숲' },
  { id: 'apartment', name: '아파트', size: 174, sky: 0xfdba74, fog: 0xfed7aa, desc: '101~104동 2층·옥상 계단·분수대·고밀도 주차장·철제 담장' },
  { id: 'school', name: '학교', size: 166, sky: 0xbae6fd, fog: 0xe0f2fe, desc: '2층/옥상 본관·체육관·육상 트랙·농구장 철창·스탠드·스쿨버스' }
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
    steel: matMetal(0x475569, 0.35, 0.82),
    darkSteel: matMetal(0x1f2937, 0.30, 0.88),
    ironBar: matMetal(0x64748b, 0.24, 0.92),
    hBeam: matMetal(0x334155, 0.36, 0.85),
    haz: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.hazard, roughness: 0.65 }),
    sandbag: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.sandbag, bumpMap: PBR_TEXTURES.sandbag, bumpScale: 0.04, roughness: 0.95 }),
    bark: new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.bark, roughness: 0.92 }),
    rock: new THREE.MeshStandardMaterial({ color: 0x5c646d, map: PBR_TEXTURES.concrete, bumpMap: PBR_TEXTURES.bump, bumpScale: 0.06, roughness: 0.94 }),
    cliffDark: new THREE.MeshStandardMaterial({ color: 0x3f464e, map: PBR_TEXTURES.concrete, roughness: 0.95 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.88 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 }),
    bush: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9, transparent: true, opacity: 0.92 }),
    trackRed: new THREE.MeshStandardMaterial({ color: 0xb94a3e, roughness: 0.92 }),
    whiteLine: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    yellowLine: new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  };
}

/* ==================== SHARED REALISTIC PROP BUILDERS ==================== */

// 1. Iron Bar Cage / Metal Fence (Bullets ricochet!)
function _buildIronCageFence(cx, cz, length, height, rot90, M, baseY) {
  const y0 = baseY || 0;
  const h = height || 2.8;
  const w = rot90 ? 0.35 : length;
  const d = rot90 ? length : 0.35;
  addColliderBox(cx, y0 + h / 2, cz, w, h, d, M.ironBar, false, true);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(rot90 ? 0.14 : length, 0.12, rot90 ? length : 0.14), M.darkSteel);
  topRail.position.set(cx, y0 + h - 0.08, cz);
  const midRail = topRail.clone(); midRail.position.y = y0 + h * 0.5;
  const botRail = topRail.clone(); botRail.position.y = y0 + 0.14;
  mapGroup.add(topRail, midRail, botRail);

  const count = Math.max(3, Math.floor(length / 0.75));
  for (let i = 0; i <= count; i++) {
    const off = -length / 2 + (i / count) * length;
    const isEnd = (i === 0 || i === count);
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(isEnd ? 0.075 : 0.036, isEnd ? 0.075 : 0.036, h, 8),
      isEnd ? M.darkSteel : M.ironBar
    );
    bar.position.set(cx + (rot90 ? 0 : off), y0 + h / 2, cz + (rot90 ? off : 0));
    mapGroup.add(bar);
  }
}

// 2. Walkable Stepped Slope / Staircase (Smooth auto step-up climbing!)
function _buildClimbableRamp(x1, z1, x2, z2, yStart, yEnd, width, steps, mat, ricochet) {
  const n = Math.max(2, steps);
  const dx = (x2 - x1) / n, dz = (z2 - z1) / n, dy = (yEnd - yStart) / n;
  const horizLen = Math.hypot(x2 - x1, z2 - z1);
  const stepDepth = (horizLen / n) * 1.18;
  const alongZ = Math.abs(z2 - z1) >= Math.abs(x2 - x1);
  for (let i = 0; i < n; i++) {
    const sx = x1 + dx * (i + 0.5);
    const sz = z1 + dz * (i + 0.5);
    const syTop = yStart + dy * (i + 1);
    const stepH = Math.max(0.42, syTop - (yStart + dy * i) + 0.14);
    const sy = syTop - stepH / 2;
    addColliderBox(sx, sy, sz, alongZ ? width : stepDepth, stepH, alongZ ? stepDepth : width, mat, true, !!ricochet);
  }
}

// 3. Spawn Sightline-Blocker Wall (Prevents seeing enemies across map right at spawn!)
function _buildSpawnBlocker(half, mat, M, isNature) {
  const zOff = half - 22;
  for (const sgn of [-1, 1]) {
    const bz = sgn * zOff;
    if (isNature) {
      // Massive rocky ridge + pine trees blocking direct spawn sightline
      addColliderBox(0, 2.4, bz, 18, 4.8, 4.2, M.rock);
      _buildPineTree(-12, bz, 1.35, M);
      _buildPineTree(12, bz, 1.35, M);
      _buildPineTree(-22, bz + sgn * 4, 1.25, M);
      _buildPineTree(22, bz + sgn * 4, 1.25, M);
      addColliderBox(-28, 2.0, bz - sgn * 4, 8, 4.0, 4.0, M.cliffDark);
      addColliderBox(28, 2.0, bz - sgn * 4, 8, 4.0, 4.0, M.cliffDark);
    } else {
      // Solid 4.2m tall tactical concrete/brick cover wall with flanking side baffles
      addColliderBox(0, 2.1, bz, 18, 4.2, 1.4, mat);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(18.1, 0.45, 1.48), M.haz);
      stripe.position.set(0, 3.6, bz); mapGroup.add(stripe);
      addColliderBox(-20, 1.9, bz - sgn * 5, 10, 3.8, 1.2, mat);
      addColliderBox(20, 1.9, bz - sgn * 5, 10, 3.8, 1.2, mat);
    }
  }
}

// 4. Open-Door Walk-In Shipping Container (Ricochet steel!)
function _buildOpenContainer(cx, cy, cz, rot90, colorHex, M, openBothEnds) {
  const len = 8.8, wid = 3.2, hgt = 3.6, thick = 0.24;
  const cMat = new THREE.MeshStandardMaterial({
    color: colorHex, map: PBR_TEXTURES.corrugated, bumpMap: PBR_TEXTURES.corrugated, bumpScale: 0.05,
    roughness: 0.52, metalness: 0.52, envMap: envMapTex
  });
  const w = rot90 ? wid : len;
  const d = rot90 ? len : wid;

  addColliderBox(cx, cy + 0.12, cz, w, 0.24, d, M.steel, true, true);
  addColliderBox(cx, cy + hgt - 0.12, cz, w, 0.24, d, cMat, true, true);

  if (rot90) {
    addColliderBox(cx - wid / 2 + thick / 2, cy + hgt / 2, cz, thick, hgt, len, cMat, true, true);
    addColliderBox(cx + wid / 2 - thick / 2, cy + hgt / 2, cz, thick, hgt, len, cMat, true, true);
    if (!openBothEnds) addColliderBox(cx, cy + hgt / 2, cz - len / 2 + thick / 2, wid, hgt, thick, cMat, true, true);
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(1.45, hgt - 0.3, 0.16), cMat);
    doorL.position.set(cx - wid / 2 - 0.55, cy + hgt / 2, cz + len / 2 + 0.55); doorL.rotation.y = -0.78;
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(1.45, hgt - 0.3, 0.16), cMat);
    doorR.position.set(cx + wid / 2 + 0.55, cy + hgt / 2, cz + len / 2 + 0.55); doorR.rotation.y = 0.78;
    mapGroup.add(doorL, doorR);
  } else {
    addColliderBox(cx, cy + hgt / 2, cz - wid / 2 + thick / 2, len, hgt, thick, cMat, true, true);
    addColliderBox(cx, cy + hgt / 2, cz + wid / 2 - thick / 2, len, hgt, thick, cMat, true, true);
    if (!openBothEnds) addColliderBox(cx - len / 2 + thick / 2, cy + hgt / 2, cz, thick, hgt, wid, cMat, true, true);
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.16, hgt - 0.3, 1.45), cMat);
    doorL.position.set(cx + len / 2 + 0.55, cy + hgt / 2, cz - wid / 2 - 0.55); doorL.rotation.y = 0.78;
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.16, hgt - 0.3, 1.45), cMat);
    doorR.position.set(cx + len / 2 + 0.55, cy + hgt / 2, cz + wid / 2 + 0.55); doorR.rotation.y = -0.78;
    mapGroup.add(doorL, doorR);
  }
  [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, hgt + 0.06, 0.26), M.darkSteel);
    post.position.set(cx + px, cy + hgt / 2, cz + pz); mapGroup.add(post);
  });
}

// 5. Structural H-Beam Column (Ricochet!)
function _buildHBeamColumn(x, yCenter, z, height, M) {
  addColliderBox(x, yCenter, z, 0.9, height, 0.9, M.hBeam, false, true);
  const web = new THREE.Mesh(new THREE.BoxGeometry(0.18, height, 0.72), M.hBeam); web.position.set(x, yCenter, z);
  const fl1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, height, 0.16), M.hBeam); fl1.position.set(x, yCenter, z - 0.34);
  const fl2 = fl1.clone(); fl2.position.z = z + 0.34;
  mapGroup.add(web, fl1, fl2);
}

// 6. FULL 1F -> 2F -> ROOFTOP CLIMBABLE BUILDING (Open Stairwells & Sniper Rooftop!)
function _buildEnterableBuilding(hx, hz, wallMat, M, opts) {
  const o = opts || {};
  const w = Math.max(12, o.w || 14), d = Math.max(12, o.d || 14);
  const hw = w / 2, hd = d / 2;
  const f2Y = 3.8;   // 2nd Floor top surface
  const roofY = 7.6; // Rooftop top surface
  const stairW = 2.8;

  // Outer Side Walls (West & East) with 2F firing window cutouts
  // West wall: lower 1F + 2F waist wall + 2F lintel (leaves open 2F sniper window!)
  addColliderBox(hx - hw, 2.5, hz, 0.6, 5.0, d + 0.2, wallMat);
  addColliderBox(hx - hw, 7.1, hz, 0.6, 1.0, d + 0.2, wallMat);
  // East wall: full height
  addColliderBox(hx + hw, roofY / 2, hz, 0.6, roofY, d + 0.2, wallMat);

  // North & South Walls with wide 1F open entryways + 2F sniper windows
  addColliderBox(hx - hw * 0.58, roofY / 2, hz - hd, w * 0.42, roofY, 0.6, wallMat);
  addColliderBox(hx + hw * 0.58, roofY / 2, hz + hd, w * 0.42, roofY, 0.6, wallMat);
  addColliderBox(hx + hw * 0.22, 5.7, hz - hd, w * 0.56, 3.8, 0.6, wallMat);
  addColliderBox(hx - hw * 0.22, 5.7, hz + hd, w * 0.56, 3.8, 0.6, wallMat);

  // 2ND FLOOR SLAB (y = 3.8m) — CUT OUT on the East side so 1F->2F stairs pass cleanly through!
  const f2MainW = w - stairW - 0.6;
  addColliderBox(hx - (stairW + 0.2) / 2, f2Y - 0.2, hz, f2MainW, 0.4, d - 0.4, M.conc);
  // Small 2F landing pad at top of 1F->2F stairs (South-East corner)
  addColliderBox(hx + hw - stairW / 2 - 0.2, f2Y - 0.2, hz + hd - 1.8, stairW, 0.4, 3.2, M.conc);

  // STAIRCASE 1: 1F (0m) -> 2F (3.8m) along East wall!
  _buildClimbableRamp(hx + hw - stairW / 2 - 0.2, hz - hd + 1.8, hx + hw - stairW / 2 - 0.2, hz + hd - 3.2, 0, f2Y, stairW - 0.2, 9, M.wood, false);

  // ROOFTOP SLAB (y = 7.6m) — CUT OUT on the West side so 2F->Rooftop stairs exit cleanly onto roof!
  const roofMainW = w - stairW - 0.4;
  addColliderBox(hx + (stairW + 0.2) / 2, roofY - 0.2, hz, roofMainW, 0.4, d + 0.4, M.conc);
  // Roof landing pad at top of 2F->Roof stairs (North-West corner)
  addColliderBox(hx - hw + stairW / 2 + 0.2, roofY - 0.2, hz - hd + 1.8, stairW, 0.4, 3.6, M.conc);

  // STAIRCASE 2: 2F (3.8m) -> ROOFTOP (7.6m) along West wall!
  _buildClimbableRamp(hx - hw + stairW / 2 + 0.2, hz + hd - 2.0, hx - hw + stairW / 2 + 0.2, hz - hd + 3.4, f2Y, roofY, stairW - 0.2, 9, M.steel, true);

  // Rooftop Waist-High Parapet Cover Walls (y = 7.6 -> 8.75m)
  addColliderBox(hx - hw - 0.1, roofY + 0.58, hz, 0.38, 1.16, d + 0.5, M.conc);
  addColliderBox(hx + hw + 0.1, roofY + 0.58, hz, 0.38, 1.16, d + 0.5, M.conc);
  addColliderBox(hx, roofY + 0.58, hz - hd - 0.1, w + 0.5, 1.16, 0.38, M.conc);
  addColliderBox(hx, roofY + 0.58, hz + hd + 0.1, w + 0.5, 1.16, 0.38, M.conc);
  // Rooftop AC Chiller Unit for High-Ground Cover
  addColliderBox(hx + hw * 0.35, roofY + 0.75, hz - hd * 0.35, 2.2, 1.5, 1.8, M.steel, true, true);

  // Decorative Exterior Glass Windows
  for (const wz of [-hd * 0.42, hd * 0.42]) {
    const pR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 0.14), M.glass);
    pR.position.set(hx + hw + 0.34, 5.6, hz + wz); pR.rotation.y = Math.PI / 2; mapGroup.add(pR);
  }
  if (o.signText) {
    const smat = new THREE.MeshBasicMaterial({ map: _makeSignTex(o.signText, o.signBg || '#0f172a', o.signFg || '#00e5ff') });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.45, 0.35), smat);
    sign.position.set(hx, 4.35, hz + hd + 0.46); mapGroup.add(sign);
  }
}

function _buildVehicle(vx, vz, isBus, bodyColor, M, rotY) {
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.32, metalness: 0.58, envMap: envMapTex });
  const tireMat = matPolymer(0x121417);
  const rimMat = matMetal(0xd1d5db, 0.2, 0.92);
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const swap = rotY && Math.abs(Math.sin(rotY)) > 0.7;

  if (isBus) {
    addColliderBox(vx, 1.75, vz, swap ? 9.2 : 3.1, 2.7, swap ? 3.1 : 9.2, bodyMat, true, true);
    const ac = new THREE.Mesh(new THREE.BoxGeometry(swap ? 3.4 : 1.9, 0.4, swap ? 1.9 : 3.4), M.steel); ac.position.set(vx, 3.3, vz); mapGroup.add(ac);
    const win = new THREE.Mesh(new THREE.BoxGeometry(swap ? 7.6 : 3.18, 1.05, swap ? 3.18 : 7.6), M.glass); win.position.set(vx, 2.1, vz); mapGroup.add(win);
    const wheels = swap ? [[-2.9, -1.52], [-2.9, 1.52], [2.9, -1.52], [2.9, 1.52]] : [[-1.52, -2.9], [1.52, -2.9], [-1.52, 2.9], [1.52, 2.9]];
    wheels.forEach(([wx, wz]) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.36, 12), tireMat);
      if (swap) t.rotation.x = Math.PI / 2; else t.rotation.z = Math.PI / 2;
      t.position.set(vx + wx, 0.55, vz + wz); mapGroup.add(t);
    });
  } else {
    addColliderBox(vx, 1.0, vz, swap ? 5.2 : 2.5, 1.15, swap ? 2.5 : 5.2, bodyMat, true, true);
    addColliderBox(vx, 1.85, vz, swap ? 2.8 : 2.2, 0.85, swap ? 2.2 : 2.8, bodyMat, true, true);
    const win = new THREE.Mesh(new THREE.BoxGeometry(swap ? 2.9 : 2.26, 0.64, swap ? 2.26 : 2.9), M.glass); win.position.set(vx, 1.85, vz); mapGroup.add(win);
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
    const hl = new THREE.Mesh(new THREE.BoxGeometry(swap ? 0.1 : 1.9, 0.22, swap ? 1.9 : 0.1), hlMat); hl.position.set(vx + (swap ? 2.62 : 0), 1.05, vz + (swap ? 0 : 2.62));
    const tl = new THREE.Mesh(new THREE.BoxGeometry(swap ? 0.1 : 1.9, 0.22, swap ? 1.9 : 0.1), tlMat); tl.position.set(vx - (swap ? 2.62 : 0), 1.05, vz - (swap ? 0 : 2.62));
    mapGroup.add(hl, tl);
  }
}

function _buildContainer(cx, cy, cz, rot90, colorHex, M) {
  const w = rot90 ? 3.1 : 8.6, d = rot90 ? 8.6 : 3.1;
  const cMat = new THREE.MeshStandardMaterial({
    color: colorHex, map: PBR_TEXTURES.corrugated, bumpMap: PBR_TEXTURES.corrugated, bumpScale: 0.05,
    roughness: 0.58, metalness: 0.48, envMap: envMapTex
  });
  addColliderBox(cx, cy + 1.85, cz, w, 3.7, d, cMat, true, true);
  [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.74, 0.22), M.steel);
    post.position.set(cx + px, cy + 1.87, cz + pz); mapGroup.add(post);
  });
}

function _buildCrateStack(cx, cz, M) {
  addColliderBox(cx, 1.1, cz, 2.4, 2.2, 2.4, M.wood);
  addColliderBox(cx + 2.3, 0.85, cz + 0.3, 2.0, 1.7, 2.0, M.wood);
  addColliderBox(cx + 0.2, 2.9, cz, 1.8, 1.4, 1.8, M.wood);
}

function _buildSandbagBunker(bx, bz, rot90, M, baseY) {
  const y0 = baseY || 0;
  addColliderBox(bx, y0 + 0.72, bz, rot90 ? 1.25 : 4.4, 1.44, rot90 ? 4.4 : 1.25, M.sandbag, false);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const bag = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), M.sandbag);
      bag.scale.set(rot90 ? 0.78 : 1.15, 0.46, rot90 ? 1.15 : 0.78);
      const off = (col - 2) * 0.88 + (row % 2) * 0.2;
      bag.position.set(bx + (rot90 ? 0 : off), y0 + 0.22 + row * 0.34, bz + (rot90 ? off : 0));
      mapGroup.add(bag);
    }
  }
}

function _buildJerseyBarrier(bx, bz, rot90, M) {
  const w = rot90 ? 1.15 : 4.4, d = rot90 ? 4.4 : 1.15;
  addColliderBox(bx, 0.9, bz, w, 1.8, d, M.conc);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.28, d + 0.04), M.haz);
  strip.position.set(bx, 1.52, bz); mapGroup.add(strip);
}

function _buildPineTree(tx, tz, scale, M, baseY) {
  const s = scale || 1.0, y0 = baseY || 0;
  addColliderBox(tx, y0 + 1.8 * s, tz, 0.75 * s, 3.6 * s, 0.75 * s, M.bark, false);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.42 * s, 3.6 * s, 8), M.bark); trunk.position.set(tx, y0 + 1.8 * s, tz);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.7 * s, 3.8 * s, 9), M.foliage); c1.position.set(tx, y0 + 4.2 * s, tz);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(2.1 * s, 3.2 * s, 9), M.foliageLight); c2.position.set(tx, y0 + 6.2 * s, tz);
  const c3 = new THREE.Mesh(new THREE.ConeGeometry(1.35 * s, 2.4 * s, 9), M.foliage); c3.position.set(tx, y0 + 7.9 * s, tz);
  mapGroup.add(trunk, c1, c2, c3);
}

function _buildBush(bx, bz, M, baseY) {
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(2.1, 8, 6), M.bush);
  b1.scale.set(1.35, 0.85, 1.25); b1.position.set(bx, (baseY || 0) + 1.2, bz); mapGroup.add(b1);
}

function _buildStreetlight(lx, lz, dirSign, M) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 7.6, 8), M.steel); pole.position.set(lx, 3.8, lz);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), M.steel); arm.position.set(lx + dirSign * 0.85, 7.55, lz);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.26), new THREE.MeshBasicMaterial({ color: 0xfef9c3 })); bulb.position.set(lx + dirSign * 1.55, 7.42, lz);
  mapGroup.add(pole, arm, bulb);
}

/* ==================== 7 HIGH-DENSITY TACTICAL THEME BUILDERS ==================== */
const MAP_THEMES = {

  // 1. 도심 (City)
  city: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    _buildSpawnBlocker(half, M.conc, M, false);

    for (let i = -3; i <= 3; i++) {
      const h1 = 26 + ((i * 17 + 40) % 28), h2 = 30 + ((i * 23 + 50) % 32);
      const bN = new THREE.Mesh(new THREE.BoxGeometry(18, h1, 14), i % 2 === 0 ? M.conc : M.glass); bN.position.set(i * 26, h1 / 2, -half - 14);
      const bS = new THREE.Mesh(new THREE.BoxGeometry(18, h2, 14), i % 2 === 1 ? M.conc : M.glass); bS.position.set(i * 26, h2 / 2, half + 14);
      mapGroup.add(bN, bS);
    }
    for (let i = -3; i <= 3; i++) {
      const z1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.5), M.whiteLine); z1.rotation.x = -Math.PI / 2; z1.position.set(i * 3.0, 0.03, -16);
      const z2 = z1.clone(); z2.position.z = 16;
      const z3 = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.6), M.whiteLine); z3.rotation.x = -Math.PI / 2; z3.position.set(-16, 0.03, i * 3.0);
      const z4 = z3.clone(); z4.position.x = 16;
      mapGroup.add(z1, z2, z3, z4);
    }
    // 4 Full 2F+Rooftop Enterable Commercial Shops
    [
      [-34, -32, '24시 편의점', '#0284c7', '#ffffff'], [34, -32, '라이벌 카페', '#be123c', '#fef08a'],
      [-34, 32, '먼작귀 마트', '#047857', '#ffffff'], [34, 32, 'PRO PC방', '#4338ca', '#00e5ff']
    ].forEach(([x, z, txt, bg, fg], idx) => _buildEnterableBuilding(x, z, idx % 2 === 0 ? M.conc : M.brick, M, { w: 14, d: 14, signText: txt, signBg: bg, signFg: fg }));

    // High-Density Sightline-Blocking Vehicles, Buses, Iron Cages & Concrete Walls
    _buildVehicle(0, 0, true, 0x2563eb, M, Math.PI / 2);
    _buildVehicle(-10, -28, true, 0x059669, M, 0);
    _buildVehicle(10, 28, true, 0xdc2626, M, 0);
    _buildVehicle(-24, 4, false, 0xf59e0b, M, 0); _buildVehicle(24, -4, false, 0xf59e0b, M, 0);
    _buildVehicle(-18, -14, false, 0xe2e8f0, M, Math.PI / 2); _buildVehicle(18, 14, false, 0x334155, M, Math.PI / 2);
    _buildVehicle(-48, 0, true, 0x2563eb, M, 0); _buildVehicle(48, 0, true, 0x059669, M, 0);

    _buildIronCageFence(-16, -24, 10, 2.8, false, M); _buildIronCageFence(16, 24, 10, 2.8, false, M);
    _buildIronCageFence(-28, 14, 10, 2.8, true, M); _buildIronCageFence(28, -14, 10, 2.8, true, M);
    [[-12, -16, false], [12, 16, false], [-28, -8, true], [28, 8, true], [0, -44, false], [0, 44, false], [-42, -14, false], [42, 14, false]].forEach(([x, z, r]) => _buildJerseyBarrier(x, z, r, M));
    [[-22, -42], [22, 42], [-44, 12], [44, -12]].forEach(([x, z]) => _buildCrateStack(x, z, M));
    for (let i = -2; i <= 2; i++) { _buildStreetlight(-15, i * 24, 1, M); _buildStreetlight(15, i * 24, -1, M); }
  },

  // 2. 산 (REAL CLIMBABLE MOUNTAIN + Dense Forest & Boulders)
  mountain: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
    _buildSpawnBlocker(half, M.rock, M, true);

    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2, dist = half + 28 + (i % 3) * 10;
      const mh = 45 + (i % 4) * 16, mr = 30 + (i % 3) * 8;
      const mx = Math.cos(ang) * dist, mz = Math.sin(ang) * dist;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), i % 2 === 0 ? M.cliffDark : M.rock);
      peak.position.set(mx, mh / 2 - 2, mz); mapGroup.add(peak);
      if (mh > 52) { const snowCap = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.36, mh * 0.36, 7), snowMat); snowCap.position.set(mx, mh * 0.82 - 2, mz); mapGroup.add(snowCap); }
    }

    // 5-Tier Climbable Central Mountain (y = 9.6m Summit)
    addColliderBox(0, 1.0, 0, 52, 2.0, 46, M.grass);
    addColliderBox(0, 3.0, 0, 40, 2.0, 34, M.grass);
    addColliderBox(0, 5.0, 0, 29, 2.0, 24, M.rock);
    addColliderBox(0, 7.0, 0, 20, 2.0, 16, M.rock);
    addColliderBox(0, 8.8, 0, 13, 1.6, 11, M.cliffDark);

    _buildClimbableRamp(0, -32, 0, -5.5, 0, 9.6, 5.8, 18, M.rock, false);
    _buildClimbableRamp(0, 32, 0, 5.5, 0, 9.6, 5.8, 18, M.rock, false);
    _buildClimbableRamp(-35, 0, -6.5, 0, 0, 9.6, 5.2, 18, M.rock, false);
    _buildClimbableRamp(35, 0, 6.5, 0, 0, 9.6, 5.2, 18, M.rock, false);

    _buildSandbagBunker(0, -4.4, false, M, 9.6); _buildSandbagBunker(0, 4.4, false, M, 9.6);
    _buildIronCageFence(-5.6, 0, 5.5, 2.0, true, M, 9.6); _buildIronCageFence(5.6, 0, 5.5, 2.0, true, M, 9.6);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 9.0, 8), M.steel); mast.position.set(0, 14.1, 0);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.6, 12), M.whiteLine); dish.rotation.x = Math.PI / 2; dish.position.set(0, 16.5, 0.5);
    mapGroup.add(mast, dish);

    // Secondary Flank Hills + Large Sightline-Blocking Boulders
    [[-48, -28], [48, 28]].forEach(([hx, hz]) => {
      addColliderBox(hx, 1.1, hz, 18, 2.2, 16, M.grass);
      addColliderBox(hx, 3.2, hz, 11, 2.0, 10, M.rock);
      _buildClimbableRamp(hx, hz - 12, hx, hz - 4, 0, 4.2, 4.4, 8, M.rock, false);
      _buildClimbableRamp(hx, hz + 12, hx, hz + 4, 0, 4.2, 4.4, 8, M.rock, false);
      _buildSandbagBunker(hx, hz, false, M, 4.2);
    });
    [[-24, -44, 9, 4.5, 7], [24, 44, 9, 4.5, 7], [-34, 42, 8, 4.2, 6], [34, -42, 8, 4.2, 6], [-14, -42, 7, 3.8, 6], [14, 42, 7, 3.8, 6]].forEach(([x, z, w, h, d]) => {
      addColliderBox(x, h / 2, z, w, h, d, M.rock);
    });

    // 2F+Rooftop Enterable Mountain Outpost Cabins
    _buildEnterableBuilding(-50, 18, M.wood, M, { w: 12, d: 12, signText: '산악 초소 A', signBg: '#3f4f32', signFg: '#fef08a' });
    _buildEnterableBuilding(50, -18, M.wood, M, { w: 12, d: 12, signText: '산악 초소 B', signBg: '#3f4f32', signFg: '#fef08a' });
    _buildIronCageFence(-38, 18, 9, 2.4, true, M); _buildIronCageFence(38, -18, 9, 2.4, true, M);

    for (let i = 0; i < 48; i++) {
      const tx = (rand() - 0.5) * (mapCfg.size - 20), tz = (rand() - 0.5) * (mapCfg.size - 26);
      if (Math.abs(tx) < 28 && Math.abs(tz) < 25) continue;
      if (Math.abs(tx) < 7 && Math.abs(tz) < 35) continue;
      if (Math.abs(tz) > half - 14 && Math.abs(tx) < 12) continue;
      _buildPineTree(tx, tz, 1.0 + rand() * 0.85, M);
    }
    [[-18, -14, 2.0], [18, 14, 2.0], [-18, 14, 2.0], [18, -14, 2.0], [-12, -8, 4.0], [12, 8, 4.0]].forEach(([x, z, y]) => _buildPineTree(x, z, 0.85, M, y));
    for (let i = 0; i < 24; i++) _buildBush((rand() - 0.5) * (mapCfg.size - 24), (rand() - 0.5) * (mapCfg.size - 30), M);
  },

  // 3. 빌딩 (Skyscraper Rooftop)
  building: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    _buildSpawnBlocker(half, M.steel, M, false);

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2, bx = Math.cos(ang) * (half + 26), bz = Math.sin(ang) * (half + 26), bh = 36 + (i % 4) * 14;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(20, bh, 20), i % 2 === 0 ? M.glass : M.conc);
      tower.position.set(bx, bh / 2 - 12, bz); mapGroup.add(tower);
    }
    const padRing = new THREE.Mesh(new THREE.TorusGeometry(11, 0.55, 8, 36), M.yellowLine); padRing.rotation.x = Math.PI / 2; padRing.position.set(0, 0.06, 0);
    const hL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 10), M.yellowLine); hL.rotation.x = -Math.PI / 2; hL.position.set(-3.2, 0.05, 0);
    const hR = hL.clone(); hR.position.x = 3.2;
    const hM = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.6), M.yellowLine); hM.rotation.x = -Math.PI / 2; hM.position.set(0, 0.05, 0);
    mapGroup.add(padRing, hL, hR, hM);

    // 4 Full 2F+Rooftop Enterable Rooftop Machine Rooms
    [[-34, -26], [34, -26], [-34, 26], [34, 26]].forEach(([x, z]) => _buildEnterableBuilding(x, z, M.conc, M, { w: 13, d: 12 }));
    _buildIronCageFence(-16, -14, 10, 2.6, false, M); _buildIronCageFence(16, 14, 10, 2.6, false, M);
    _buildIronCageFence(-16, 14, 10, 2.6, false, M); _buildIronCageFence(16, -14, 10, 2.6, false, M);

    // High-Density HVAC Chillers & Cooling Towers breaking all long lines of sight
    [[-18, 0], [18, 0], [0, -28], [0, 28], [-48, 0], [48, 0], [-14, -40], [14, 40], [14, -40], [-14, 40]].forEach(([x, z]) => {
      addColliderBox(x, 1.8, z, 5.8, 3.6, 3.6, M.steel, true, true);
      for (const fx of [-1.3, 1.3]) { const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.15, 14), M.darkSteel); fan.position.set(x + fx, 3.68, z); mapGroup.add(fan); }
    });
    [[-26, -46], [26, -46], [-26, 46], [26, 46], [0, -14], [0, 14]].forEach(([x, z]) => {
      addColliderBox(x, 2.4, z, 4.2, 4.8, 4.2, M.steel, false, true);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 4.8, 16), M.steel); cyl.position.set(x, 2.4, z); mapGroup.add(cyl);
    });
    const h = half - 3;
    [[-h, -h], [h, -h], [-h, h], [h, h]].forEach(([bx, bz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 11, 8), M.steel); mast.position.set(bx, 5.5, bz);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff1e42 })); beacon.position.set(bx, 11.2, bz);
      mapGroup.add(mast, beacon);
    });
  },

  // 4. 창고 (REAL INDUSTRIAL WAREHOUSE — Dense Container Maze + Open Containers + 2F Catwalks)
  warehouse: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    const craneYel = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4, metalness: 0.55 });
    const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    _buildSpawnBlocker(half, M.steel, M, false);

    for (let z = -60; z <= 60; z += 24) {
      _buildHBeamColumn(-half + 4.5, 9, z, 18, M); _buildHBeamColumn(half - 4.5, 9, z, 18, M);
      if (Math.abs(z) === 24) { _buildHBeamColumn(-26, 9, z, 18, M); _buildHBeamColumn(26, 9, z, 18, M); }
      const truss = new THREE.Mesh(new THREE.BoxGeometry(mapCfg.size - 6, 1.2, 0.9), M.hBeam); truss.position.set(0, 17.5, z); mapGroup.add(truss);
      for (const lx of [-38, 0, 38]) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), M.darkSteel); cord.position.set(lx, 16.0, z);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.7, 10), M.darkSteel); shade.position.set(lx, 14.8, z);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), lampGlow); bulb.position.set(lx, 14.4, z);
        mapGroup.add(cord, shade, bulb);
      }
    }
    const craneBridge = new THREE.Mesh(new THREE.BoxGeometry(mapCfg.size - 10, 1.6, 2.6), craneYel); craneBridge.position.set(0, 14.2, -6);
    const craneHook = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 2.2), M.darkSteel); craneHook.position.set(8, 12.6, -6);
    mapGroup.add(craneBridge, craneHook);

    // 2F Steel H-Beam Mezzanine Catwalks (Climbable!)
    [[-46, 0], [46, 0]].forEach(([mx, mz]) => {
      addColliderBox(mx, 4.0, mz, 7.5, 0.4, 34, M.steel, true, true);
      _buildHBeamColumn(mx - 3.2, 2.0, mz - 15, 4.0, M); _buildHBeamColumn(mx + 3.2, 2.0, mz - 15, 4.0, M);
      _buildHBeamColumn(mx - 3.2, 2.0, mz + 15, 4.0, M); _buildHBeamColumn(mx + 3.2, 2.0, mz + 15, 4.0, M);
      _buildClimbableRamp(mx, mz - 24, mx, mz - 17, 0, 4.0, 3.2, 9, M.steel, true);
      _buildClimbableRamp(mx, mz + 24, mx, mz + 17, 0, 4.0, 3.2, 9, M.steel, true);
      _buildIronCageFence(mx + (mx < 0 ? 3.5 : -3.5), mz, 32, 1.4, true, M, 4.2);
    });

    // 4 Open-Door Walk-In Containers + High-Density Stacked Containers
    _buildOpenContainer(0, 0, 0, true, 0x1e40af, M, true);
    _buildOpenContainer(-16, 0, -20, false, 0x991b1b, M, false);
    _buildOpenContainer(16, 0, 20, false, 0x065f46, M, false);
    _buildOpenContainer(-18, 0, 24, true, 0xb45309, M, true);

    _buildContainer(-16, 3.6, -20, false, 0x334155, M);
    _buildContainer(16, 3.6, 20, false, 0x1e40af, M);
    _buildContainer(22, 0, -24, true, 0x991b1b, M);
    _buildContainer(-22, 0, -2, true, 0x065f46, M);
    _buildContainer(22, 0, 2, true, 0xb45309, M);
    _buildContainer(0, 0, -38, false, 0x065f46, M);
    _buildContainer(0, 0, 38, false, 0xb45309, M);
    _buildContainer(-32, 0, -38, false, 0x1e40af, M);
    _buildContainer(32, 0, 38, false, 0x991b1b, M);

    _buildIronCageFence(-10, 6, 8, 3.0, false, M); _buildIronCageFence(10, -6, 8, 3.0, false, M);
    _buildIronCageFence(-32, -8, 10, 3.0, true, M); _buildIronCageFence(32, 8, 10, 3.0, true, M);

    [[-10, 14], [10, -14], [-28, -46], [28, 46]].forEach(([fx, fz]) => {
      addColliderBox(fx, 1.1, fz, 2.0, 2.2, 3.2, craneYel, true, true);
      const mast = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.6, 0.25), M.darkSteel); mast.position.set(fx, 1.8, fz + 1.65);
      const fork1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 1.5), M.darkSteel); fork1.position.set(fx - 0.4, 0.25, fz + 2.35);
      const fork2 = fork1.clone(); fork2.position.x = fx + 0.4; mapGroup.add(mast, fork1, fork2);
    });
    [[-12, -46], [12, 46], [-34, 18], [34, -18]].forEach(([x, z]) => _buildCrateStack(x, z, M));
  },

  // 5. 놀이터 (REAL PLAYGROUND + Dense Play Structures & Sightline Cover)
  playground: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.42 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.42 });
    const yelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 });
    const grnMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.42 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 });
    _buildSpawnBlocker(half, M.wood, M, false);

    // Central Climbable Giant Slide Castle (y = 4.4m)
    [[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]].forEach(([px, pz]) => {
      addColliderBox(px, 2.2, pz, 0.7, 4.4, 0.7, blueMat, true, true);
      const upperP = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 3.6, 10), blueMat); upperP.position.set(px, 6.2, pz); mapGroup.add(upperP);
    });
    addColliderBox(0, 4.2, 0, 10.2, 0.45, 10.2, yelMat);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 3.0, 4), redMat); roof.rotation.y = Math.PI / 4; roof.position.set(0, 9.4, 0); mapGroup.add(roof);
    _buildClimbableRamp(0, -13.5, 0, -5.0, 0, 4.4, 3.4, 10, grnMat, false);
    _buildClimbableRamp(0, 13.5, 0, 5.0, 0, 4.4, 3.4, 10, grnMat, false);
    _buildClimbableRamp(-14.5, 0, -5.0, 0, 0, 4.4, 2.8, 12, redMat, true);
    _buildClimbableRamp(14.5, 0, 5.0, 0, 0, 4.4, 2.8, 12, orangeMat, true);
    for (const sz of [-1.45, 1.45]) {
      const railW = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.55, 0.16), yelMat); railW.position.set(-9.8, 2.6, sz); railW.rotation.z = 0.42;
      const railE = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.55, 0.16), yelMat); railE.position.set(9.8, 2.6, sz); railE.rotation.z = -0.42;
      mapGroup.add(railW, railE);
    }

    // 2 Climbable Iron-Bar Jungle Gyms
    [[-24, 0], [24, 0]].forEach(([jx, jz]) => {
      addColliderBox(jx, 1.5, jz, 5.4, 3.0, 5.4, M.ironBar, false, true);
      for (const ox of [-2.6, 0, 2.6]) for (const oz of [-2.6, 0, 2.6]) {
        const barV = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), M.ironBar); barV.position.set(jx + ox, 1.6, jz + oz); mapGroup.add(barV);
      }
      for (const hy of [1.2, 2.4, 3.1]) {
        const bX = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.1, 0.1), redMat); bX.position.set(jx, hy, jz - 2.6);
        const bX2 = bX.clone(); bX2.position.z = jz + 2.6;
        const bZ = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 5.4), yelMat); bZ.position.set(jx - 2.6, hy, jz);
        const bZ2 = bZ.clone(); bZ2.position.x = jx + 2.6;
        mapGroup.add(bX, bX2, bZ, bZ2);
      }
      _buildClimbableRamp(jx, jz - 5.5, jx, jz - 2.6, 0, 3.0, 2.0, 6, M.ironBar, true);
    });

    // 4 Swing Sets + Seesaws + Tall Colorful Play Walls (Sightline cover!)
    [[-26, -26], [26, -26], [-26, 26], [26, 26]].forEach(([sx, sz]) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.0, 10), yelMat); bar.rotation.z = Math.PI / 2; bar.position.set(sx, 4.4, sz); mapGroup.add(bar);
      for (const ox of [-4.4, 4.4]) {
        const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.8, 8), blueMat); l1.position.set(sx + ox, 2.2, sz - 0.9); l1.rotation.x = 0.35;
        const l2 = l1.clone(); l2.position.z = sz + 0.9; l2.rotation.x = -0.35; mapGroup.add(l1, l2);
      }
      for (const seatX of [-2.0, 0, 2.0]) {
        const ch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.2, 6), M.ironBar); ch1.position.set(sx + seatX - 0.35, 2.8, sz);
        const ch2 = ch1.clone(); ch2.position.x = sx + seatX + 0.35;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.45), redMat); seat.position.set(sx + seatX, 1.2, sz);
        mapGroup.add(ch1, ch2, seat);
      }
      addColliderBox(sx, 1.2, sz, 8.6, 2.4, 1.4, blueMat, false, true);
    });
    [[0, -26], [0, 26]].forEach(([sx, sz]) => {
      addColliderBox(sx, 0.6, sz, 6.2, 1.2, 0.8, orangeMat, false, true);
      const pivot = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 6), blueMat); pivot.position.set(sx, 0.5, sz);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.18, 0.65), orangeMat); plank.position.set(sx, 1.05, sz); plank.rotation.z = 0.16;
      mapGroup.add(pivot, plank);
    });
    // Tall Colorful Toy-Block Play Walls blocking sightlines
    [[-14, -18, redMat], [14, 18, blueMat], [-14, 18, grnMat], [14, -18, orangeMat], [-38, -28, yelMat], [38, 28, redMat]].forEach(([x, z, mat]) => {
      addColliderBox(x, 1.7, z, 6.5, 3.4, 1.4, mat);
    });
    _buildIronCageFence(-16, -36, 12, 2.4, false, M); _buildIronCageFence(16, 36, 12, 2.4, false, M);

    // 2F+Rooftop Enterable Wooden Park Gazebos
    [[-46, 0], [46, 0]].forEach(([gx, gz]) => _buildEnterableBuilding(gx, gz, M.wood, M, { w: 12, d: 12, signText: '어린이 쉼터', signBg: '#047857', signFg: '#fef08a' }));
    for (let i = 0; i < 22; i++) { const ang = (i / 22) * Math.PI * 2; _buildPineTree(Math.cos(ang) * 60, Math.sin(ang) * 56, 1.1, M); }
  },

  // 6. 아파트 (Korean Apartment Complex)
  apartment: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    _buildSpawnBlocker(half, M.brick, M, false);

    [[-40, -28, '101동'], [40, -28, '102동'], [-40, 28, '103동'], [40, 28, '104동']].forEach(([ax, az, num]) => {
      _buildEnterableBuilding(ax, az, M.conc, M, { w: 16, d: 14, signText: `먼작귀 아파트 ${num}`, signBg: '#1e293b', signFg: '#ffd166' });
      const upper = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 14), M.conc); upper.position.set(ax, 17.0, az); mapGroup.add(upper);
      for (let fl = 0; fl < 5; fl++) { const winBand = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.9, 12.2), M.glass); winBand.position.set(ax, 10.2 + fl * 3.2, az); mapGroup.add(winBand); }
    });
    addColliderBox(0, 1.2, 0, 9.0, 2.4, 9.0, M.brick);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.25, 18), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.6 })); water.position.set(0, 2.45, 0); mapGroup.add(water);
    // Tall Courtyard Hedge/Brick Walls & Iron Fences blocking sightlines
    addColliderBox(0, 1.8, -22, 14, 3.6, 1.4, M.brick); addColliderBox(0, 1.8, 22, 14, 3.6, 1.4, M.brick);
    _buildIronCageFence(-24, 0, 12, 2.4, true, M); _buildIronCageFence(24, 0, 12, 2.4, true, M);
    [[0, -48], [0, 48]].forEach(([gx, gz]) => {
      addColliderBox(gx, 1.8, gz, 5.2, 3.6, 3.4, M.brick);
      const win = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.2, 3.52), M.glass); win.position.set(gx, 2.1, gz); mapGroup.add(win);
    });
    const carCols = [0xe2e8f0, 0x334155, 0x2563eb, 0xdc2626, 0x0f172a, 0x94a3b8];
    [[-16, -24], [-16, -12], [-16, 12], [-16, 24], [16, -24], [16, -12], [16, 12], [16, 24], [-16, -38], [16, 38]].forEach(([cx, cz], idx) => _buildVehicle(cx, cz, false, carCols[idx % carCols.length], M, Math.PI / 2));
    for (let i = -2; i <= 2; i++) { _buildStreetlight(-8, i * 22, 1, M); _buildStreetlight(8, i * 22, -1, M); }
    for (let i = 0; i < 16; i++) _buildPineTree((i % 2 === 0 ? -56 : 56), -50 + Math.floor(i / 2) * 14, 1.1, M);
  },

  // 7. 학교 (REAL SCHOOL CAMPUS — 2F+Rooftop Main Building & Gym + Dense Field Cover)
  school: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    _buildSpawnBlocker(half, M.brick, M, false);

    _buildEnterableBuilding(-46, 0, M.brick, M, { w: 15, d: 44, signText: '먼작귀 초등학교', signBg: '#7f1d1d', signFg: '#fef08a' });
    const clockBase = new THREE.Mesh(new THREE.BoxGeometry(6.5, 6.0, 6.5), M.brick); clockBase.position.set(-46, 11.2, 0);
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.25, 20), M.whiteLine); clockFace.rotation.z = Math.PI / 2; clockFace.position.set(-42.6, 11.7, 0);
    const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 3.2, 4), M.darkSteel); clockRoof.rotation.y = Math.PI / 4; clockRoof.position.set(-46, 15.8, 0);
    mapGroup.add(clockBase, clockFace, clockRoof);

    _buildEnterableBuilding(46, 0, M.brick, M, { w: 14, d: 30, signText: '실내 체육관', signBg: '#1e3a8a', signFg: '#ffffff' });

    const trackOuter = new THREE.Mesh(new THREE.PlaneGeometry(54, 104), M.trackRed); trackOuter.rotation.x = -Math.PI / 2; trackOuter.position.set(0, 0.02, 0);
    const infield = new THREE.Mesh(new THREE.PlaneGeometry(38, 84), M.grass); infield.rotation.x = -Math.PI / 2; infield.position.set(0, 0.03, 0);
    const centerCircle = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.25, 6, 32), M.whiteLine); centerCircle.rotation.x = Math.PI / 2; centerCircle.position.set(0, 0.05, 0);
    const midLine = new THREE.Mesh(new THREE.PlaneGeometry(38, 0.45), M.whiteLine); midLine.rotation.x = -Math.PI / 2; midLine.position.set(0, 0.05, 0);
    mapGroup.add(trackOuter, infield, centerCircle, midLine);

    // Mid-field tactical school festival tents / portable classrooms & buses blocking long cross-map sightlines!
    _buildOpenContainer(0, 0, 0, false, 0x1e40af, M, true);
    _buildVehicle(-14, -46, true, 0xfacc15, M, Math.PI / 2);
    _buildVehicle(14, 46, true, 0xfacc15, M, Math.PI / 2);
    _buildVehicle(-14, 18, true, 0xfacc15, M, 0);
    _buildVehicle(14, -18, true, 0xfacc15, M, 0);

    addColliderBox(-34, 0.7, 0, 4.0, 1.4, 6.0, M.conc);
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 12.5, 8), M.whiteLine); flagPole.position.set(-34, 7.2, 0);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 3.0), new THREE.MeshBasicMaterial({ color: 0x00e5ff })); flag.position.set(-34, 12.2, 1.6);
    mapGroup.add(flagPole, flag);

    [[0, -40], [0, 40]].forEach(([gx, gz]) => {
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), M.whiteLine); pL.position.set(gx - 4.5, 1.6, gz);
      const pR = pL.clone(); pR.position.x = gx + 4.5;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.2, 8), M.whiteLine); bar.rotation.z = Math.PI / 2; bar.position.set(gx, 3.2, gz);
      mapGroup.add(pL, pR, bar);
    });

    const court = new THREE.Mesh(new THREE.PlaneGeometry(16, 26), new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.85 }));
    court.rotation.x = -Math.PI / 2; court.position.set(22, 0.04, -22); mapGroup.add(court);
    _buildIronCageFence(31, -22, 24, 3.2, true, M);
    _buildIronCageFence(-26, -26, 12, 2.8, false, M); _buildIronCageFence(26, 26, 12, 2.8, false, M);
    [[22, -34], [22, -10]].forEach(([hx, hz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8), M.darkSteel); pole.position.set(hx, 2.1, hz);
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.12), M.whiteLine); board.position.set(hx, 3.8, hz);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 14), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      hoop.rotation.x = Math.PI / 2; hoop.position.set(hx, 3.35, hz + (hz < -22 ? 0.45 : -0.45));
      mapGroup.add(pole, board, hoop);
      addColliderBox(hx, 2.0, hz, 0.8, 4.0, 0.8, M.darkSteel, false, true);
    });

    for (let step = 0; step < 4; step++) addColliderBox(24 + step * 1.4, 0.35 + step * 0.6, 18, 1.4, 0.65, 22, M.conc);
    [[-8, -18, false], [8, 18, false], [-10, 14, true], [10, -14, true], [-22, 34, false], [22, -34, false]].forEach(([x, z, r]) => _buildJerseyBarrier(x, z, r, M));
    [[-24, -10], [24, 10]].forEach(([x, z]) => _buildCrateStack(x, z, M));
    for (let i = -3; i <= 3; i++) { _buildPineTree(-64, i * 20, 1.1, M); _buildPineTree(64, i * 20, 1.1, M); }
  }
};

window.buildBattleMap = function(mapCfg) {
  clearGroup(mapGroup);
  clearGroup(entitiesGroup);
  clearGroup(fxGroup);
  mapColliders = [];
  colliderMeshes = [];

  battleScene.background = new THREE.Color(mapCfg.sky);
  battleScene.fog = new THREE.Fog(mapCfg.fog, 50, 220);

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
