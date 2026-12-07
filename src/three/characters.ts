import * as THREE from 'three';
import { MaterialRegistry } from './materials';

export type CharacterPose =
  | 'seated-sewing'
  | 'seated-office'
  | 'standing-organize'
  | 'standing-press';

export type HairStyle = 'bun-dark' | 'bun-brown' | 'bun-auburn' | 'short-dark' | 'bob-chestnut';

export interface CharacterConfig {
  gender: 'female' | 'male';
  skinHex: number;
  skinCss: string;
  hairStyle: HairStyle;
  hairHex: number;
  hairCss: string;
  eyeCss: string;
  lipCss: string;
  shirtHex: number;
  pantsHex: number;
  shoeHex: number;
  pose: CharacterPose;
  ppe: {
    safetyGlasses?: boolean;
    workGloves?: boolean;
    thermalGloves?: boolean;
    apron?: boolean;
    safetyBoots?: boolean;
  };
  outfitStyle?: 'work' | 'blazer';
}

export interface CharacterArmRig {
  shoulder: THREE.Group;
  elbow: THREE.Group;
  hand: THREE.Group;
}

export interface CharacterLegRig {
  hip: THREE.Group;
  knee: THREE.Group;
  ankle: THREE.Group;
}

export interface CharacterRig {
  root: THREE.Group;
  pelvisPivot: THREE.Group;
  torsoGroup: THREE.Group;
  headPivot: THREE.Group;
  armL: CharacterArmRig;
  armR: CharacterArmRig;
  legL: CharacterLegRig;
  legR: CharacterLegRig;
  carriedBox: THREE.Mesh;
  carriedEcobag: THREE.Group;
  drinkingCup: THREE.Mesh;
  clipboard: THREE.Group;
  cleaningMop: THREE.Group;
  standingHipY: number;
}

export interface BuiltCharacter {
  root: THREE.Group;
  rig: CharacterRig;
}

function enableShadows(group: THREE.Object3D) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function createFaceTexture(
  mats: MaterialRegistry,
  skinCss: string,
  eyeCss: string,
  lipCss: string,
  hairCss: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Base natural human skin tone with gentle top-to-bottom illumination
  const baseGrad = ctx.createLinearGradient(0, 80, 0, 460);
  baseGrad.addColorStop(0, skinCss);
  baseGrad.addColorStop(1, skinCss);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle pore micro-variation so skin never looks plastic
  for (let i = 0; i < 1400; i++) {
    const px = Math.random() * 512;
    const py = 120 + Math.random() * 300;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 240, 230, 0.045)' : 'rgba(70, 38, 22, 0.045)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Soft natural facial contour: temples, cheek warmth & under-chin modeling
  const cheekL = ctx.createRadialGradient(202, 290, 6, 202, 290, 48);
  cheekL.addColorStop(0, 'rgba(196, 114, 102, 0.24)');
  cheekL.addColorStop(1, 'rgba(196, 114, 102, 0)');
  ctx.fillStyle = cheekL;
  ctx.fillRect(145, 235, 115, 110);

  const cheekR = ctx.createRadialGradient(310, 290, 6, 310, 290, 48);
  cheekR.addColorStop(0, 'rgba(196, 114, 102, 0.24)');
  cheekR.addColorStop(1, 'rgba(196, 114, 102, 0)');
  ctx.fillStyle = cheekR;
  ctx.fillRect(252, 235, 115, 110);

  const jawGrad = ctx.createLinearGradient(0, 325, 0, 470);
  jawGrad.addColorStop(0, 'rgba(0,0,0,0)');
  jawGrad.addColorStop(1, 'rgba(65,35,22,0.18)');
  ctx.fillStyle = jawGrad;
  ctx.fillRect(0, 325, 512, 145);

  // Nose bridge highlight & natural shadow
  const noseHi = ctx.createLinearGradient(250, 240, 262, 292);
  noseHi.addColorStop(0, 'rgba(255,248,240,0.12)');
  noseHi.addColorStop(1, 'rgba(255,248,240,0)');
  ctx.fillStyle = noseHi;
  ctx.fillRect(250, 240, 12, 52);

  ctx.fillStyle = 'rgba(85, 48, 34, 0.19)';
  ctx.beginPath();
  ctx.ellipse(256, 291, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(55, 28, 18, 0.26)';
  ctx.beginPath();
  ctx.ellipse(249, 292, 2.3, 1.4, 0, 0, Math.PI * 2);
  ctx.ellipse(263, 292, 2.3, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural feathered eyebrows
  ctx.strokeStyle = hairCss;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(196, 224);
  ctx.quadraticCurveTo(217, 214, 235, 222);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(277, 222);
  ctx.quadraticCurveTo(295, 214, 316, 224);
  ctx.stroke();

  // Realistic human almond eyes (natural proportion, limbal ring, crease, muted sclera)
  const drawEye = (cx: number, cy: number) => {
    ctx.strokeStyle = 'rgba(72, 42, 30, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 16, 8.5, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    ctx.fillStyle = '#EFECE7';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 13.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Limbal ring + Iris
    ctx.fillStyle = '#1E1916';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = eyeCss;
    ctx.beginPath();
    ctx.arc(cx, cy, 5.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#141518';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(cx + 1.8, cy - 1.8, 1.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#261D18';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 0.5, 14, 6.4, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  };

  drawEye(216, 245);
  drawEye(296, 245);

  // Subtle philtrum + calm natural mouth
  ctx.fillStyle = lipCss;
  ctx.beginPath();
  ctx.moveTo(238, 326);
  ctx.quadraticCurveTo(256, 321, 274, 326);
  ctx.quadraticCurveTo(256, 336, 238, 326);
  ctx.fill();

  ctx.strokeStyle = 'rgba(72, 34, 34, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(240, 326);
  ctx.quadraticCurveTo(256, 329.5, 272, 326);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  mats.textures.push(tex);
  return tex;
}

function createHairTexture(
  mats: MaterialRegistry,
  hairCss: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = hairCss;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    ctx.strokeStyle =
      i % 3 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(10,8,6,0.16)';
    ctx.lineWidth = 1 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (Math.random() - 0.5) * 10, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  mats.textures.push(tex);
  return tex;
}

function createUniformTexture(
  mats: MaterialRegistry,
  baseHex: number
): THREE.CanvasTexture {
  const col = new THREE.Color(baseHex);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = `#${col.getHexString()}`;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 128; i += 3) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  mats.textures.push(tex);
  return tex;
}

function makeMat(
  mats: MaterialRegistry,
  color: number,
  roughness = 0.72,
  metalness = 0.04
): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  mats.materials.push(m);
  return m;
}

function buildLimbSegment(
  rTop: number,
  rBot: number,
  len: number,
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(rTop, rBot, len, 14);
  geo.translate(0, -len / 2, 0);
  return new THREE.Mesh(geo, mat);
}

function buildShoe(
  mats: MaterialRegistry,
  shoeMat: THREE.Material,
  isSafetyBoot: boolean
): THREE.Group {
  const g = new THREE.Group();
  const soleMat = mats.rubber;

  // Rubber tread sole
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.022, 0.23), soleMat);
  sole.position.set(0, 0.011, 0.04);
  g.add(sole);

  // Upper foot body
  const upperH = isSafetyBoot ? 0.075 : 0.05;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.082, upperH, 0.21), shoeMat);
  upper.position.set(0, 0.022 + upperH / 2, 0.035);
  g.add(upper);

  // Rounded toe cap (steel toe cap accent on safety boot)
  const toeMat = isSafetyBoot ? mats.steelDark : shoeMat;
  const toe = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 10),
    toeMat
  );
  toe.scale.set(0.95, isSafetyBoot ? 0.8 : 0.62, 1.15);
  toe.position.set(0, 0.044, 0.13);
  g.add(toe);

  if (isSafetyBoot) {
    // Ankle boot collar
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.046, 0.06, 12),
      shoeMat
    );
    cuff.position.set(0, 0.11, -0.02);
    g.add(cuff);
  }
  return g;
}

function buildHand(
  handMat: THREE.Material,
  isGlove: boolean,
  isThermal: boolean,
  side: -1 | 1
): THREE.Group {
  const g = new THREE.Group();
  const palmW = isThermal ? 0.056 : isGlove ? 0.048 : 0.044;
  const palmL = isThermal ? 0.092 : 0.078;
  const palmT = isThermal ? 0.034 : 0.025;

  const palm = new THREE.Mesh(new THREE.BoxGeometry(palmW, palmL, palmT), handMat);
  palm.position.set(0, -palmL / 2, 0);
  g.add(palm);

  // Smooth rounded finger mitten / closed fingers block (clean, no creepy stick fingers)
  const fingers = new THREE.Mesh(
    new THREE.BoxGeometry(palmW * 0.94, palmL * 0.65, palmT * 0.82),
    handMat
  );
  fingers.position.set(0, -palmL - palmL * 0.28, 0.004);
  g.add(fingers);

  // Natural thumb mirrored inward
  const thumb = new THREE.Mesh(
    new THREE.CapsuleGeometry(palmT * 0.34, 0.028, 4, 8),
    handMat
  );
  thumb.position.set(-side * palmW * 0.52, -palmL * 0.55, 0.01);
  thumb.rotation.z = side * 0.35;
  g.add(thumb);

  if (isThermal) {
    // Insulated gauntlet cuff extending up forearm
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.044, 0.095, 12),
      handMat
    );
    cuff.position.set(0, 0.04, 0);
    g.add(cuff);
  }
  return g;
}

function buildHair(
  style: HairStyle,
  hairMat: THREE.Material,
  tieMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Base skull cap (shifted slightly back so face stays clean)
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.104, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  cap.scale.set(0.96, 1.05, 1.05);
  cap.position.set(0, 0.018, -0.012);
  cap.rotation.x = -0.22;
  g.add(cap);

  // Back of head coverage
  const backCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.102, 16, 12),
    hairMat
  );
  backCap.scale.set(0.95, 0.92, 0.72);
  backCap.position.set(0, 0.005, -0.042);
  g.add(backCap);

  if (style === 'bun-dark' || style === 'bun-brown' || style === 'bun-auburn') {
    // Neat pulled-back temple waves + tidy tied bun (cabelo preso)
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.009, 8, 16),
      tieMat
    );
    band.position.set(0, 0.025, -0.108);
    g.add(band);

    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), hairMat);
    bun.scale.set(1.0, 0.95, 0.9);
    bun.position.set(0, 0.028, -0.132);
    g.add(bun);
  } else if (style === 'bob-chestnut') {
    // Smooth shoulder-length layered hair framing the owner's face
    [-1, 1].forEach((side) => {
      const lock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.036, 0.145, 6, 10),
        hairMat
      );
      lock.position.set(side * 0.088, -0.065, -0.015);
      lock.rotation.z = side * -0.12;
      g.add(lock);
    });
    const backFall = new THREE.Mesh(
      new THREE.BoxGeometry(0.175, 0.17, 0.075),
      hairMat
    );
    backFall.position.set(0, -0.068, -0.076);
    g.add(backFall);
  } else {
    // Short neat male crop with subtle front volume
    const topCrop = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 10),
      hairMat
    );
    topCrop.scale.set(0.95, 0.55, 0.98);
    topCrop.position.set(0, 0.075, 0.004);
    g.add(topCrop);
  }

  return g;
}

function buildSafetyGlasses(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const lensGeo = new THREE.BoxGeometry(0.042, 0.024, 0.005);
  const lensL = new THREE.Mesh(lensGeo, mats.glass);
  lensL.position.set(-0.025, 0.006, 0.104);
  const lensR = new THREE.Mesh(lensGeo, mats.glass);
  lensR.position.set(0.025, 0.006, 0.104);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.005, 0.005), mats.steelBrushed);
  bridge.position.set(0, 0.009, 0.105);
  [-1, 1].forEach((side) => {
    const temple = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.005, 0.095),
      mats.steelBrushed
    );
    temple.position.set(side * 0.048, 0.008, 0.056);
    g.add(temple);
  });
  g.add(lensL, lensR, bridge);
  return g;
}

export function createFactoryCharacter(
  mats: MaterialRegistry,
  cfg: CharacterConfig
): BuiltCharacter {
  const root = new THREE.Group();

  const skinMat = makeMat(mats, cfg.skinHex, 0.72, 0.01);
  const hairTex = createHairTexture(mats, cfg.hairCss);
  const hairMat = new THREE.MeshStandardMaterial({
    map: hairTex,
    roughness: 0.72,
    metalness: 0.06,
  });
  mats.materials.push(hairMat);
  const uniformTex = createUniformTexture(mats, cfg.shirtHex);
  const shirtMat = new THREE.MeshStandardMaterial({
    map: uniformTex,
    roughness: 0.9,
    metalness: 0.01,
  });
  mats.materials.push(shirtMat);
  const pantsMat = makeMat(mats, cfg.pantsHex, 0.88, 0.02);
  const shoeMat = makeMat(mats, cfg.shoeHex, 0.52, 0.08);
  const gloveMat = cfg.ppe.thermalGloves
    ? makeMat(mats, 0x4b5563, 0.65, 0.12)
    : makeMat(mats, 0x3b4d5e, 0.75, 0.05);
  const apronMat = makeMat(mats, 0x3e596a, 0.86, 0.02);

  const faceTex = createFaceTexture(
    mats,
    cfg.skinCss,
    cfg.eyeCss,
    cfg.lipCss,
    cfg.hairCss
  );
  const headMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.7,
    metalness: 0.01,
  });
  mats.materials.push(headMat);

  const isFemale = cfg.gender === 'female';
  const shoulderW = isFemale ? 0.165 : 0.195;
  const waistW = isFemale ? 0.115 : 0.14;
  const hipW = isFemale ? 0.145 : 0.145;
  const hipY = isFemale ? 0.86 : 0.9;
  const thighLen = isFemale ? 0.39 : 0.41;
  const shinLen = isFemale ? 0.38 : 0.4;
  const upperArmLen = isFemale ? 0.25 : 0.27;
  const foreArmLen = isFemale ? 0.23 : 0.25;
  const torsoH = isFemale ? 0.44 : 0.47;

  // Pelvis / Hip base + tailored waist belt
  const pelvisPivot = new THREE.Group();
  pelvisPivot.position.set(0, hipY, 0);
  root.add(pelvisPivot);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(waistW, hipW, 0.15, 16),
    pantsMat
  );
  pelvisMesh.scale.set(1.12, 1, 0.74);
  pelvisMesh.position.y = 0.04;
  pelvisPivot.add(pelvisMesh);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(waistW * 1.03, waistW * 1.03, 0.028, 16),
    mats.rubber
  );
  belt.scale.set(1.12, 1, 0.75);
  belt.position.y = 0.105;
  pelvisPivot.add(belt);
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.03, 0.016),
    mats.chrome
  );
  buckle.position.set(0, 0.105, waistW * 0.78);
  pelvisPivot.add(buckle);

  // Torso group pivoting at waist
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.1, 0);
  pelvisPivot.add(torsoGroup);

  const torsoMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(shoulderW, waistW, torsoH, 16),
    shirtMat
  );
  torsoMesh.scale.set(1.1, 1, 0.68);
  torsoMesh.position.y = torsoH / 2;
  torsoGroup.add(torsoMesh);

  // Subtle lapel / collar / uniform pocket & ID badge detail
  if (cfg.outfitStyle === 'blazer') {
    const blouseMat = mats.fabricWhite;
    const vNeck = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.14, 0.02), blouseMat);
    vNeck.position.set(0, torsoH - 0.09, 0.088);
    torsoGroup.add(vNeck);

    // Blazer lower hem jacket skirt
    const hem = new THREE.Mesh(
      new THREE.CylinderGeometry(waistW * 1.15, hipW * 1.15, 0.14, 16),
      shirtMat
    );
    hem.scale.set(1.12, 1, 0.74);
    hem.position.set(0, -0.04, 0);
    torsoGroup.add(hem);
  } else {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.014, 8, 16),
      shirtMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, torsoH - 0.01, 0.005);
    torsoGroup.add(collar);

    // Subtle chest pocket + factory badge
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.062, 0.012),
      mats.brandBlueDark
    );
    pocket.position.set(0.068, torsoH * 0.68, 0.092);
    torsoGroup.add(pocket);
    const idTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.026, 0.008),
      mats.plasticWhite
    );
    idTag.position.set(-0.065, torsoH * 0.72, 0.095);
    torsoGroup.add(idTag);
  }

  // Protective apron (Personalização only)
  if (cfg.ppe.apron) {
    const bib = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, torsoH * 0.85, 0.024),
      apronMat
    );
    bib.position.set(0, torsoH * 0.45, 0.102);
    torsoGroup.add(bib);

    // Neck strap
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.009, 6, 16),
      apronMat
    );
    strap.rotation.x = Math.PI / 2 + 0.18;
    strap.position.set(0, torsoH + 0.01, 0.015);
    torsoGroup.add(strap);

    // Lower apron skirt hanging over thighs
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.36, 0.024),
      apronMat
    );
    skirt.position.set(0, -0.18, 0.104);
    torsoGroup.add(skirt);
  }

  // Neck + Sculpted Sims-like Head (rotated so U=0.5 faces +Z)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, torsoH + 0.01, 0);
  torsoGroup.add(headPivot);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.048, 0.08, 12),
    skinMat
  );
  neck.position.y = 0.035;
  headPivot.add(neck);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.098, 24, 20), headMat);
  headMesh.scale.set(0.88, 1.08, 0.95);
  headMesh.position.y = 0.145;
  // SphereGeometry U=0.5 faces +X by default, so rotate -PI/2 around Y to face +Z
  headMesh.rotation.y = -Math.PI / 2;
  headPivot.add(headMesh);

  // Subtle ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), skinMat);
    ear.scale.set(0.5, 1.0, 0.75);
    ear.position.set(side * 0.086, 0.14, -0.008);
    headPivot.add(ear);
  });

  // Hairstyle
  const hair = buildHair(cfg.hairStyle, hairMat, mats.brandBlueDark);
  hair.position.set(0, 0.145, 0);
  headPivot.add(hair);

  // Protective safety glasses if enabled
  if (cfg.ppe.safetyGlasses) {
    const glasses = buildSafetyGlasses(mats);
    glasses.position.set(0, 0.148, 0);
    headPivot.add(glasses);
  }

  // Arms (articulated shoulder -> upper arm -> elbow -> forearm -> hand)
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (shoulderW + 0.025), torsoH - 0.045, 0);
    torsoGroup.add(shoulder);

    // Sleeve cap
    const sleeveCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 12, 10),
      shirtMat
    );
    shoulder.add(sleeveCap);

    const upperArm = buildLimbSegment(
      0.044,
      0.036,
      upperArmLen,
      cfg.outfitStyle === 'blazer' ? shirtMat : skinMat
    );
    if (cfg.outfitStyle !== 'blazer') {
      // Short sleeve
      const shortSleeve = buildLimbSegment(0.048, 0.045, 0.12, shirtMat);
      shoulder.add(shortSleeve);
    }
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -upperArmLen, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 10, 8),
      cfg.outfitStyle === 'blazer' ? shirtMat : skinMat
    );
    elbow.add(elbowCap);

    const foreArm = buildLimbSegment(
      0.035,
      0.027,
      foreArmLen,
      cfg.outfitStyle === 'blazer' ? shirtMat : skinMat
    );
    elbow.add(foreArm);

    const handMat =
      cfg.ppe.workGloves || cfg.ppe.thermalGloves ? gloveMat : skinMat;
    const hand = buildHand(
      handMat,
      Boolean(cfg.ppe.workGloves),
      Boolean(cfg.ppe.thermalGloves),
      side
    );
    hand.position.set(0, -foreArmLen, 0);
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);

  // Legs (articulated hip -> thigh -> knee -> shin -> shoe)
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.088, 0.0, 0);
    pelvisPivot.add(hip);

    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), pantsMat);
    hip.add(hipCap);

    const thigh = buildLimbSegment(0.064, 0.05, thighLen, pantsMat);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -thighLen, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), pantsMat);
    knee.add(kneeCap);

    const shin = buildLimbSegment(0.048, 0.038, shinLen, pantsMat);
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -shinLen, 0);
    knee.add(ankle);

    const shoe = buildShoe(mats, shoeMat, Boolean(cfg.ppe.safetyBoots));
    shoe.position.set(0, -0.085, 0);
    ankle.add(shoe);

    return { hip, knee, ankle, shoe };
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // Optional carried supply box, folded ecobag stack & water cup controlled by workday simulation
  const carriedBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.2, 0.24),
    mats.cardboard
  );
  carriedBox.position.set(0, 0.18, 0.34);
  carriedBox.visible = cfg.pose === 'standing-organize';
  torsoGroup.add(carriedBox);

  const carriedEcobag = new THREE.Group();
  const bag1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.34), mats.fabricCotton);
  const bag2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.32), mats.fabricWhite);
  bag2.position.y = 0.032;
  const strapArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.008, 6, 14, Math.PI),
    mats.fabricCotton
  );
  strapArc.rotation.x = Math.PI / 2;
  strapArc.rotation.z = Math.PI;
  strapArc.position.set(0, 0.04, -0.15);
  carriedEcobag.add(bag1, bag2, strapArc);
  carriedEcobag.position.set(0, 0.16, 0.31);
  carriedEcobag.visible = false;
  torsoGroup.add(carriedEcobag);

  const drinkingCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.025, 0.082, 12),
    mats.plasticWhite
  );
  drinkingCup.position.set(0, -0.095, 0.03);
  drinkingCup.rotation.x = Math.PI / 2;
  drinkingCup.visible = false;
  armR.hand.add(drinkingCup);

  const clipboard = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.012, 0.25),
    mats.woodLight
  );
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.006, 0.21),
    mats.plasticWhite
  );
  sheet.position.y = 0.008;
  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.018, 0.028),
    mats.chrome
  );
  clip.position.set(0, 0.012, -0.105);
  clipboard.add(board, sheet, clip);
  clipboard.position.set(-0.02, -0.09, 0.11);
  clipboard.rotation.x = 0.28;
  clipboard.visible = false;
  armL.hand.add(clipboard);

  const cleaningMop = new THREE.Group();
  const mopHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 1.24, 10),
    mats.aluminum
  );
  mopHandle.position.set(0, -0.22, 0.16);
  mopHandle.rotation.x = 0.45;
  const mopHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.045, 0.11),
    mats.brandBlue
  );
  mopHead.position.set(0, -0.78, 0.43);
  const mopPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.025, 0.13),
    mats.fabricWhite
  );
  mopPad.position.set(0, -0.805, 0.43);
  cleaningMop.add(mopHandle, mopHead, mopPad);
  cleaningMop.visible = false;
  armR.hand.add(cleaningMop);

  // =========================================================================
  // NATURAL INITIAL POSES (default character faces +Z)
  // =========================================================================
  if (cfg.pose === 'seated-sewing') {
    pelvisPivot.position.y = 0.49;
    torsoGroup.rotation.x = 0.16;
    headPivot.rotation.x = 0.14;

    legL.hip.rotation.x = -Math.PI / 2 + 0.08;
    legR.hip.rotation.x = -Math.PI / 2 + 0.08;
    legL.knee.rotation.x = Math.PI / 2 - 0.08;
    legR.knee.rotation.x = Math.PI / 2 - 0.08;

    armL.shoulder.rotation.set(-0.68, 0, -0.14);
    armL.elbow.rotation.set(-0.78, 0, 0.18);

    armR.shoulder.rotation.set(-0.68, 0, 0.14);
    armR.elbow.rotation.set(-0.78, 0, -0.18);
  } else if (cfg.pose === 'seated-office') {
    pelvisPivot.position.y = 0.49;
    torsoGroup.rotation.x = 0.08;
    headPivot.rotation.x = 0.06;

    legL.hip.rotation.x = -Math.PI / 2 + 0.06;
    legR.hip.rotation.x = -Math.PI / 2 + 0.06;
    legL.knee.rotation.x = Math.PI / 2 - 0.06;
    legR.knee.rotation.x = Math.PI / 2 - 0.06;

    armL.shoulder.rotation.set(-0.52, 0, -0.1);
    armL.elbow.rotation.set(-0.92, 0, 0.12);

    armR.shoulder.rotation.set(-0.52, 0, 0.1);
    armR.elbow.rotation.set(-0.92, 0, -0.12);
  } else if (cfg.pose === 'standing-organize') {
    torsoGroup.rotation.x = 0.05;
    headPivot.rotation.x = 0.04;

    legL.hip.rotation.x = -0.04;
    legR.hip.rotation.x = 0.04;

    armL.shoulder.rotation.set(-0.62, 0, -0.12);
    armL.elbow.rotation.set(-0.85, 0, 0.22);

    armR.shoulder.rotation.set(-0.62, 0, 0.12);
    armR.elbow.rotation.set(-0.85, 0, -0.22);
  } else if (cfg.pose === 'standing-press') {
    torsoGroup.rotation.x = 0.1;
    headPivot.rotation.x = 0.12;

    legL.hip.rotation.x = -0.05;
    legR.hip.rotation.x = 0.05;

    armR.shoulder.rotation.set(-0.82, 0, 0.08);
    armR.elbow.rotation.set(-0.58, 0, -0.1);

    armL.shoulder.rotation.set(-0.58, 0, -0.14);
    armL.elbow.rotation.set(-0.78, 0, 0.16);
  }

  enableShadows(root);

  return {
    root,
    rig: {
      root,
      pelvisPivot,
      torsoGroup,
      headPivot,
      armL: { shoulder: armL.shoulder, elbow: armL.elbow, hand: armL.hand },
      armR: { shoulder: armR.shoulder, elbow: armR.elbow, hand: armR.hand },
      legL: { hip: legL.hip, knee: legL.knee, ankle: legL.ankle },
      legR: { hip: legR.hip, knee: legR.knee, ankle: legR.ankle },
      carriedBox,
      carriedEcobag,
      drinkingCup,
      clipboard,
      cleaningMop,
      standingHipY: hipY,
    },
  };
}
