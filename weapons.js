/* ============================================================================
   먼작귀 라이벌즈 PRO - weapons.js
   확장형 실사 군용 무기 레지스트리 (새 무기 추가 시 WEAPONS + WEAPON_BUILDERS만 추가)
   ============================================================================ */
'use strict';

window.WEAPONS = [
  { id: 'k2', slot: 1, name: 'K2', fullName: 'K2 제식 소총', type: 'auto', dmg: 26, rpm: 620, mag: 30, reserve: 150, reload: 1.7, spread: 0.018, adsSpread: 0.004, range: 150, price: 0, desc: '국군 제식 소총. 피카티니 레일·홀로사이트·접이식 개머리판' },
  { id: 'nipper38', slot: 2, name: 'Nipper .38', fullName: 'Nipper .38 리볼버', type: 'semi', dmg: 52, rpm: 190, mag: 6, reserve: 48, reload: 1.9, spread: 0.014, adsSpread: 0.003, range: 110, price: 0, desc: '6연발 회전 실린더·황동 탄피·외장 해머·호두나무 체크드 그립' },
  { id: 'bayonet', slot: 3, name: '군용대검', fullName: 'K2/M9 군용대검', type: 'melee', dmg: 78, rpm: 110, mag: 1, reserve: 0, reload: 0.1, spread: 0, adsSpread: 0, range: 4.0, price: 0, speedBonus: 0.25, desc: '장착 시 이동속도 +25%. 혈조·칼등 톱니·총구 결합 링' },
  { id: 'm24', slot: 4, name: 'M24', fullName: 'M24 저격소총', type: 'bolt', dmg: 118, rpm: 50, mag: 5, reserve: 30, reload: 2.4, spread: 0.04, adsSpread: 0.0005, range: 220, price: 1200, zoomFov: 22, desc: '플루티드 자유부동 총열·에메랄드 스코프·양각대·볼트액션' },
  { id: 'mg3', slot: 5, name: 'MG3', fullName: 'MG3 세열수류탄', type: 'frag', dmg: 135, rpm: 55, mag: 2, reserve: 4, reload: 1.2, spread: 0, adsSpread: 0, range: 45, price: 600, desc: '파인애플 파편체·황색 HE 띠·안전손잡이. 바운스 후 지연 폭발' },
  { id: 'm84', slot: 6, name: 'M84', fullName: 'M84 섬광탄', type: 'flash', dmg: 15, rpm: 60, mag: 2, reserve: 4, reload: 1.1, spread: 0, adsSpread: 0, range: 45, price: 500, desc: '육각 6포트 가스배출구·청색 띠. 바운스 후 섬광 및 적 둔화' },
  { id: 'k201', slot: 7, name: 'K201', fullName: 'K201 40mm 유탄발사기', type: 'gl', dmg: 125, rpm: 45, mag: 1, reserve: 10, reload: 1.9, spread: 0.015, adsSpread: 0.008, range: 95, price: 1500, desc: '재장전 시 슬라이드 총열 개방·40mm 황동 유탄. 착탄 즉시 폭발' },
  { id: 'm2', slot: 8, name: 'M2', fullName: 'M2 화염방사기', type: 'flame', dmg: 13, rpm: 750, mag: 60, reserve: 180, reload: 2.3, spread: 0.08, adsSpread: 0.06, range: 17, price: 1800, desc: '이중 적색 연료탱크·질소 실린더·실시간 파일럿 불꽃' },
  { id: 'm65', slot: 9, name: 'M65', fullName: 'M65 대전차 로켓포', type: 'rocket', dmg: 165, rpm: 32, mag: 1, reserve: 6, reload: 2.6, spread: 0.008, adsSpread: 0.002, range: 180, price: 2400, desc: 'M65 HE-AT 스텐실·고무 범퍼·벤추리 배기콘·광학 조준경' }
];

window.WEAPON_BUILDERS = {};

function _attachMuzzleFlash(g, x, y, z, scale) {
  const s = scale || 1.0;
  const mf = new THREE.Group();
  mf.position.set(x, y, z);
  mf.visible = false;
  mf.name = 'muzzleFlash';
  const core = new THREE.Mesh(
    new THREE.ConeGeometry(0.055 * s, 0.24 * s, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.92 })
  );
  core.rotation.x = -Math.PI / 2; core.position.z = -0.1 * s;
  const outer = new THREE.Mesh(
    new THREE.ConeGeometry(0.095 * s, 0.34 * s, 8),
    new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.72 })
  );
  outer.rotation.x = -Math.PI / 2; outer.position.z = -0.14 * s;
  const star = new THREE.Mesh(
    new THREE.BoxGeometry(0.22 * s, 0.025 * s, 0.025 * s),
    new THREE.MeshBasicMaterial({ color: 0xffb703 })
  );
  const star2 = star.clone(); star2.rotation.z = Math.PI / 2;
  mf.add(core, outer, star, star2);
  g.add(mf);
}

function _getWeaponMats() {
  return {
    parkerized: matMetal(0x282e38, 0.30, 0.88),
    darkSteel: matMetal(0x181c22, 0.25, 0.92),
    chromeSteel: matMetal(0xbcc4d0, 0.16, 0.95),
    brass: matMetal(0xd99b26, 0.22, 0.94),
    olive: matMetal(0x3f4f32, 0.52, 0.45),
    poly: matPolymer(0x1b1f26),
    rubber: matPolymer(0x101216),
    wood: matWood(),
    rail: new THREE.MeshStandardMaterial({
      color: 0x222730, map: PBR_TEXTURES.gunmetal, bumpMap: PBR_TEXTURES.picatinny, bumpScale: 0.038,
      roughness: 0.34, metalness: 0.85, envMap: envMapTex
    })
  };
}

// 1. K2 Assault Rifle
window.WEAPON_BUILDERS.k2 = function(g, m) {
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.068, 0.44), m.parkerized); upper.position.set(0, 0.032, -0.02);
  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.062, 0.34), m.parkerized); lower.position.set(0, -0.028, 0.03);
  const ejPort = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.026, 0.09), m.darkSteel); ejPort.position.set(0.034, 0.034, -0.04);
  const magWell = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.065, 0.11), m.darkSteel); magWell.position.set(0, -0.06, -0.07);
  const selector = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.016, 0.035), m.chromeSteel);
  selector.position.set(-0.038, -0.02, 0.11); selector.rotation.x = 0.4;
  const trigGuard = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 6, 12, Math.PI), m.darkSteel);
  trigGuard.rotation.y = Math.PI / 2; trigGuard.rotation.z = Math.PI; trigGuard.position.set(0, -0.06, 0.05);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.15, 0.068), m.poly);
  grip.position.set(0, -0.11, 0.13); grip.rotation.x = -0.28;
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.016, 0.42), m.rail); topRail.position.set(0, 0.072, -0.02);
  const handguard = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.34, 12), m.poly);
  handguard.rotation.x = Math.PI / 2; handguard.position.set(0, 0.024, -0.39);
  for (let i = 0; i < 6; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.01, 0.016), m.darkSteel);
    vent.position.set(0, 0.038, -0.26 - i * 0.046); g.add(vent);
  }
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.34, 14), m.darkSteel);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.026, -0.69);
  const gasBlock = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.058, 0.045), m.darkSteel); gasBlock.position.set(0, 0.045, -0.59);
  const frontHood = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0045, 8, 18), m.darkSteel); frontHood.position.set(0, 0.085, -0.59);
  const frontPost = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.026, 6), m.chromeSteel); frontPost.position.set(0, 0.08, -0.59);
  const flashHider = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.019, 0.068, 12), m.darkSteel);
  flashHider.rotation.x = Math.PI / 2; flashHider.position.set(0, 0.026, -0.86);
  const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.13, 0.082), m.parkerized); magTop.position.set(0, -0.12, -0.07); magTop.rotation.x = 0.12;
  const magBot = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.14, 0.082), m.parkerized); magBot.position.set(0, -0.23, -0.098); magBot.rotation.x = 0.34;
  const stockHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 10), m.darkSteel); stockHinge.position.set(0.025, 0.0, 0.20);
  const stockTop = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.34), m.poly); stockTop.position.set(0, 0.022, 0.36);
  const stockBot = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.35), m.poly); stockBot.position.set(0, -0.045, 0.36); stockBot.rotation.x = -0.18;
  const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.14, 0.035), m.rubber); buttPad.position.set(0, -0.025, 0.53);
  const holoHood = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.064, 0.095), m.darkSteel); holoHood.position.set(0, 0.112, 0.01);
  const holoGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.048, 0.046), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.26, side: THREE.DoubleSide }));
  holoGlass.position.set(0, 0.114, 0.01);
  const holoDot = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0018, 6, 14), new THREE.MeshBasicMaterial({ color: 0xff2a55 }));
  holoDot.position.set(0, 0.114, 0.01);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.045, 8), m.chromeSteel);
  bolt.rotation.z = Math.PI / 2; bolt.position.set(0.048, 0.032, -0.03); bolt.name = 'animPart';
  g.add(upper, lower, ejPort, magWell, selector, trigGuard, grip, topRail, handguard, barrel, gasBlock, frontHood, frontPost, flashHider, magTop, magBot, stockHinge, stockTop, stockBot, buttPad, holoHood, holoGlass, holoDot, bolt);
  _attachMuzzleFlash(g, 0, 0.026, -0.92, 1.0);
};

// 2. Nipper .38 Classic Revolver
window.WEAPON_BUILDERS.nipper38 = function(g, m) {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.105, 0.21), m.chromeSteel); frame.position.set(0, 0.005, 0.01);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, 0.30, 16), m.chromeSteel);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.036, -0.23);
  const underlug = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.28), m.parkerized); underlug.position.set(0, 0.014, -0.22);
  const ventRib = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.29), m.darkSteel); ventRib.position.set(0, 0.058, -0.225);
  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.022, 0.028), m.darkSteel); frontSight.position.set(0, 0.07, -0.35);
  const cyl = new THREE.Group(); cyl.position.set(0, 0.012, -0.01); cyl.name = 'animPart';
  const cylBody = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.095, 18), m.parkerized);
  cylBody.rotation.x = Math.PI / 2; cyl.add(cylBody);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.068, 8), m.darkSteel);
    flute.rotation.x = Math.PI / 2; flute.position.set(Math.cos(a + Math.PI / 6) * 0.043, Math.sin(a + Math.PI / 6) * 0.043, 0);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.098, 10), m.brass);
    rim.rotation.x = Math.PI / 2; rim.position.set(Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.002);
    const primer = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.10, 8), m.chromeSteel);
    primer.rotation.x = Math.PI / 2; primer.position.set(Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.003);
    cyl.add(flute, rim, primer);
  }
  const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.048, 0.032), m.darkSteel);
  hammer.position.set(0, 0.065, 0.105); hammer.rotation.x = -0.35; hammer.name = 'hammerPart';
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.022, 0.028), m.chromeSteel); latch.position.set(-0.026, 0.032, 0.065);
  const trigGuard = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 8, 14), m.chromeSteel);
  trigGuard.rotation.y = Math.PI / 2; trigGuard.position.set(0, -0.055, -0.01);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.18, 0.082), m.wood);
  grip.position.set(0, -0.105, 0.125); grip.rotation.x = -0.38;
  const med = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 12), m.brass);
  med.rotation.z = Math.PI / 2; med.position.set(0, -0.10, 0.125);
  g.add(frame, barrel, underlug, ventRib, frontSight, cyl, hammer, latch, trigGuard, grip, med);
  _attachMuzzleFlash(g, 0, 0.036, -0.39, 0.85);
};

// 3. K2/M9 Military Bayonet
window.WEAPON_BUILDERS.bayonet = function(g, m) {
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.052, 0.36), m.chromeSteel); blade.position.set(0, 0, -0.22);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 4), m.chromeSteel);
  tip.rotation.x = -Math.PI / 2; tip.rotation.z = Math.PI / 4; tip.scale.set(0.32, 1, 1); tip.position.set(0, -0.005, -0.44);
  const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.014, 0.28), m.darkSteel); fuller.position.set(0, 0.006, -0.21);
  for (let i = 0; i < 9; i++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.01, 0.014), m.darkSteel);
    tooth.position.set(0, 0.03, -0.10 - i * 0.026); g.add(tooth);
  }
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.125, 0.022), m.parkerized); guard.position.set(0, 0.01, -0.03);
  const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 16), m.parkerized); muzzleRing.position.set(0, 0.068, -0.03);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.19, 12), m.poly);
  handle.rotation.x = Math.PI / 2; handle.position.set(0, -0.005, 0.075);
  for (let i = 0; i < 5; i++) {
    const groove = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0035, 6, 14), m.darkSteel);
    groove.position.set(0, -0.005, 0.01 + i * 0.032); g.add(groove);
  }
  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.026, 0.035, 12), m.parkerized);
  pommel.rotation.x = Math.PI / 2; pommel.position.set(0, -0.005, 0.18);
  g.add(blade, tip, fuller, guard, muzzleRing, handle, pommel);
};

// 4. M24 Sniper Rifle
window.WEAPON_BUILDERS.m24 = function(g, m) {
  const forend = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.065, 0.56), m.olive); forend.position.set(0, -0.01, -0.14);
  const buttstock = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.115, 0.36), m.olive); buttstock.position.set(0, -0.035, 0.31);
  const cheekRest = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.04, 0.18), m.rubber); cheekRest.position.set(0, 0.038, 0.29);
  const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.125, 0.032), m.rubber); buttPad.position.set(0, -0.035, 0.50);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.025, 0.68, 16), m.darkSteel);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.032, -0.66);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.54, 6), m.chromeSteel);
    flute.rotation.x = Math.PI / 2; flute.position.set(Math.cos(a) * 0.021, 0.032 + Math.sin(a) * 0.021, -0.62); g.add(flute);
  }
  const brake = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.038, 0.075), m.parkerized); brake.position.set(0, 0.032, -1.02);
  const bipodBase = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.05), m.darkSteel); bipodBase.position.set(0, -0.05, -0.38);
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.24, 8), m.parkerized);
  legL.position.set(-0.08, -0.14, -0.36); legL.rotation.z = -0.35; legL.rotation.x = 0.25;
  const legR = legL.clone(); legR.position.x = 0.08; legR.rotation.z = 0.35;
  const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.42, 16), m.darkSteel);
  scopeTube.rotation.x = Math.PI / 2; scopeTube.position.set(0, 0.115, -0.04);
  const objBell = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.026, 0.11, 16), m.darkSteel);
  objBell.rotation.x = Math.PI / 2; objBell.position.set(0, 0.115, -0.25);
  const eyeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.033, 0.09, 16), m.darkSteel);
  eyeBell.rotation.x = Math.PI / 2; eyeBell.position.set(0, 0.115, 0.17);
  const lensMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  const frontLens = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 16), lensMat);
  frontLens.rotation.x = Math.PI / 2; frontLens.position.set(0, 0.115, -0.305);
  const rearLens = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.008, 16), lensMat);
  rearLens.rotation.x = Math.PI / 2; rearLens.position.set(0, 0.115, 0.215);
  const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.028, 12), m.parkerized); turretTop.position.set(0, 0.148, -0.04);
  const turretSide = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.028, 12), m.parkerized);
  turretSide.rotation.z = Math.PI / 2; turretSide.position.set(0.032, 0.115, -0.04);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 8, 16), m.parkerized); ring1.position.set(0, 0.115, -0.13);
  const ring2 = ring1.clone(); ring2.position.z = 0.06;
  const boltGroup = new THREE.Group(); boltGroup.position.set(0.032, 0.042, 0.07); boltGroup.name = 'animPart';
  const boltArm = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.048, 8), m.chromeSteel);
  boltArm.rotation.z = Math.PI / 2; boltArm.position.x = 0.022;
  const boltKnob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), m.darkSteel); boltKnob.position.set(0.046, -0.01, 0);
  boltGroup.add(boltArm, boltKnob);
  g.add(forend, buttstock, cheekRest, buttPad, barrel, brake, bipodBase, legL, legR, scopeTube, objBell, eyeBell, frontLens, rearLens, turretTop, turretSide, ring1, ring2, boltGroup);
  _attachMuzzleFlash(g, 0, 0.032, -1.08, 1.35);
};

// 5. MG3 Fragmentation Grenade
window.WEAPON_BUILDERS.mg3 = function(g, m) {
  const bodyMat = new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.grenade, bumpMap: PBR_TEXTURES.grenade, bumpScale: 0.04, roughness: 0.55, metalness: 0.45, envMap: envMapTex });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 16), bodyMat); body.scale.set(0.92, 1.18, 0.92);
  const heBand = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.026, 18), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); heBand.position.y = 0.048;
  const fuzeNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.055, 12), m.brass); fuzeNeck.position.y = 0.125;
  const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.145, 0.012), m.olive); spoon.position.set(0.088, 0.055, 0); spoon.rotation.z = -0.24;
  const pullRing = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0045, 8, 16), m.chromeSteel); pullRing.position.set(-0.042, 0.135, 0.01); pullRing.rotation.y = 0.4;
  g.add(body, heBand, fuzeNeck, spoon, pullRing);
};

// 6. M84 Flashbang
window.WEAPON_BUILDERS.m84 = function(g, m) {
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.21, 18), m.parkerized);
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.028, 6), m.darkSteel); topCap.position.y = 0.095;
  const botCap = topCap.clone(); botCap.position.y = -0.095;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const portTop = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 6), m.chromeSteel);
    portTop.rotation.z = Math.PI / 2; portTop.rotation.y = -a;
    portTop.position.set(Math.cos(a) * 0.064, 0.095, Math.sin(a) * 0.064);
    const portBot = portTop.clone(); portBot.position.y = -0.095; g.add(portTop, portBot);
  }
  const blueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.032, 18), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const fuze = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.05, 12), m.chromeSteel); fuze.position.y = 0.13;
  const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.01), m.darkSteel); spoon.position.set(0.072, 0.05, 0); spoon.rotation.z = -0.14;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0045, 8, 16), m.chromeSteel); ring.position.set(-0.04, 0.135, 0);
  g.add(body, topCap, botCap, blueBand, fuze, spoon, ring);
};

// 7. K201 40mm Grenade Launcher
window.WEAPON_BUILDERS.k201 = function(g, m) {
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.045, 0.44), m.parkerized); bracket.position.set(0, 0.065, -0.02);
  const rec = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.095, 0.24), m.darkSteel); rec.position.set(0, 0.005, 0.11);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.145, 0.065), m.poly); grip.position.set(0, -0.095, 0.15); grip.rotation.x = -0.25;
  const leafSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.085, 0.045), m.chromeSteel); leafSight.position.set(-0.048, 0.085, 0.04);
  const slideBarrel = new THREE.Group(); slideBarrel.position.set(0, -0.005, -0.12); slideBarrel.name = 'animPart';
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.36, 16), m.parkerized); tube.rotation.x = Math.PI / 2;
  const ribGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.22, 14), m.poly); ribGrip.rotation.x = Math.PI / 2; ribGrip.position.z = -0.02;
  slideBarrel.add(tube, ribGrip);
  const shellCase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.095, 14), m.brass);
  shellCase.rotation.x = Math.PI / 2; shellCase.position.set(0, -0.005, 0.02);
  const warhead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7, roughness: 0.25 }));
  warhead.scale.set(1, 1, 1.45); warhead.position.set(0, -0.005, -0.04);
  g.add(bracket, rec, grip, leafSight, slideBarrel, shellCase, warhead);
  _attachMuzzleFlash(g, 0, -0.005, -0.34, 1.2);
};

// 8. M2 Flamethrower
window.WEAPON_BUILDERS.m2 = function(g, m) {
  const redTankMat = matMetal(0xb91c1c, 0.38, 0.55);
  const tankL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.34, 14), redTankMat); tankL.position.set(-0.088, -0.04, 0.24);
  const tankR = tankL.clone(); tankR.position.x = 0.088;
  const n2Tank = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.28, 12), m.parkerized); n2Tank.position.set(0, -0.03, 0.26);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 12), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  gauge.rotation.x = Math.PI / 4; gauge.position.set(0, 0.13, 0.22);
  const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.35, 10), m.rubber);
  hose.rotation.x = Math.PI / 2.4; hose.position.set(0, -0.05, 0.05);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.68, 16), m.darkSteel);
  nozzle.rotation.x = Math.PI / 2; nozzle.position.set(0, 0.01, -0.24);
  const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.26, 12), m.chromeSteel);
  heatShield.rotation.x = Math.PI / 2; heatShield.position.set(0, 0.01, -0.38);
  const igniter = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.048, 0.09), m.parkerized); igniter.position.set(0, -0.025, -0.54);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 10), new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.9 }));
  flame.rotation.x = -Math.PI / 2; flame.position.set(0, 0.015, -0.64); flame.name = 'animPart';
  const pilotLight = new THREE.PointLight(0xff6b00, 0.9, 2.5); pilotLight.position.set(0, 0.03, -0.64);
  g.add(tankL, tankR, n2Tank, gauge, hose, nozzle, heatShield, igniter, flame, pilotLight);
};

// 9. M65 Anti-Tank Rocket Launcher
window.WEAPON_BUILDERS.m65 = function(g, m) {
  const tubeMat = new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.m65, bumpMap: PBR_TEXTURES.bump, bumpScale: 0.015, roughness: 0.52, metalness: 0.42, envMap: envMapTex });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 1.04, 18), tubeMat); tube.rotation.x = Math.PI / 2;
  const frontBumper = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.018, 10, 18), m.rubber); frontBumper.position.z = -0.51;
  const rearBumper = frontBumper.clone(); rearBumper.position.z = 0.51;
  const venturi = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.20, 18, 1, true), m.darkSteel);
  venturi.rotation.x = -Math.PI / 2; venturi.position.z = 0.60;
  const opticSight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.068, 0.14), m.parkerized); opticSight.position.set(-0.082, 0.055, -0.14);
  const opticLens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.145, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  opticLens.rotation.x = Math.PI / 2; opticLens.position.set(-0.082, 0.065, -0.14);
  const frontGrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.055), m.poly); frontGrip.position.set(0, -0.13, -0.22);
  const trigBox = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.065, 0.18), m.darkSteel); trigBox.position.set(0, -0.095, 0.02);
  const shoulderRest = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.14), m.rubber); shoulderRest.position.set(0, -0.095, 0.24);
  g.add(tube, frontBumper, rearBumper, venturi, opticSight, opticLens, frontGrip, trigBox, shoulderRest);
  _attachMuzzleFlash(g, 0, 0, -0.58, 1.6);
};

window.buildWeaponModel = function(weaponId) {
  const g = new THREE.Group();
  const mats = _getWeaponMats();
  const fn = window.WEAPON_BUILDERS[weaponId] || window.WEAPON_BUILDERS.k2;
  fn(g, mats);
  return g;
};
