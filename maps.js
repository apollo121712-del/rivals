/* ============================================================================
   먼작귀 라이벌즈 PRO - maps.js
   7종 테마별 완전 차별화 실사 전술 맵 생성기 (도심/산/빌딩/창고/놀이터/아파트/학교)
   ============================================================================ */
'use strict';

window.MAPS = [
  { id: 'city', name: '도심', size: 170, sky: 0x7cb9e8, fog: 0x9ec5e8, desc: '교차로·상가건물·시내버스·신호등' },
  { id: 'mountain', name: '산', size: 180, sky: 0x87ceeb, fog: 0xb2d8d8, desc: '암벽·소나무숲·군용 목조초소·참호' },
  { id: 'building', name: '빌딩', size: 164, sky: 0x64748b, fog: 0x94a3b8, desc: '초고층 옥상 헬기장·공조기·유리코어' },
  { id: 'warehouse', name: '창고', size: 168, sky: 0x475569, fog: 0x64748b, desc: '2단 컨테이너·물류창고·지게차·드럼통' },
  { id: 'playground', name: '놀이터', size: 160, sky: 0x93c5fd, fog: 0xbfdbfe, desc: '중앙 미끄럼틀 타워·그네·정자·벤치' },
  { id: 'apartment', name: '아파트', size: 174, sky: 0xfdba74, fog: 0xfed7aa, desc: '노을빛 아파트 단지·주차장·경비실·파고라' },
  { id: 'school', name: '학교', size: 166, sky: 0xbae6fd, fog: 0xe0f2fe, desc: '적벽돌 교사·운동장·농구대·축구골대·스탠드' }
];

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
    rock: new THREE.MeshStandardMaterial({ color: 0x6b7280, map: PBR_TEXTURES.concrete, bumpMap: PBR_TEXTURES.bump, bumpScale: 0.05, roughness: 0.92 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.88 }),
    bush: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9, transparent: true, opacity: 0.88 }),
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
  // Rooftop Parapet
  addColliderBox(hx - hw - 0.1, 7.9, hz, 0.4, 1.0, d + 0.6, M.conc);
  addColliderBox(hx + hw + 0.1, 7.9, hz, 0.4, 1.0, d + 0.6, M.conc);
  addColliderBox(hx, 7.9, hz - hd - 0.1, w + 0.6, 1.0, 0.4, M.conc);
  addColliderBox(hx, 7.9, hz + hd + 0.1, w + 0.6, 1.0, 0.4, M.conc);

  // Exterior Windows
  for (const wy of [2.0, 5.4]) {
    for (const wz of [-hd * 0.45, hd * 0.45]) {
      const pL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 0.14), M.glass);
      pL.position.set(hx - hw - 0.35, wy, hz + wz); pL.rotation.y = Math.PI / 2; mapGroup.add(pL);
      const pR = pL.clone(); pR.position.x = hx + hw + 0.35; mapGroup.add(pR);
    }
  }
  // Optional Neon Shop Sign
  if (o.signColor) {
    const sign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 0.35), new THREE.MeshBasicMaterial({ color: o.signColor }));
    sign.position.set(hx, 4.1, hz + hd + 0.45); mapGroup.add(sign);
  }
  // Interior Stairs
  for (let s = 0; s < 7; s++) {
    addColliderBox(hx + hw - 2.2, 0.26 + s * 0.50, hz - hd + 2.2 + s * 1.05, 2.2, 0.48, 1.1, M.wood);
  }
  // Rooftop AC unit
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
    const wheels = swap
      ? [[-2.9, -1.52], [-2.9, 1.52], [2.9, -1.52], [2.9, 1.52]]
      : [[-1.52, -2.9], [1.52, -2.9], [-1.52, 2.9], [1.52, 2.9]];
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
    const wheels = swap
      ? [[-1.6, -1.24], [-1.6, 1.24], [1.6, -1.24], [1.6, 1.24]]
      : [[-1.24, -1.6], [1.24, -1.6], [-1.24, 1.6], [1.24, 1.6]];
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

function _buildTree(tx, tz, scale, M) {
  const s = scale || 1.0;
  addColliderBox(tx, 1.6 * s, tz, 0.7 * s, 3.2 * s, 0.7 * s, M.bark, false);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.36 * s, 3.2 * s, 8), M.bark);
  trunk.position.set(tx, 1.6 * s, tz);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.3 * s, 3.4 * s, 10), M.foliage); c1.position.set(tx, 3.9 * s, tz);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.7 * s, 2.8 * s, 10), M.foliage); c2.position.set(tx, 5.7 * s, tz);
  mapGroup.add(trunk, c1, c2);
}

function _buildBush(bx, bz, M) {
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(1.85, 8, 6), M.bush);
  b1.scale.set(1.3, 0.72, 1.2); b1.position.set(bx, 1.0, bz); mapGroup.add(b1);
}

function _buildStreetlight(lx, lz, dirSign, M) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 7.6, 8), M.steel);
  pole.position.set(lx, 3.8, lz);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), M.steel);
  arm.position.set(lx + dirSign * 0.85, 7.55, lz);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.26), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  bulb.position.set(lx + dirSign * 1.55, 7.42, lz);
  mapGroup.add(pole, arm, bulb);
}

/* ==================== 7 DISTINCT REALISTIC THEME BUILDERS ==================== */
const MAP_THEMES = {

  // 1. 도심 (City): Crossroad Avenue, Crosswalks, Neon Commercial Buildings, Traffic Lights, City Buses
  city: function(mapCfg, M, rand) {
    const half = mapCfg.size / 2;
    // Crossroad White Zebra Crosswalks
    for (let i = -3; i <= 3; i++) {
      const z1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.5), M.whiteLine);
      z1.rotation.x = -Math.PI / 2; z1.position.set(i * 3.0, 0.03, -16);
      const z2 = z1.clone(); z2.position.z = 16;
      const z3 = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.6), M.whiteLine);
      z3.rotation.x = -Math.PI / 2; z3.position.set(-16, 0.03, i * 3.0);
      const z4 = z3.clone(); z4.position.x = 16;
      mapGroup.add(z1, z2, z3, z4);
    }
    // 4 Corner Commercial Buildings with Neon Signs
    const signs = [0x00e5ff, 0xff4d6d, 0xfacc15, 0x10b981];
    [[-34, -34], [34, -34], [-34, 34], [34, 34]].forEach(([x, z], idx) => {
      _buildEnterableBuilding(x, z, idx % 2 === 0 ? M.conc : M.brick, M, { w: 14, d: 14, signColor: signs[idx] });
    });
    // Traffic Light Poles at Intersection Corners
    [[-14, -14], [14, -14], [-14, 14], [14, 14]].forEach(([tx, tz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.8, 8), M.darkSteel);
      pole.position.set(tx, 3.4, tz);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.6, 0.45), M.darkSteel);
      box.position.set(tx, 6.2, tz);
      const redL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      redL.position.set(tx, 6.6, tz + 0.25);
      const grnL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      grnL.position.set(tx, 5.8, tz + 0.25);
      mapGroup.add(pole, box, redL, grnL);
    });
    // Center Intersection Abandoned City Bus & Taxis
    _buildVehicle(0, 0, true, 0x2563eb, M, Math.PI / 2);
    _buildVehicle(-24, 2, false, 0xf59e0b, M, 0);
    _buildVehicle(24, -4, false, 0xf59e0b, M, 0);
    _buildVehicle(-6, -38, true, 0x059669, M, 0);
    _buildVehicle(8, 38, false, 0xdc2626, M, Math.PI / 2);
    _buildVehicle(-48, 0, false, 0x475569, M, Math.PI / 2);
    _buildVehicle(48, 0, false, 0x3b82f6, M, Math.PI / 2);
    // Police Roadblock Jersey Barriers & Bus Shelters
    [[-12, -24, false], [12, 24, false], [-28, 0, true], [28, 0, true], [0, -48, false], [0, 48, false]].forEach(([x, z, r]) => {
      _buildJerseyBarrier(x, z, r, M);
    });
    for (let i = -2; i <= 2; i++) {
      _buildStreetlight(-15, i * 24, 1, M);
      _buildStreetlight(15, i * 24, -1, M);
    }
  },

  // 2. 산 (Mountain): Rocky Cliffs, Dense Pine Forest, Log Outpost Cabins, Watchtowers, Sandbag Trenches
  mountain: function(mapCfg, M, rand) {
    // Central Mountain Ridge & Boulder Formations
    const boulders = [
      [0, 0, 12, 5.5, 9], [-18, -12, 8, 4.2, 7], [18, 12, 8, 4.2, 7],
      [-40, -30, 14, 7.5, 11], [40, 30, 14, 7.5, 11], [-42, 28, 11, 6.0, 9], [42, -28, 11, 6.0, 9],
      [0, -34, 9, 3.8, 6], [0, 34, 9, 3.8, 6]
    ];
    boulders.forEach(([x, z, w, h, d]) => {
      addColliderBox(x, h / 2, z, w, h, d, M.rock);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(Math.min(w, d) * 0.65, h * 0.7, 7), M.rock);
      cap.position.set(x, h + h * 0.25, z); mapGroup.add(cap);
    });
    // 2 Military Log Cabins (Enterable)
    _buildEnterableBuilding(-30, 0, M.wood, M, { w: 11, d: 11 });
    _buildEnterableBuilding(30, 0, M.wood, M, { w: 11, d: 11 });
    // 2 Tall Wooden Watchtowers
    [[-16, -44], [16, 44]].forEach(([tx, tz]) => {
      addColliderBox(tx, 3.0, tz, 4.2, 6.0, 4.2, M.wood, false);
      [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 8), M.bark);
        leg.position.set(tx + lx, 3.1, tz + lz); mapGroup.add(leg);
      });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.35, 4.6), M.wood); deck.position.set(tx, 6.0, tz);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.5, 4), M.wood); roof.rotation.y = Math.PI / 4; roof.position.set(tx, 8.8, tz);
      mapGroup.add(deck, roof);
    });
    // Military Sandbag Foxholes & Trench Lines
    [[-10, -20, false], [10, 20, false], [-22, 18, true], [22, -18, true], [0, -52, false], [0, 52, false], [-52, 0, true], [52, 0, true]].forEach(([x, z, r]) => {
      _buildSandbagBunker(x, z, r, M);
    });
    // Dense Pine Forest & Concealment Bushes
    for (let i = 0; i < 28; i++) {
      const tx = (rand() - 0.5) * (mapCfg.size - 24);
      const tz = (rand() - 0.5) * (mapCfg.size - 34);
      if (Math.abs(tx) < 12 && Math.abs(tz) < 10) continue;
      _buildTree(tx, tz, 0.9 + rand() * 0.7, M);
    }
    for (let i = 0; i < 16; i++) {
      _buildBush((rand() - 0.5) * (mapCfg.size - 26), (rand() - 0.5) * (mapCfg.size - 36), M);
    }
  },

  // 3. 빌딩 (Building Rooftop): Central Helipad 'H', Glass Elevator Penthouses, HVAC Chillers, Steel Beams
  building: function(mapCfg, M, rand) {
    // Central Helipad Circle & 'H' Marking
    const padRing = new THREE.Mesh(new THREE.TorusGeometry(11, 0.55, 8, 36), M.yellowLine);
    padRing.rotation.x = Math.PI / 2; padRing.position.set(0, 0.06, 0);
    const hL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 10), M.yellowLine); hL.rotation.x = -Math.PI / 2; hL.position.set(-3.2, 0.05, 0);
    const hR = hL.clone(); hR.position.x = 3.2;
    const hM = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.6), M.yellowLine); hM.rotation.x = -Math.PI / 2; hM.position.set(0, 0.05, 0);
    mapGroup.add(padRing, hL, hR, hM);

    // 4 Glass-Curtain Rooftop Mechanical Penthouses (Enterable)
    [[-32, -26], [32, -26], [-32, 26], [32, 26]].forEach(([x, z]) => {
      _buildEnterableBuilding(x, z, M.conc, M, { w: 13, d: 11 });
    });
    // Massive Rooftop HVAC Chillers & Cylindrical Cooling Towers
    [[-18, 0], [18, 0], [0, -32], [0, 32], [-48, 0], [48, 0]].forEach(([x, z]) => {
      addColliderBox(x, 1.6, z, 5.2, 3.2, 3.4, M.steel);
      for (const fx of [-1.2, 1.2]) {
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.15, 14), M.darkSteel);
        fan.position.set(x + fx, 3.28, z); mapGroup.add(fan);
      }
    });
    // Twin Cylindrical Water/Cooling Towers
    [[-22, -46], [22, -46], [-22, 46], [22, 46]].forEach(([x, z]) => {
      addColliderBox(x, 2.5, z, 4.4, 5.0, 4.4, M.steel, false);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 5.0, 16), M.steel);
      cyl.position.set(x, 2.5, z); mapGroup.add(cyl);
    });
    // Steel Ventilation Ducts & Construction I-Beam Cover
    for (let i = 0; i < 10; i++) {
      const bx = (rand() - 0.5) * (mapCfg.size - 32);
      const bz = (rand() - 0.5) * (mapCfg.size - 40);
      if (Math.hypot(bx, bz) < 13) continue;
      _buildJerseyBarrier(bx, bz, i % 2 === 0, M);
    }
    // Red Aviation Obstruction Beacons on 4 Corners
    const h = mapCfg.size / 2 - 3;
    [[-h, -h], [h, -h], [-h, h], [h, h]].forEach(([bx, bz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 11, 8), M.steel); mast.position.set(bx, 5.5, bz);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff1e42 }));
      beacon.position.set(bx, 11.2, bz); mapGroup.add(mast, beacon);
    });
  },

  // 4. 창고 (Warehouse): Double-Stacked Shipping Containers, Cargo Pallets, Forklifts, Oil Drums, Warehouse Halls
  warehouse: function(mapCfg, M, rand) {
    const colors = [0x1e40af, 0x991b1b, 0x065f46, 0xb45309, 0x334155];
    // 2 Large Industrial Steel Warehouse Halls (Left & Right)
    _buildEnterableBuilding(-42, 0, M.steel, M, { w: 14, d: 22 });
    _buildEnterableBuilding(42, 0, M.steel, M, { w: 14, d: 22 });

    // Tactical Container Maze (Including Double-Stacked 2-Tier Containers!)
    const contLayout = [
      [-14, 0, -18, false, 0], [-14, 3.7, -18, false, 1], // Double stacked!
      [14, 0, 18, false, 2], [14, 3.7, 18, false, 3],     // Double stacked!
      [0, 0, 0, true, 4], [-22, 0, 22, true, 0], [22, 0, -22, true, 1],
      [-16, 0, -44, false, 2], [16, 0, 44, false, 3],
      [0, 0, -30, false, 1], [0, 0, 30, false, 0]
    ];
    contLayout.forEach(([x, y, z, r, ci]) => _buildContainer(x, y, z, r, colors[ci], M));

    // Yellow Industrial Forklifts (4 units)
    const forkMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.5 });
    [[-10, 12], [10, -12], [-28, -32], [28, 32]].forEach(([fx, fz]) => {
      addColliderBox(fx, 1.1, fz, 2.0, 2.2, 3.2, forkMat);
      const mast = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.4, 0.25), M.darkSteel); mast.position.set(fx, 1.7, fz + 1.65);
      const fork1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 1.4), M.darkSteel); fork1.position.set(fx - 0.4, 0.25, fz + 2.3);
      const fork2 = fork1.clone(); fork2.position.x = fx + 0.4;
      mapGroup.add(mast, fork1, fork2);
    });

    // Wooden Cargo Crate Stacks & Red/Blue Oil Drums
    const drumRed = matMetal(0xdc2626, 0.4, 0.6), drumBlue = matMetal(0x2563eb, 0.4, 0.6);
    for (let i = 0; i < 14; i++) {
      const px = (rand() - 0.5) * (mapCfg.size - 34);
      const pz = (rand() - 0.5) * (mapCfg.size - 44);
      if (i % 2 === 0) {
        addColliderBox(px, 1.1, pz, 2.4, 2.2, 2.4, M.wood);
      } else {
        addColliderBox(px, 0.75, pz, 1.8, 1.5, 1.8, drumRed, false);
        for (const [dx, dz] of [[-0.45, -0.4], [0.45, -0.4], [0, 0.45]]) {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.35, 12), i % 4 === 1 ? drumRed : drumBlue);
          drum.position.set(px + dx, 0.68, pz + dz); mapGroup.add(drum);
        }
      }
    }
  },

  // 5. 놀이터 (Playground): Colorful Central Jungle Gym & Slide Tower, Swings, Gazebos, Park Benches
  playground: function(mapCfg, M, rand) {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.45 });
    const yelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const grnMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45 });

    // Central Multi-Level Playground Castle & Twin Slides (Climbable!)
    addColliderBox(0, 1.8, 0, 8.5, 3.6, 8.5, yelMat, false);
    // 4 Colorful Corner Pillars + Platform Deck + Pointed Play Roof
    [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 7.2, 10), blueMat);
      p.position.set(px, 3.6, pz); mapGroup.add(p);
    });
    addColliderBox(0, 3.6, 0, 9.0, 0.4, 9.0, yelMat);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.8, 4), redMat);
    roof.rotation.y = Math.PI / 4; roof.position.set(0, 8.4, 0); mapGroup.add(roof);
    // Stepped Climbing Stairs & Sloped Slides on Opposite Sides
    for (let s = 0; s < 7; s++) {
      addColliderBox(-6.5 - s * 0.85, 0.25 + (6 - s) * 0.5, 0, 0.9, 0.45, 2.6, grnMat);
      addColliderBox(6.5 + s * 0.85, 0.25 + (6 - s) * 0.5, 0, 0.9, 0.45, 2.6, redMat);
    }

    // 4 Swing Set Frames
    [[-26, -24], [26, -24], [-26, 24], [26, 24]].forEach(([sx, sz]) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.0, 10), yelMat);
      bar.rotation.z = Math.PI / 2; bar.position.set(sx, 4.4, sz); mapGroup.add(bar);
      for (const ox of [-4.4, 4.4]) {
        const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.8, 8), blueMat);
        l1.position.set(sx + ox, 2.2, sz - 0.9); l1.rotation.x = 0.35;
        const l2 = l1.clone(); l2.position.z = sz + 0.9; l2.rotation.x = -0.35;
        mapGroup.add(l1, l2);
      }
      addColliderBox(sx, 1.0, sz, 8.6, 2.0, 1.4, blueMat, false);
    });

    // 2 Park Wooden Gazebos (Enterable Cover)
    [[-38, 0], [38, 0]].forEach(([gx, gz]) => {
      _buildEnterableBuilding(gx, gz, M.wood, M, { w: 10, d: 10 });
    });

    // Colorful Low Play Walls, Seesaws & Park Benches
    const playMats = [redMat, blueMat, yelMat, grnMat];
    for (let i = 0; i < 14; i++) {
      const bx = (rand() - 0.5) * (mapCfg.size - 32);
      const bz = (rand() - 0.5) * (mapCfg.size - 40);
      if (Math.hypot(bx, bz) < 14) continue;
      if (i % 2 === 0) {
        addColliderBox(bx, 0.85, bz, 4.5, 1.7, 0.9, playMats[i % 4]);
      } else {
        // Park Bench
        addColliderBox(bx, 0.65, bz, 3.4, 1.3, 1.1, M.wood);
      }
    }
    // Perimeter Park Trees & Bushes
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      _buildTree(Math.cos(ang) * 60, Math.sin(ang) * 56, 1.1, M);
    }
  },

  // 6. 아파트 (Apartment Complex): Sunset Korean Apartment Towers, Piloti Entrances, Parking Lot, Guard Booth, Pergola
  apartment: function(mapCfg, M, rand) {
    // 4 Tall Apartment Blocks Flanking the Complex (Enterable 1st/2nd Floor + Tall Upper Facade)
    [[-40, -28], [40, -28], [-40, 28], [40, 28]].forEach(([ax, az]) => {
      _buildEnterableBuilding(ax, az, M.conc, M, { w: 16, d: 14 });
      // Upper 3rd~6th Floor Apartment Tower Extension (Visual Skyline)
      const upper = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 14), M.conc);
      upper.position.set(ax, 14.5, az); mapGroup.add(upper);
      for (let fl = 0; fl < 4; fl++) {
        const winBand = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.8, 12.2), M.glass);
        winBand.position.set(ax, 9.5 + fl * 3.1, az); mapGroup.add(winBand);
      }
    });

    // Central Apartment Courtyard Pergola & Fountain Plinth
    addColliderBox(0, 0.9, 0, 7.5, 1.8, 7.5, M.brick);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.25, 18), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.6 }));
    water.position.set(0, 1.85, 0); mapGroup.add(water);

    // Security Guard Booths (North & South Gates)
    [[0, -48], [0, 48]].forEach(([gx, gz]) => {
      addColliderBox(gx, 1.6, gz, 4.2, 3.2, 3.2, M.brick);
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 3.32), M.glass);
      win.position.set(gx, 2.0, gz); mapGroup.add(win);
    });

    // Neat Rows of Parked Residents' Cars in Parking Bays
    const carCols = [0xe2e8f0, 0x334155, 0x2563eb, 0xdc2626, 0x0f172a, 0x94a3b8];
    [[-16, -24], [-16, -12], [-16, 12], [-16, 24], [16, -24], [16, -12], [16, 12], [16, 24]].forEach(([cx, cz], idx) => {
      _buildVehicle(cx, cz, false, carCols[idx % carCols.length], M, Math.PI / 2);
    });

    // Courtyard Trees, Planters & Streetlights
    for (let i = -2; i <= 2; i++) {
      _buildStreetlight(-8, i * 22, 1, M);
      _buildStreetlight(8, i * 22, -1, M);
    }
    for (let i = 0; i < 12; i++) {
      _buildTree((i % 2 === 0 ? -56 : 56), -45 + Math.floor(i / 2) * 18, 1.0, M);
    }
  },

  // 7. 학교 (School Campus): Red Brick School Buildings, Basketball Court, Soccer Goals, Bleachers, School Bus
  school: function(mapCfg, M, rand) {
    // 2 Large Red-Brick School Classroom Buildings (West & East Wings)
    _buildEnterableBuilding(-44, 0, M.brick, M, { w: 14, d: 28 });
    _buildEnterableBuilding(44, 0, M.brick, M, { w: 14, d: 28 });

    // Central School Sports Field Lines (White Chalk Lines)
    const centerCircle = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.25, 6, 32), M.whiteLine);
    centerCircle.rotation.x = Math.PI / 2; centerCircle.position.set(0, 0.04, 0);
    const midLine = new THREE.Mesh(new THREE.PlaneGeometry(52, 0.45), M.whiteLine);
    midLine.rotation.x = -Math.PI / 2; midLine.position.set(0, 0.04, 0);
    mapGroup.add(centerCircle, midLine);

    // North & South Soccer Goalposts
    [[0, -48], [0, 48]].forEach(([gx, gz]) => {
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), M.whiteLine); pL.position.set(gx - 4.5, 1.6, gz);
      const pR = pL.clone(); pR.position.x = gx + 4.5;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.2, 8), M.whiteLine); bar.rotation.z = Math.PI / 2; bar.position.set(gx, 3.2, gz);
      mapGroup.add(pL, pR, bar);
    });

    // Outdoor Basketball Court & Hoops (Mid-Field Side)
    const court = new THREE.Mesh(new THREE.PlaneGeometry(18, 28), new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.85 }));
    court.rotation.x = -Math.PI / 2; court.position.set(-18, 0.03, 0); mapGroup.add(court);
    [[-18, -13], [-18, 13]].forEach(([hx, hz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8), M.darkSteel); pole.position.set(hx, 2.1, hz);
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.12), M.whiteLine); board.position.set(hx, 3.8, hz);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 14), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      hoop.rotation.x = Math.PI / 2; hoop.position.set(hx, 3.35, hz + (hz < 0 ? 0.45 : -0.45));
      mapGroup.add(pole, board, hoop);
      addColliderBox(hx, 2.0, hz, 0.8, 4.0, 0.8, M.darkSteel, false);
    });

    // Stepped Spectator Bleachers (Climbable!)
    for (let step = 0; step < 4; step++) {
      addColliderBox(22 + step * 1.4, 0.35 + step * 0.6, 0, 1.4, 0.65, 24, M.conc);
    }

    // Yellow School Buses & Campus Cover Barriers
    _buildVehicle(14, -36, true, 0xfacc15, M, Math.PI / 2);
    _buildVehicle(-14, 36, true, 0xfacc15, M, Math.PI / 2);
    [[-6, -18, false], [6, 18, false], [8, -14, true], [-8, 14, true]].forEach(([x, z, r]) => _buildJerseyBarrier(x, z, r, M));

    // Campus Perimeter Trees
    for (let i = -3; i <= 3; i++) {
      _buildTree(-60, i * 20, 1.0, M);
      _buildTree(60, i * 20, 1.0, M);
    }
  }
};

window.buildBattleMap = function(mapCfg) {
  // CRITICAL: NEVER call battleScene.clear()! Only clear mapGroup, entitiesGroup, fxGroup.
  clearGroup(mapGroup);
  clearGroup(entitiesGroup);
  clearGroup(fxGroup);
  mapColliders = [];
  colliderMeshes = [];

  battleScene.background = new THREE.Color(mapCfg.sky);
  battleScene.fog = new THREE.Fog(mapCfg.fog, 50, 210);

  const M = _makeMapMats();
  const half = mapCfg.size / 2;

  const groundMat = mapCfg.id === 'mountain' ? M.grass
    : (mapCfg.id === 'playground' || mapCfg.id === 'school') ? M.sand
    : mapCfg.id === 'warehouse' || mapCfg.id === 'building' ? M.conc
    : M.asphalt;

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(mapCfg.size + 24, mapCfg.size + 24), groundMat);
  ground.rotation.x = -Math.PI / 2;
  mapGroup.add(ground);

  // Perimeter Boundary Walls styled per theme
  const borderMat = (mapCfg.id === 'school' || mapCfg.id === 'playground') ? M.brick
    : mapCfg.id === 'mountain' ? M.rock
    : M.conc;
  const wallH = mapCfg.id === 'building' ? 2.4 : 8.0;
  addColliderBox(0, wallH / 2, -half, mapCfg.size, wallH, 2.2, borderMat);
  addColliderBox(0, wallH / 2, half, mapCfg.size, wallH, 2.2, borderMat);
  addColliderBox(-half, wallH / 2, 0, 2.2, wallH, mapCfg.size, borderMat);
  addColliderBox(half, wallH / 2, 0, 2.2, wallH, mapCfg.size, borderMat);

  let seed = mapCfg.id.charCodeAt(0) * 193 + mapCfg.size * 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const builder = MAP_THEMES[mapCfg.id] || MAP_THEMES.city;
  builder(mapCfg, M, rand);
};
