/* ============================================================================
   먼작귀 라이벌즈 PRO - gears.js
   확장형 실사 전술 장구류 레지스트리 (새 장구류 추가 시 GEARS + GEAR_BUILDERS만 추가)
   ============================================================================ */
'use strict';

window.GEARS = [
  { id: 'vest', name: '방탄조끼', basePrice: 400, maxLv: 5, desc: 'MOLLE 플레이트 캐리어. 피해 감소 및 추가 체력 (+6%/성)' },
  { id: 'gloves', name: '전술 장갑', basePrice: 350, maxLv: 5, desc: '카본 너클 전술 장갑. 재장전 속도 향상 (+8%/성)' },
  { id: 'goggles', name: '전술 고글', basePrice: 350, maxLv: 5, desc: '방탄 미러 렌즈 고글. 섬광탄 저항 및 조준 안정화 (+12%/성)' },
  { id: 'boots', name: '전투화', basePrice: 400, maxLv: 5, desc: '러그 아웃솔 고어텍스 전투화. 이동속도 증가 (+4%/성)' },
  { id: 'rations', name: '전투식량', basePrice: 300, maxLv: 5, desc: '밀리터리 MRE 전투식량. 전투 중 HP 회복량 및 횟수 증가' },
  { id: 'helmet', name: '방탄모', basePrice: 450, maxLv: 5, desc: 'FAST 전술 헬멧(NVG 마운트·ARC 레일). 헤드샷 피해 경감 (+10%/성)' }
];

window.GEAR_BUILDERS = {};

function _getGearMats() {
  const cordura = new THREE.MeshStandardMaterial({
    color: 0x4b533b, map: PBR_TEXTURES.sandbag, bumpMap: PBR_TEXTURES.sandbag, bumpScale: 0.03,
    roughness: 0.84, metalness: 0.08
  });
  const coyote = new THREE.MeshStandardMaterial({
    color: 0x8f7754, map: PBR_TEXTURES.sandbag, bumpMap: PBR_TEXTURES.sandbag, bumpScale: 0.025,
    roughness: 0.85, metalness: 0.06
  });
  const kevlar = matPolymer(0x232830);
  const darkMetal = matMetal(0x1f242c, 0.3, 0.88);
  const leather = new THREE.MeshStandardMaterial({ color: 0x26201c, roughness: 0.62, metalness: 0.15 });
  const rubber = matPolymer(0x101215);
  return { cordura, coyote, kevlar, darkMetal, leather, rubber };
}

// 1. Tactical Plate Carrier Vest (MOLLE webbing, 3x M4 mag pouches, shoulder pads, admin velcro)
window.GEAR_BUILDERS.vest = function(g, m) {
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.50, 0.08), m.cordura); frontPlate.position.set(0, 0, 0.11);
  const backPlate = frontPlate.clone(); backPlate.position.z = -0.11;
  // Shoulder straps & Padded covers
  for (const sx of [-0.14, 0.14]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.14, 0.28), m.coyote); strap.position.set(sx, 0.28, 0);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.035, 0.04), m.darkMetal); buckle.position.set(sx, 0.22, 0.14);
    g.add(strap, buckle);
  }
  // Side Cummerbunds with MOLLE bars
  for (const sx of [-0.22, 0.22]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.24), m.coyote); side.position.set(sx, -0.06, 0);
    g.add(side);
  }
  // 3 Triple Rifle Magazine Pouches + Exposed Mag Tops + Elastic Retention Cords
  for (let i = -1; i <= 1; i++) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.21, 0.075), m.coyote); pouch.position.set(i * 0.125, -0.09, 0.175);
    const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.07, 0.045), m.darkMetal); magTop.position.set(i * 0.125, 0.03, 0.175);
    g.add(pouch, magTop);
  }
  // Upper Chest Velcro Patch Panel + Radio Antenna
  const velcro = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.02), m.kevlar); velcro.position.set(0, 0.14, 0.155);
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.015), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); patch.position.set(-0.06, 0.14, 0.168);
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.05), m.kevlar); radio.position.set(-0.24, 0.08, 0.06);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.30, 8), m.rubber); antenna.position.set(-0.24, 0.28, 0.06);
  g.add(frontPlate, backPlate, velcro, patch, radio, antenna);
};

// 2. Carbon-Knuckle Tactical Gloves (Pair with articulated fingers & Velcro wrist strap)
window.GEAR_BUILDERS.gloves = function(g, m) {
  for (const side of [-1, 1]) {
    const gl = new THREE.Group(); gl.position.set(side * 0.20, 0, 0); gl.rotation.z = -side * 0.12;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.065), m.cordura);
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.10, 12), m.kevlar); wrist.position.set(0, -0.14, 0);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.082), m.coyote); strap.position.set(0, -0.13, 0);
    // Molded Carbon Fiber Knuckle Guard
    const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.048, 0.032), m.darkMetal); knuckle.position.set(0, 0.07, 0.032);
    for (let f = 0; f < 4; f++) {
      const fx = -0.063 + f * 0.042;
      const fh = f === 1 || f === 2 ? 0.14 : 0.115;
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, fh, 8), m.leather);
      finger.position.set(fx, 0.10 + fh / 2, 0.005);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.015), m.rubber); pad.position.set(fx, 0.14, 0.022);
      gl.add(finger, pad);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.11, 8), m.leather);
    thumb.position.set(-side * 0.11, 0.02, 0.01); thumb.rotation.z = side * 0.55;
    gl.add(palm, wrist, strap, knuckle, thumb);
    g.add(gl);
  }
};

// 3. Ballistic Tactical Goggles (Curved Frame, Vent Ports, Iridescent Mirrored Lens, Elastic Headband)
window.GEAR_BUILDERS.goggles = function(g, m) {
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.15, 0.09), m.kevlar); frameL.position.set(-0.10, 0, 0.08); frameL.rotation.y = 0.22;
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.15, 0.09), m.kevlar); frameR.position.set(0.10, 0, 0.08); frameR.rotation.y = -0.22;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.07), m.kevlar); bridge.position.set(0, 0.035, 0.11);
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.08, metalness: 0.92, envMap: envMapTex
  });
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.115, 0.02), lensMat); lensL.position.set(-0.10, 0, 0.125); lensL.rotation.y = 0.22;
  const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.115, 0.02), lensMat); lensR.position.set(0.10, 0, 0.125); lensR.rotation.y = -0.22;
  // Foam padding & Top vent ridge
  const foam = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.13, 0.03), m.rubber); foam.position.set(0, 0, 0.03);
  // Elastic Strap Loop
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.024, 8, 24, Math.PI * 1.15), m.coyote);
  strap.rotation.x = Math.PI / 2; strap.rotation.z = Math.PI * 0.92; strap.position.set(0, 0, -0.06);
  g.add(frameL, frameR, bridge, lensL, lensR, foam, strap);
};

// 4. Military Combat Boots (Pair with Deep Lug Sole, Reinforced Toe Cap, Lace Eyelets, Padded Collar)
window.GEAR_BUILDERS.boots = function(g, m) {
  for (const side of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(side * 0.16, -0.05, 0); b.rotation.y = -side * 0.15;
    // Outsole + Heel + Lug treads
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.34), m.rubber); sole.position.set(0, -0.14, 0.02);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.11), m.rubber); heel.position.set(0, -0.165, -0.09);
    // Foot Vamp + Rounded Toe Cap
    const vamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.24), m.coyote); vamp.position.set(0, -0.07, 0.02);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), m.leather); toe.scale.set(1.0, 0.72, 1.15); toe.position.set(0, -0.08, 0.14);
    // High Ankle Shaft + Padded Collar
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.26, 12), m.coyote); shaft.position.set(0, 0.08, -0.05);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 8, 14), m.kevlar); collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.20, -0.05);
    // Speed-lace bars
    for (let i = 0; i < 5; i++) {
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.012, 0.018), m.rubber);
      lace.position.set(0, -0.01 + i * 0.044, 0.025); b.add(lace);
    }
    b.add(sole, heel, vamp, toe, shaft, collar);
    g.add(b);
  }
};

// 5. Military MRE Combat Rations Pack (Sealed Foil Pouch, Med-Kit Band, Canteen, Tactical Spoon)
window.GEAR_BUILDERS.rations = function(g, m) {
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.11), m.coyote);
  const topSeal = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.045, 0.03), m.cordura); topSeal.position.set(0, 0.23, 0);
  const botSeal = topSeal.clone(); botSeal.position.y = -0.23;
  // Front Label Panel + Green Med Cross
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.015), m.kevlar); panel.position.set(0, 0.02, 0.058);
  const crossMat = new THREE.MeshBasicMaterial({ color: 0x06d6a0 });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.036, 0.015), crossMat); c1.position.set(0, 0.04, 0.068);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.13, 0.015), crossMat); c2.position.set(0, 0.04, 0.068);
  // Attached Military Canteen on Side
  const canteen = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.22, 14), m.cordura); canteen.position.set(0.23, -0.05, 0.02);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10), m.rubber); cap.position.set(0.23, 0.08, 0.02);
  g.add(pouch, topSeal, botSeal, panel, c1, c2, canteen, cap);
};

// 6. Ops-Core FAST Tactical Ballistic Helmet (High-cut shell, NVG Shroud, Dual ARC Side Rails, Strobe, Chinstrap)
window.GEAR_BUILDERS.helmet = function(g, m) {
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), m.cordura);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.014, 8, 24), m.rubber); rim.rotation.x = Math.PI / 2; rim.position.y = -0.03;
  // Front NVG Mount Shroud + Dual Night-Vision Tubes
  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.095, 0.035), m.darkMetal); shroud.position.set(0, 0.12, 0.255); shroud.rotation.x = -0.35;
  const nvgArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.09), m.darkMetal); nvgArm.position.set(0, 0.14, 0.30);
  const nvgLensMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  for (const nx of [-0.045, 0.045]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.11, 12), m.kevlar);
    tube.rotation.x = Math.PI / 2; tube.position.set(nx, 0.12, 0.33);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.008, 12), nvgLensMat);
    lens.rotation.x = Math.PI / 2; lens.position.set(nx, 0.12, 0.386);
    g.add(tube, lens);
  }
  // Dual ARC Accessory Side Rails + Tactical Flashlight
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 0.24), m.coyote);
    rail.position.set(sx * 0.275, 0.02, 0.0); rail.rotation.z = -sx * 0.15; g.add(rail);
  }
  const lightBody = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.10, 10), m.darkMetal);
  lightBody.rotation.x = Math.PI / 2; lightBody.position.set(0.30, 0.04, 0.06);
  // Top IR Strobe + Rear Counterweight Pouch
  const strobe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.028, 0.09), m.kevlar); strobe.position.set(0, 0.285, -0.02);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.045), m.coyote); counter.position.set(0, 0.03, -0.27);
  // Chinstrap
  const chin = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 6, 16, Math.PI), m.kevlar);
  chin.rotation.z = Math.PI; chin.position.set(0, -0.02, 0.02);
  g.add(shell, rim, shroud, nvgArm, lightBody, strobe, counter, chin);
};

window.buildGearModel = function(gearId) {
  const g = new THREE.Group();
  const mats = _getGearMats();
  const fn = window.GEAR_BUILDERS[gearId] || window.GEAR_BUILDERS.vest;
  fn(g, mats);
  return g;
};
