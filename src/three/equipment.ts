import * as THREE from 'three';
import { MaterialRegistry, SafetySignKind } from './materials';

function enableShadows(group: THREE.Object3D, cast = true, receive = true) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = cast;
      obj.receiveShadow = receive;
    }
  });
}

function addBox(
  parent: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function createEcobag(
  mats: MaterialRegistry,
  colorMat?: THREE.Material,
  printed = false
): THREE.Group {
  const g = new THREE.Group();
  const bagMat = colorMat ?? mats.fabricCotton;
  // Flat folded or semi-flat ecobag body
  addBox(g, 0.34, 0.028, 0.38, 0, 0.014, 0, bagMat);
  // Two fabric handles extending from top edge (-Z)
  const handleGeo = new THREE.TorusGeometry(0.075, 0.009, 6, 16, Math.PI);
  const h1 = new THREE.Mesh(handleGeo, bagMat);
  h1.rotation.x = Math.PI / 2;
  h1.rotation.z = Math.PI;
  h1.position.set(0, 0.018, -0.19);
  g.add(h1);

  if (printed) {
    const printMat = mats.brandBlue;
    addBox(g, 0.16, 0.004, 0.14, 0, 0.03, 0.02, printMat);
  }
  enableShadows(g, true, true);
  return g;
}

export function createWorkChair(
  mats: MaterialRegistry,
  seatMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const cushion = seatMat ?? mats.plasticBlue;

  // 5-star caster base
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 0.25), mats.steelDark);
    leg.position.set(Math.sin(angle) * 0.125, 0.055, Math.cos(angle) * 0.125);
    leg.rotation.y = angle;
    g.add(leg);

    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.022, 12),
      mats.rubber
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(angle) * 0.23, 0.024, Math.cos(angle) * 0.23);
    g.add(wheel);
  }

  // Gas lift column
  const col = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.36, 12),
    mats.steelDark
  );
  col.position.y = 0.24;
  g.add(col);

  // Seat cushion
  addBox(g, 0.44, 0.06, 0.42, 0, 0.45, 0, cushion);

  // Backrest spine + cushion (facing -Z by default)
  addBox(g, 0.04, 0.36, 0.025, 0, 0.62, 0.21, mats.steelDark);
  addBox(g, 0.4, 0.28, 0.055, 0, 0.76, 0.19, cushion);

  enableShadows(g, true, true);
  return g;
}

export function createComputerSet(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();

  // Monitor stand base & neck
  addBox(g, 0.22, 0.015, 0.16, 0, 0.008, -0.06, mats.plasticDark);
  addBox(g, 0.045, 0.16, 0.03, 0, 0.09, -0.09, mats.plasticDark);

  // Monitor frame & screen
  addBox(g, 0.54, 0.32, 0.025, 0, 0.27, -0.07, mats.plasticDark);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), mats.screenMonitor);
  scr.position.set(0, 0.27, -0.056);
  g.add(scr);

  // Keyboard & mouse
  addBox(g, 0.38, 0.016, 0.13, -0.04, 0.008, 0.13, mats.plasticDark);
  addBox(g, 0.06, 0.022, 0.095, 0.22, 0.011, 0.13, mats.plasticDark);

  // Desktop CPU tower on side
  addBox(g, 0.18, 0.38, 0.36, -0.4, 0.19, -0.04, mats.steelDark);
  addBox(g, 0.182, 0.02, 0.08, -0.4, 0.32, 0.11, mats.brandBlue);

  enableShadows(g, true, true);
  return g;
}

/**
 * 01 - ALMOXARIFADO: Industrial shelving rack A1-A9 stocked with cotton rolls, threads, and trims
 */
export function createAlmoxarifadoRack(
  mats: MaterialRegistry,
  codeLabel: string,
  variant: number
): THREE.Group {
  const g = new THREE.Group();
  const w = 0.82;
  const d = 1.24;
  const h = 1.98;

  // 4 Steel uprights
  const postGeo = new THREE.BoxGeometry(0.045, h, 0.045);
  const corners = [
    [-w / 2 + 0.022, -d / 2 + 0.022],
    [w / 2 - 0.022, -d / 2 + 0.022],
    [-w / 2 + 0.022, d / 2 - 0.022],
    [w / 2 - 0.022, d / 2 - 0.022],
  ];
  corners.forEach(([cx, cz]) => {
    const post = new THREE.Mesh(postGeo, mats.brandBlueDark);
    post.position.set(cx, h / 2, cz);
    g.add(post);
  });

  // 4 Shelf tiers
  const levels = [0.16, 0.72, 1.28, 1.84];
  levels.forEach((ly, idx) => {
    addBox(g, w, 0.04, d, 0, ly, 0, mats.woodLight);
    addBox(g, w + 0.01, 0.045, 0.03, 0, ly, d / 2 - 0.015, mats.brandBlue);
    addBox(g, w + 0.01, 0.045, 0.03, 0, ly, -d / 2 + 0.015, mats.brandBlue);

    if (idx < 3) {
      const shelfTop = ly + 0.02;
      if ((variant + idx) % 3 === 0) {
        // Cotton fabric bolts/rolls (tecidos de algodão)
        const rollColors = [mats.fabricCotton, mats.fabricWhite, mats.fabricBlue];
        for (let r = 0; r < 3; r++) {
          const roll = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.09, 0.68, 16),
            rollColors[(r + variant) % rollColors.length]
          );
          roll.rotation.z = Math.PI / 2;
          roll.position.set(0, shelfTop + 0.09, -0.35 + r * 0.35);
          g.add(roll);
          const core = new THREE.Mesh(
            new THREE.CylinderGeometry(0.026, 0.026, 0.72, 10),
            mats.cardboard
          );
          core.rotation.z = Math.PI / 2;
          core.position.copy(roll.position);
          g.add(core);
        }
        for (let r = 0; r < 2; r++) {
          const roll = new THREE.Mesh(
            new THREE.CylinderGeometry(0.085, 0.085, 0.68, 16),
            mats.fabricCotton
          );
          roll.rotation.z = Math.PI / 2;
          roll.position.set(0, shelfTop + 0.245, -0.175 + r * 0.35);
          g.add(roll);
        }
      } else if ((variant + idx) % 3 === 1) {
        // Aviamentos & trims storage boxes
        for (let b = 0; b < 3; b++) {
          addBox(
            g,
            0.6,
            0.28,
            0.33,
            0,
            shelfTop + 0.14,
            -0.36 + b * 0.36,
            b % 2 === 0 ? mats.plasticBlue : mats.cardboard
          );
          addBox(g, 0.14, 0.07, 0.01, 0.305, shelfTop + 0.16, -0.36 + b * 0.36, mats.plasticWhite);
        }
      } else {
        // Thread cones (linhas)
        for (let t = 0; t < 4; t++) {
          for (let col = 0; col < 2; col++) {
            const cone = new THREE.Mesh(
              new THREE.CylinderGeometry(0.038, 0.056, 0.2, 12),
              t % 2 === 0 ? mats.fabricWhite : mats.fabricBlue
            );
            cone.position.set(-0.16 + col * 0.32, shelfTop + 0.1, -0.405 + t * 0.27);
            g.add(cone);
          }
        }
      }
    }
  });

  // Rack code plaque (A1..A9)
  const plaqueTex = mats.makeSignTexture(codeLabel, undefined, {
    width: 160,
    height: 96,
    fontSize: 48,
    bg: '#FFFFFF',
    fg: '#1E293B',
    accent: '#789BAE',
  });
  const plaqueMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.4 });
  mats.materials.push(plaqueMat);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), plaqueMat);
  plaque.position.set(w / 2 + 0.005, 1.84, 0);
  plaque.rotation.y = Math.PI / 2;
  g.add(plaque);

  enableShadows(g, true, true);
  return g;
}

export function createQuarantineZone(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Striped hazard mat on floor
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.12), mats.quarantineStripe);
  mat.rotation.x = -Math.PI / 2;
  mat.position.y = 0.015;
  g.add(mat);

  // Inner dark pad
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(1.68, 0.88),
    mats.floorConcrete
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.02;
  g.add(pad);

  // Wooden pallet + quarantined crates aligned neatly
  addBox(g, 1.12, 0.1, 0.78, -0.22, 0.07, 0, mats.woodPallet);
  addBox(g, 0.44, 0.32, 0.4, -0.44, 0.28, -0.06, mats.cardboard);
  addBox(g, 0.42, 0.26, 0.36, 0.06, 0.25, 0.04, mats.cardboard);

  // Sign stand
  const signTex = mats.makeSignTexture('QUARENTENA', 'AGUARDANDO CONFERÊNCIA', {
    bg: '#FEF3C7',
    fg: '#78350F',
    accent: '#D97706',
    fontSize: 40,
  });
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 });
  mats.materials.push(signMat);
  addBox(g, 0.04, 0.92, 0.04, 0.66, 0.46, -0.22, mats.steelDark);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.21, 0.03), signMat);
  board.position.set(0.66, 0.92, -0.22);
  g.add(board);

  enableShadows(g, true, true);
  return g;
}

export function createMaterialCart(
  mats: MaterialRegistry,
  cargo: 'boxes' | 'mixed' = 'boxes'
): THREE.Group {
  const g = new THREE.Group();
  // 4 Caster wheels
  const wheels = [
    [-0.41, -0.22],
    [0.41, -0.22],
    [-0.41, 0.22],
    [0.41, 0.22],
  ];
  wheels.forEach(([wx, wz]) => {
    const w = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.038, 14),
      mats.rubber
    );
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.06, wz);
    g.add(w);
  });

  // Platform deck
  addBox(g, 1.04, 0.055, 0.58, 0, 0.15, 0, mats.brandBlue);

  // Tubular push handle on +X end
  addBox(g, 0.032, 0.76, 0.032, 0.49, 0.54, -0.24, mats.chrome);
  addBox(g, 0.032, 0.76, 0.032, 0.49, 0.54, 0.24, mats.chrome);
  addBox(g, 0.032, 0.032, 0.52, 0.49, 0.9, 0, mats.rubber);

  if (cargo === 'mixed') {
    // Cotton roll + stacked cardboard boxes
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.105, 0.5, 16),
      mats.fabricCotton
    );
    roll.rotation.x = Math.PI / 2;
    roll.position.set(-0.28, 0.285, 0);
    g.add(roll);
    addBox(g, 0.42, 0.28, 0.44, 0.12, 0.315, 0, mats.cardboard);
    addBox(g, 0.36, 0.22, 0.38, 0.12, 0.565, 0, mats.cardboard);
    addBox(g, 0.365, 0.015, 0.06, 0.12, 0.678, 0, mats.plasticWhite);
  } else {
    // Dedicated box-transport cart with 4 individually toggleable cardboard box loads
    const cargoGroup = new THREE.Group();
    cargoGroup.name = 'cartCargoGroup';

    const b0 = new THREE.Group();
    b0.name = 'cartBox0';
    addBox(b0, 0.44, 0.3, 0.46, -0.24, 0.325, 0, mats.cardboard);
    addBox(b0, 0.445, 0.015, 0.07, -0.24, 0.478, 0, mats.plasticWhite);

    const b1 = new THREE.Group();
    b1.name = 'cartBox1';
    addBox(b1, 0.38, 0.26, 0.44, 0.21, 0.305, 0, mats.cardboard);
    addBox(b1, 0.385, 0.015, 0.06, 0.21, 0.438, 0, mats.plasticWhite);

    const b2 = new THREE.Group();
    b2.name = 'cartBox2';
    addBox(b2, 0.38, 0.24, 0.38, -0.22, 0.595, 0.02, mats.cardboard);
    addBox(b2, 0.385, 0.015, 0.06, -0.22, 0.718, 0.02, mats.plasticWhite);

    const b3 = new THREE.Group();
    b3.name = 'cartBox3';
    addBox(b3, 0.32, 0.2, 0.34, 0.2, 0.535, -0.02, mats.cardboard);

    cargoGroup.add(b0, b1, b2, b3);
    g.add(cargoGroup);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * 02 - PICKING: Sorting & identification workbench
 */
export function createPickingBench(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const w = 2.15;
  const d = 0.88;
  const h = 0.86;

  // Frame legs
  [
    [-w / 2 + 0.08, -d / 2 + 0.08],
    [w / 2 - 0.08, -d / 2 + 0.08],
    [-w / 2 + 0.08, d / 2 - 0.08],
    [w / 2 - 0.08, d / 2 - 0.08],
  ].forEach(([lx, lz]) => addBox(g, 0.06, h - 0.04, 0.06, lx, (h - 0.04) / 2, lz, mats.steelDark));

  // Lower shelf + tabletop
  addBox(g, w - 0.12, 0.035, d - 0.12, 0, 0.24, 0, mats.steelBrushed);
  addBox(g, w, 0.05, d, 0, h - 0.025, 0, mats.woodLight);

  // Picking totes (blue organizing bins) + cut cotton bundles aligned neatly
  addBox(g, 0.5, 0.22, 0.4, -0.68, h + 0.11, 0, mats.plasticBlue);
  addBox(g, 0.4, 0.15, 0.34, -0.14, h + 0.075, -0.06, mats.fabricCotton);
  addBox(g, 0.4, 0.11, 0.34, -0.14, h + 0.205, -0.06, mats.fabricWhite);

  // Digital weighing scale + label printer aligned on right side
  addBox(g, 0.3, 0.05, 0.3, 0.42, h + 0.025, 0.06, mats.steelBrushed);
  addBox(g, 0.18, 0.12, 0.04, 0.42, h + 0.1, -0.12, mats.plasticDark);
  addBox(g, 0.22, 0.16, 0.24, 0.82, h + 0.08, -0.1, mats.plasticWhite);
  addBox(g, 0.12, 0.02, 0.08, 0.82, h + 0.04, 0.06, mats.plasticDark);

  enableShadows(g, true, true);
  return g;
}

/**
 * 03 - COSTURA: Industrial Sewing Machine Station (EXACTLY 2 in the factory)
 */
export function createSewingMachineStation(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const w = 1.36;
  const d = 0.68;
  const h = 0.76;

  // Steel industrial H-frame legs + cross bar + foot treadle pedal
  addBox(g, 0.05, h - 0.04, 0.56, -w / 2 + 0.1, (h - 0.04) / 2, 0, mats.steelDark);
  addBox(g, 0.05, h - 0.04, 0.56, w / 2 - 0.1, (h - 0.04) / 2, 0, mats.steelDark);
  addBox(g, w - 0.2, 0.04, 0.04, 0, 0.24, -0.15, mats.steelDark);
  // Foot pedal
  addBox(g, 0.26, 0.03, 0.18, 0, 0.09, 0.05, mats.rubber);

  // Tabletop + side drawer
  addBox(g, w, 0.045, d, 0, h - 0.022, 0, mats.woodLight);
  addBox(g, 0.32, 0.16, 0.48, -w / 2 + 0.24, h - 0.12, 0.04, mats.steelBrushed);

  // Industrial sewing machine bed & curved cast-iron body (white/blue-gray industrial finish)
  const mx = 0.04;
  const mz = -0.02;
  addBox(g, 0.48, 0.03, 0.2, mx, h + 0.015, mz, mats.plasticWhite);
  // Right pillar
  addBox(g, 0.11, 0.24, 0.14, mx + 0.18, h + 0.13, mz, mats.plasticWhite);
  // Top horizontal arm
  addBox(g, 0.44, 0.1, 0.11, mx + 0.02, h + 0.23, mz, mats.plasticWhite);
  // Head & needle bar housing
  addBox(g, 0.1, 0.17, 0.11, mx - 0.17, h + 0.18, mz, mats.plasticWhite);
  // Needle & presser foot
  const needle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.004, 0.08, 8),
    mats.chrome
  );
  needle.position.set(mx - 0.17, h + 0.065, mz);
  g.add(needle);

  // Handwheel on right side
  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.035, 16),
    mats.brandBlueDark
  );
  wheel.name = 'sewingWheel';
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(mx + 0.26, h + 0.22, mz);
  g.add(wheel);

  // Thread stand pole + 2 tall thread cones
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.56, 8),
    mats.chrome
  );
  pole.position.set(mx + 0.36, h + 0.28, mz - 0.16);
  g.add(pole);
  addBox(g, 0.22, 0.015, 0.1, mx + 0.36, h + 0.06, mz - 0.16, mats.steelDark);
  const cone1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.042, 0.14, 12),
    mats.fabricWhite
  );
  cone1.position.set(mx + 0.31, h + 0.14, mz - 0.16);
  g.add(cone1);
  const cone2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.042, 0.14, 12),
    mats.fabricBlue
  );
  cone2.position.set(mx + 0.41, h + 0.14, mz - 0.16);
  g.add(cone2);

  // Ecobag fabric piece under the needle + small stack on left side of table
  addBox(g, 0.32, 0.014, 0.34, mx - 0.17, h + 0.01, mz + 0.06, mats.fabricCotton);
  const stackBag = createEcobag(mats, mats.fabricCotton, false);
  stackBag.position.set(-0.48, h, 0.04);
  g.add(stackBag);

  enableShadows(g, true, true);
  return g;
}

/**
 * 03 - COSTURA: Organized support table holding finished ecobags ready for Personalização pickup
 */
export function createCosturaSupportBench(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const w = 1.05;
  const d = 0.68;
  const h = 0.76;

  // Frame legs aligned with sewing stations
  [
    [-w / 2 + 0.07, -d / 2 + 0.07],
    [w / 2 - 0.07, -d / 2 + 0.07],
    [-w / 2 + 0.07, d / 2 - 0.07],
    [w / 2 - 0.07, d / 2 - 0.07],
  ].forEach(([lx, lz]) =>
    addBox(g, 0.045, h - 0.04, 0.045, lx, (h - 0.04) / 2, lz, mats.steelDark)
  );

  // Lower fabric shelf + tabletop
  addBox(g, w - 0.12, 0.03, d - 0.12, 0, 0.22, 0, mats.steelBrushed);
  addBox(g, w, 0.045, d, 0, h - 0.022, 0, mats.woodLight);

  // Folded cut cotton stock on lower shelf
  addBox(g, 0.44, 0.12, 0.38, -0.18, 0.295, 0, mats.fabricCotton);
  addBox(g, 0.38, 0.1, 0.34, 0.24, 0.285, 0, mats.fabricWhite);

  // Two tidy stacks of finished unprinted ecobags on top ready for Personalização
  for (let i = 0; i < 4; i++) {
    const b1 = createEcobag(mats, mats.fabricCotton, false);
    b1.position.set(-0.22, h + i * 0.03, 0.02);
    g.add(b1);
  }
  for (let i = 0; i < 3; i++) {
    const b2 = createEcobag(mats, mats.fabricWhite, false);
    b2.position.set(0.22, h + i * 0.03, 0.02);
    g.add(b2);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * 04 - PERSONALIZAÇÃO: Clamshell / Swing-Away Heat Press + Transfer Printer
 */
export function createHeatPress(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();

  // Heavy steel base
  addBox(g, 0.52, 0.08, 0.56, 0, 0.04, 0, mats.steelDark);
  // Lower platen + silicone pad + ecobag being pressed
  addBox(g, 0.42, 0.04, 0.42, 0, 0.12, 0.04, mats.aluminum);
  const bag = createEcobag(mats, mats.fabricCotton, true);
  bag.position.set(0, 0.14, 0.04);
  g.add(bag);

  // Rear support column
  addBox(g, 0.1, 0.38, 0.12, 0, 0.25, -0.22, mats.brandBlueDark);
  // Upper heating platen angled open slightly (32 deg)
  const upperArm = new THREE.Group();
  upperArm.name = 'heatPressUpperArm';
  upperArm.position.set(0, 0.4, -0.18);
  upperArm.rotation.x = -0.52;
  addBox(upperArm, 0.44, 0.05, 0.44, 0, 0, 0.22, mats.brandBlue);
  // Digital temp/timer controller box
  addBox(upperArm, 0.18, 0.08, 0.12, 0, 0.06, 0.14, mats.plasticDark);
  // Ergonomic press handle
  addBox(upperArm, 0.04, 0.04, 0.22, 0, 0.03, 0.46, mats.chrome);
  addBox(upperArm, 0.18, 0.035, 0.035, 0, 0.03, 0.56, mats.rubber);
  g.add(upperArm);

  enableShadows(g, true, true);
  return g;
}

export function createTransferPrinter(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 0.72, 0.22, 0.42, 0, 0.11, 0, mats.plasticWhite);
  addBox(g, 0.68, 0.04, 0.16, 0, 0.22, -0.06, mats.brandBlue);
  // Output tray with printed transfer sheet
  addBox(g, 0.46, 0.015, 0.22, 0, 0.04, 0.26, mats.plasticDark);
  addBox(g, 0.34, 0.006, 0.24, 0, 0.052, 0.26, mats.fabricWhite);
  enableShadows(g, true, true);
  return g;
}

/**
 * 04 - PERSONALIZAÇÃO: Industrial Rotary Button-Maker Machine ("Máquina de Bottons") + Supplies Tray
 */
export function createButtonPressMachine(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();

  // Heavy cast-steel base plate (left-centered so supplies tray sits right next to it at +X)
  addBox(g, 0.28, 0.036, 0.36, -0.08, 0.018, 0, mats.steelDark);
  // 4 Anti-vibration rubber feet
  [
    [-0.19, -0.15],
    [0.03, -0.15],
    [-0.19, 0.15],
    [0.03, 0.15],
  ].forEach(([fx, fz]) => addBox(g, 0.035, 0.01, 0.035, fx, 0.005, fz, mats.rubber));

  // Rotary die slide track & aluminum turntable
  addBox(g, 0.24, 0.016, 0.28, -0.08, 0.044, 0.03, mats.aluminum);
  const dieStationFront = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.062, 0.038, 18),
    mats.steelBrushed
  );
  dieStationFront.position.set(-0.08, 0.07, 0.09);
  g.add(dieStationFront);

  // Sample printed artwork disc seated in front loading die
  const artDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.005, 16),
    mats.brandBlue
  );
  artDisc.position.set(-0.08, 0.092, 0.09);
  g.add(artDisc);

  // Rear C-frame cast industrial upright + upper die housing
  addBox(g, 0.085, 0.26, 0.09, -0.08, 0.16, -0.1, mats.brandBlueDark);
  addBox(g, 0.11, 0.08, 0.18, -0.08, 0.25, -0.03, mats.brandBlueDark);
  const upperDie = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.054, 0.075, 18),
    mats.chrome
  );
  upperDie.position.set(-0.08, 0.185, 0.02);
  g.add(upperDie);

  // Articulated lever arm pivot for press-worker animation
  const lever = new THREE.Group();
  lever.name = 'buttonPressLever';
  lever.position.set(-0.08, 0.265, -0.04);
  lever.rotation.x = -0.35; // raised ready position
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.012, 0.26, 12),
    mats.chrome
  );
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0.045, 0.08, 0.09);
  lever.add(shaft);
  const hubCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.12, 12),
    mats.steelDark
  );
  hubCollar.rotation.z = Math.PI / 2;
  lever.add(hubCollar);
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.017, 0.095, 14),
    mats.safetyRed
  );
  grip.rotation.x = Math.PI / 2;
  grip.position.set(0.045, 0.13, 0.21);
  lever.add(grip);
  g.add(lever);

  // Organized Button-Making Supplies Tray beside the press (+X side)
  addBox(g, 0.28, 0.022, 0.34, 0.23, 0.011, 0, mats.plasticDark);
  // Metal shells stack (conchas metálicas)
  for (let i = 0; i < 3; i++) {
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.032, 0.012, 14),
      mats.chrome
    );
    shell.position.set(0.17, 0.028 + i * 0.012, -0.09);
    g.add(shell);
  }
  // Mylar protective film discs stack
  const mylar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.022, 14),
    mats.waterJug
  );
  mylar.position.set(0.28, 0.033, -0.09);
  g.add(mylar);
  // Pre-cut round printed artwork cards
  addBox(g, 0.1, 0.016, 0.1, 0.18, 0.03, 0.04, mats.fabricWhite);
  addBox(g, 0.07, 0.004, 0.07, 0.18, 0.04, 0.04, mats.brandBlue);
  // Finished Inside Ecobag pin buttons in tray corner
  [
    [0.27, 0.03],
    [0.31, 0.08],
    [0.24, 0.11],
  ].forEach(([bx, bz], idx) => {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.01, 14),
      idx === 1 ? mats.safetyRed : mats.brandBlue
    );
    btn.position.set(bx, 0.027, bz);
    g.add(btn);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Wall-mounted ABC Fire Extinguisher ("Extintor de Incêndio")
 */
export function createFireExtinguisher(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Wall bracket backplate + clamp strap
  addBox(g, 0.08, 0.42, 0.02, 0, 0.34, -0.09, mats.steelDark);
  const strap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.084, 0.084, 0.03, 16),
    mats.steelDark
  );
  strap.position.set(0, 0.34, 0);
  g.add(strap);

  // Red steel cylinder body + dome
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.4, 18),
    mats.safetyRed
  );
  body.position.set(0, 0.28, 0);
  g.add(body);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.safetyRed
  );
  dome.position.set(0, 0.48, 0);
  g.add(dome);

  // Brass valve neck + squeeze lever + pressure gauge
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 0.06, 12),
    mats.steelBrushed
  );
  neck.position.set(0, 0.56, 0);
  g.add(neck);
  addBox(g, 0.025, 0.025, 0.09, 0, 0.6, -0.02, mats.steelDark);
  const gauge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.016, 12),
    mats.plasticWhite
  );
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0.024, 0.56, 0.02);
  g.add(gauge);

  // Black discharge hose + cone horn along right side
  addBox(g, 0.02, 0.3, 0.02, 0.085, 0.4, 0.02, mats.rubber);
  const horn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.032, 0.08, 12),
    mats.plasticDark
  );
  horn.position.set(0.085, 0.22, 0.02);
  g.add(horn);

  enableShadows(g, true, true);
  return g;
}

/**
 * Framed Industrial Safety or Sector Sign Plaque
 */
export function createSafetySignPlate(
  mats: MaterialRegistry,
  kind: SafetySignKind,
  title: string,
  subtitle?: string,
  icon?: Parameters<MaterialRegistry['makeSafetySignTexture']>[3],
  width = 0.36,
  height = 0.155
): THREE.Group {
  const g = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.012, height + 0.012, 0.008),
    mats.aluminum
  );
  g.add(backing);

  const tex = mats.makeSafetySignTexture(kind, title, subtitle, icon);
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.36,
    metalness: 0.06,
  });
  mats.materials.push(faceMat);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.0055;
  g.add(face);
  enableShadows(g, false, true);
  return g;
}

/**
 * 05 - EMBALAGEM: Wide packaging workbench, 3-bay support shelf & waste station
 */
export function createPackagingBench(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const w = 2.75;
  const d = 1.32;
  const h = 0.86;

  [
    [-w / 2 + 0.1, -d / 2 + 0.1],
    [w / 2 - 0.1, -d / 2 + 0.1],
    [-w / 2 + 0.1, d / 2 - 0.1],
    [w / 2 - 0.1, d / 2 - 0.1],
  ].forEach(([lx, lz]) => addBox(g, 0.07, h - 0.05, 0.07, lx, (h - 0.05) / 2, lz, mats.steelDark));

  addBox(g, w - 0.16, 0.04, d - 0.16, 0, 0.22, 0, mats.steelBrushed);
  addBox(g, w, 0.05, d, 0, h - 0.025, 0, mats.woodLight);

  // Cardboard boxes neatly aligned on left side
  addBox(g, 0.52, 0.34, 0.42, -0.78, h + 0.17, -0.14, mats.cardboard);
  addBox(g, 0.46, 0.28, 0.36, -0.22, h + 0.14, 0.18, mats.cardboard);

  // Stacks of finished ecobags neatly aligned
  for (let i = 0; i < 4; i++) {
    const bag = createEcobag(mats, mats.fabricCotton, true);
    bag.position.set(0.36, h + i * 0.032, -0.1);
    g.add(bag);
  }
  for (let i = 0; i < 3; i++) {
    const bag = createEcobag(mats, mats.fabricBlue, true);
    bag.position.set(0.76, h + i * 0.032, 0.14);
    g.add(bag);
  }

  // Kraft paper / bubble wrap dispenser roll on frame
  addBox(g, 0.04, 0.42, 0.04, 1.12, h + 0.21, -0.4, mats.steelDark);
  addBox(g, 0.04, 0.42, 0.04, 1.12, h + 0.21, 0.22, mats.steelDark);
  const paperRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.105, 0.6, 16),
    mats.cardboard
  );
  paperRoll.rotation.x = Math.PI / 2;
  paperRoll.position.set(1.12, h + 0.31, -0.09);
  g.add(paperRoll);

  enableShadows(g, true, true);
  return g;
}

export function createWasteStation(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const binColors = [0xc94a4a, 0x789bae, 0x4b5563];
  binColors.forEach((hex, idx) => {
    const binMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45 });
    mats.materials.push(binMat);
    const zPos = -0.48 + idx * 0.48;
    addBox(g, 0.4, 0.68, 0.4, 0, 0.34, zPos, binMat);
    addBox(g, 0.43, 0.05, 0.43, 0, 0.7, zPos, mats.plasticDark);
  });
  enableShadows(g, true, true);
  return g;
}

/**
 * 06 - ESCRITÓRIO: Desk, computer, swivel chair & 3-section document cabinet
 */
export function createOfficeDesk(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const w = 2.45;
  const d = 0.82;
  const h = 0.76;

  // Modesty panel + side pedestals
  addBox(g, w - 0.16, 0.46, 0.03, 0, 0.48, -d / 2 + 0.08, mats.woodLight);
  addBox(g, 0.45, h - 0.04, d - 0.06, -w / 2 + 0.24, (h - 0.04) / 2, 0, mats.plasticWhite);
  addBox(g, 0.05, h - 0.04, d - 0.1, w / 2 - 0.08, (h - 0.04) / 2, 0, mats.steelDark);
  addBox(g, w, 0.045, d, 0, h - 0.022, 0, mats.woodLight);

  const pc = createComputerSet(mats);
  pc.position.set(0.05, h, 0);
  g.add(pc);

  // Document tray & folders on right side
  addBox(g, 0.28, 0.06, 0.34, 0.92, h + 0.03, 0.06, mats.plasticWhite);
  addBox(g, 0.24, 0.02, 0.3, 0.92, h + 0.07, 0.06, mats.brandBlue);

  enableShadows(g, true, true);
  return g;
}

export function createFileCabinet(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const w = 0.56;
  const d = 1.95;
  const h = 1.85;

  addBox(g, w, h, d, 0, h / 2, 0, mats.woodLight);
  // 3 Vertical cabinet doors/compartments matching floor plan
  [-0.64, 0, 0.64].forEach((cz) => {
    addBox(g, 0.02, h - 0.12, 0.58, -w / 2 - 0.01, h / 2, cz, mats.plasticWhite);
    addBox(g, 0.02, 0.16, 0.025, -w / 2 - 0.03, h / 2, cz + 0.2, mats.chrome);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * 07 - BANHEIRO: Toilets & Sink Vanity
 */
export function createToilet(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Pedestal base + bowl
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.14, 0.38, 18),
    mats.ceramic
  );
  bowl.position.set(0, 0.19, 0.1);
  g.add(bowl);

  const seat = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.032, 10, 20),
    mats.plasticWhite
  );
  seat.rotation.x = Math.PI / 2;
  seat.position.set(0, 0.39, 0.1);
  g.add(seat);

  // Cistern tank at rear (-Z)
  addBox(g, 0.38, 0.38, 0.18, 0, 0.56, -0.16, mats.ceramic);
  const flushBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.015, 12),
    mats.chrome
  );
  flushBtn.position.set(0, 0.76, -0.16);
  g.add(flushBtn);

  enableShadows(g, true, true);
  return g;
}

export function createBathroomSink(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Compact wall-mounted porcelain vanity sink (pia) facing +Z
  addBox(g, 0.62, 0.08, 0.44, 0, 0.8, 0, mats.ceramic);
  addBox(g, 0.16, 0.34, 0.16, 0, 0.61, -0.1, mats.ceramic);
  // Basin bowl & chrome faucet
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.11, 18),
    mats.plasticWhite
  );
  basin.position.set(0, 0.83, 0.02);
  g.add(basin);
  addBox(g, 0.035, 0.12, 0.035, 0, 0.9, -0.16, mats.chrome);
  addBox(g, 0.028, 0.028, 0.11, 0, 0.95, -0.11, mats.chrome);
  // Wall mirror above sink
  addBox(g, 0.56, 0.64, 0.022, 0, 1.44, -0.21, mats.chrome);
  const mirror = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.58),
    mats.steelBrushed
  );
  mirror.position.set(0, 1.44, -0.197);
  g.add(mirror);

  enableShadows(g, true, true);
  return g;
}

export function createBathroomTrashBin(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Cylindrical brushed stainless pedal bin (lixeira)
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.12, 0.42, 16),
    mats.steelBrushed
  );
  body.position.y = 0.21;
  g.add(body);
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.03, 16),
    mats.plasticDark
  );
  lid.position.y = 0.435;
  g.add(lid);
  addBox(g, 0.07, 0.02, 0.05, 0, 0.02, 0.13, mats.plasticDark);
  enableShadows(g, true, true);
  return g;
}

export function createSoapDispenser(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Wall-mounted liquid soap dispenser (sabonete líquido)
  addBox(g, 0.11, 0.22, 0.09, 0, 0.11, 0, mats.plasticWhite);
  addBox(g, 0.045, 0.11, 0.015, 0, 0.12, 0.045, mats.brandBlue);
  addBox(g, 0.025, 0.03, 0.035, 0, 0.01, 0.03, mats.chrome);
  enableShadows(g, true, true);
  return g;
}

export function createPaperTowelDispenser(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Wall-mounted paper towel dispenser (suporte de papel-toalha)
  addBox(g, 0.26, 0.34, 0.12, 0, 0.17, 0, mats.plasticWhite);
  addBox(g, 0.22, 0.05, 0.018, 0, 0.28, 0.058, mats.brandBlue);
  // Protruding paper towel sheet at bottom
  addBox(g, 0.18, 0.08, 0.012, 0, -0.02, 0.02, mats.fabricWhite);
  enableShadows(g, true, true);
  return g;
}

export function createIndustrialGateLeaf(
  mats: MaterialRegistry,
  width: number,
  height: number,
  dir: 1 | -1
): THREE.Group {
  const g = new THREE.Group();
  const thickness = 0.08;
  const cx = dir * (width / 2);

  // Heavy structural perimeter steel frame
  addBox(g, width, 0.075, thickness, cx, 0.0375, 0, mats.steelDark);
  addBox(g, width, 0.075, thickness, cx, height - 0.0375, 0, mats.steelDark);
  addBox(g, 0.075, height, thickness, dir * 0.0375, height / 2, 0, mats.steelDark);
  addBox(g, 0.075, height, thickness, dir * (width - 0.0375), height / 2, 0, mats.steelDark);
  // Mid horizontal lock rail
  addBox(g, width, 0.065, thickness, cx, height * 0.48, 0, mats.steelDark);

  // Corrugated / ribbed steel gate cladding panels
  const panelMat = mats.industrialGateMetal;
  addBox(g, width - 0.12, height - 0.14, 0.035, cx, height / 2, 0, panelMat);

  // Horizontal steel reinforcement ribs
  const ribCount = Math.max(4, Math.floor(height / 0.22));
  for (let i = 1; i < ribCount; i++) {
    const ry = (i / ribCount) * (height - 0.16) + 0.08;
    // Leave upper narrow vision window band clear around 72% height
    if (ry > height * 0.66 && ry < height * 0.82) continue;
    addBox(g, width - 0.14, 0.035, 0.058, cx, ry, 0, mats.steelBrushed);
  }

  // Narrow reinforced industrial vision slit at eye level
  addBox(g, width * 0.56, 0.24, 0.055, cx, height * 0.74, 0, mats.steelDark);
  addBox(g, width * 0.5, 0.18, 0.025, cx, height * 0.74, 0, mats.glass);

  // Heavy industrial hinges + steel grab bar
  [0.35, height - 0.35].forEach((hy) => {
    const hinge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10),
      mats.chrome
    );
    hinge.position.set(dir * 0.015, hy, 0);
    g.add(hinge);
  });
  const handleX = dir * (width - 0.22);
  addBox(g, 0.035, 0.28, 0.04, handleX, 1.05, 0.055, mats.chrome);
  addBox(g, 0.035, 0.28, 0.04, handleX, 1.05, -0.055, mats.chrome);

  enableShadows(g, true, true);
  return g;
}

/**
 * 08 - COZINHA (STRICTLY ONLY: 1 Pia, 1 Bebedouro de água, 1 Dispenser para copos descartáveis)
 */
export function createKitchenSink(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const w = 1.25;
  const d = 0.62;
  const h = 0.88;

  // Minimal open-frame sink stand (NO storage cabinets!)
  [
    [-w / 2 + 0.05, -d / 2 + 0.05],
    [w / 2 - 0.05, -d / 2 + 0.05],
    [-w / 2 + 0.05, d / 2 - 0.05],
    [w / 2 - 0.05, d / 2 - 0.05],
  ].forEach(([lx, lz]) => addBox(g, 0.045, h - 0.04, 0.045, lx, (h - 0.04) / 2, lz, mats.steelBrushed));

  // Stainless steel sink countertop + recessed basin + chrome gooseneck faucet
  addBox(g, w, 0.05, d, 0, h - 0.025, 0, mats.steelBrushed);
  addBox(g, 0.56, 0.14, 0.42, -0.18, h - 0.09, 0.02, mats.steelBrushed);
  addBox(g, 0.5, 0.01, 0.36, -0.18, h - 0.01, 0.02, mats.steelDark);
  // Drain pipe
  const drain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.65, 10),
    mats.chrome
  );
  drain.position.set(-0.18, 0.42, -0.06);
  g.add(drain);
  // Faucet
  const fStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.022, 0.24, 12),
    mats.chrome
  );
  fStem.position.set(-0.18, h + 0.12, -0.2);
  g.add(fStem);
  addBox(g, 0.03, 0.03, 0.16, -0.18, h + 0.23, -0.12, mats.chrome);

  enableShadows(g, true, true);
  return g;
}

export function createWaterCooler(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Upright white tower body
  addBox(g, 0.36, 0.96, 0.36, 0, 0.48, 0, mats.plasticWhite);
  // Recessed dispense alcove + taps + drip tray
  addBox(g, 0.28, 0.26, 0.06, 0, 0.72, 0.16, mats.plasticDark);
  addBox(g, 0.28, 0.02, 0.08, 0, 0.59, 0.17, mats.steelBrushed);
  // Cold (blue) & Hot/Ambient (white) taps
  addBox(g, 0.035, 0.04, 0.04, -0.06, 0.82, 0.18, mats.brandBlue);
  addBox(g, 0.035, 0.04, 0.04, 0.06, 0.82, 0.18, mats.plasticWhite);

  // 20L translucent blue water jug on top
  const jugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.38, 18),
    mats.waterJug
  );
  jugBody.position.y = 1.18;
  g.add(jugBody);
  const jugNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.06, 0.07, 18),
    mats.waterJug
  );
  jugNeck.position.y = 0.97;
  g.add(jugNeck);

  enableShadows(g, true, true);
  return g;
}

export function createCupDispenser(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  // Wall mounting bracket
  addBox(g, 0.14, 0.58, 0.02, 0, 0.29, -0.06, mats.steelBrushed);
  // Translucent dispenser tube
  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.48, 16),
    mats.waterJug
  );
  tube.position.set(0, 0.32, 0);
  g.add(tube);
  // Stack of white disposable cups visible inside
  const cups = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.036, 0.4, 14),
    mats.plasticWhite
  );
  cups.position.set(0, 0.28, 0);
  g.add(cups);
  // Top cap & bottom pull collar
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.03, 16),
    mats.brandBlue
  );
  cap.position.set(0, 0.56, 0);
  g.add(cap);
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.058, 0.05, 16),
    mats.brandBlueDark
  );
  collar.position.set(0, 0.07, 0);
  g.add(collar);

  enableShadows(g, true, true);
  return g;
}

/**
 * Exterior landscaping & lighting props (multi-part composite groups)
 */
export function createPlanterWithTree(mats: MaterialRegistry, heightScale = 1): THREE.Group {
  const g = new THREE.Group();
  // Architectural concrete planter box
  addBox(g, 1.3, 0.48, 1.3, 0, 0.24, 0, mats.sidewalkConcrete);
  addBox(g, 1.14, 0.08, 1.14, 0, 0.46, 0, mats.soil);

  // Multi-branch trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 1.45 * heightScale, 10),
    mats.woodPallet
  );
  trunk.position.y = 0.46 + 0.72 * heightScale;
  g.add(trunk);

  // Layered foliage canopy (4 overlapping clusters)
  const canopyOffsets: [number, number, number, number][] = [
    [0, 1.95 * heightScale, 0, 0.72],
    [0.34, 1.72 * heightScale, 0.22, 0.52],
    [-0.32, 1.78 * heightScale, -0.18, 0.54],
    [0.08, 2.28 * heightScale, -0.16, 0.48],
  ];
  canopyOffsets.forEach(([cx, cy, cz, r]) => {
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mats.grass);
    leaf.position.set(cx, cy, cz);
    g.add(leaf);
  });

  enableShadows(g, true, true);
  return g;
}

export function createPlanterShrub(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 2.2, 0.42, 0.7, 0, 0.21, 0, mats.sidewalkConcrete);
  addBox(g, 2.04, 0.06, 0.54, 0, 0.4, 0, mats.soil);
  [-0.68, 0, 0.68].forEach((sx, i) => {
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28 + (i % 2) * 0.04, 1),
      mats.grass
    );
    bush.position.set(sx, 0.56, 0);
    g.add(bush);
  });
  enableShadows(g, true, true);
  return g;
}

export function createExteriorPoleLight(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 0.24, 0.18, 0.24, 0, 0.09, 0, mats.steelDark);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.065, 4.2, 12),
    mats.steelDark
  );
  pole.position.y = 2.28;
  g.add(pole);
  // Sleek horizontal LED arm & luminaire
  addBox(g, 0.75, 0.06, 0.18, 0.34, 4.35, 0, mats.brandBlueDark);
  addBox(g, 0.45, 0.02, 0.14, 0.48, 4.31, 0, mats.emissiveWarmLight);
  enableShadows(g, true, false);
  return g;
}

export function createBollard(mats: MaterialRegistry): THREE.Group {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.07, 0.82, 14),
    mats.brandBlueDark
  );
  post.position.y = 0.41;
  g.add(post);
  const ring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.08, 14),
    mats.emissiveWarmLight
  );
  ring.position.y = 0.72;
  g.add(ring);
  enableShadows(g, true, true);
  return g;
}

export interface DeliveryTruckHandles {
  group: THREE.Group;
  rearDoorL: THREE.Group;
  rearDoorR: THREE.Group;
  wheels: THREE.Mesh[];
  cargoItems: THREE.Object3D[];
}

/**
 * Supplier delivery truck ("Caminhão de Fornecedor")
 * Faces -Z (cab at -Z, rear cargo doors at +Z). Bottom-center at y = 0.
 */
export function createDeliveryTruck(mats: MaterialRegistry): DeliveryTruckHandles {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const cargoItems: THREE.Object3D[] = [];

  // Wheels (6 tires: front pair + dual rear axle)
  const wheelCoords: [number, number][] = [
    [-0.86, -1.48],
    [0.86, -1.48],
    [-0.86, 1.38],
    [0.86, 1.38],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.24, 18),
      mats.rubber
    );
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.36, wz);
    group.add(tire);
    wheels.push(tire);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.25, 14),
      mats.steelBrushed
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(tire.position);
    group.add(hub);
  });

  // Steel chassis rails + front/rear bumpers
  addBox(group, 1.56, 0.16, 4.35, 0, 0.48, -0.05, mats.steelDark);
  addBox(group, 1.98, 0.16, 0.16, 0, 0.44, -2.26, mats.steelDark);
  addBox(group, 1.98, 0.14, 0.14, 0, 0.44, 2.38, mats.steelDark);

  // Cab body (clean modern industrial white + brand blue trim)
  addBox(group, 1.92, 1.38, 1.48, 0, 1.24, -1.45, mats.plasticWhite);
  addBox(group, 1.94, 0.24, 1.5, 0, 0.68, -1.45, mats.brandBlueDark);
  // Windshield + side cab windows
  addBox(group, 1.72, 0.56, 0.04, 0, 1.48, -2.18, mats.glass);
  addBox(group, 1.94, 0.48, 0.62, 0, 1.48, -1.55, mats.glass);
  // Front grille & headlights
  addBox(group, 1.18, 0.34, 0.04, 0, 0.88, -2.2, mats.steelDark);
  addBox(group, 0.24, 0.14, 0.04, -0.74, 0.72, -2.2, mats.emissiveWarmLight);
  addBox(group, 0.24, 0.14, 0.04, 0.74, 0.72, -2.2, mats.emissiveWarmLight);
  // Side mirrors
  addBox(group, 0.08, 0.26, 0.12, -1.03, 1.46, -1.88, mats.plasticDark);
  addBox(group, 0.08, 0.26, 0.12, 1.03, 1.46, -1.88, mats.plasticDark);
  // Aerodynamic roof wind deflector
  addBox(group, 1.76, 0.36, 0.92, 0, 2.1, -1.16, mats.brandBlue);

  // Cargo box shell (open at rear +Z for hinged doors)
  // Floor bed
  addBox(group, 2.02, 0.1, 3.0, 0, 0.62, 0.9, mats.woodPallet);
  // Roof panel
  addBox(group, 2.04, 0.08, 3.02, 0, 2.52, 0.9, mats.plasticWhite);
  // Front wall (-Z of box)
  addBox(group, 2.02, 1.84, 0.08, 0, 1.58, -0.56, mats.plasticWhite);
  // Left & Right side walls + brand blue accent band
  addBox(group, 0.08, 1.84, 3.0, -0.98, 1.58, 0.9, mats.plasticWhite);
  addBox(group, 0.08, 1.84, 3.0, 0.98, 1.58, 0.9, mats.plasticWhite);
  addBox(group, 2.06, 0.22, 2.84, 0, 1.58, 0.9, mats.brandBlue);

  // Hinged rear cargo doors at z = +2.38
  const rearDoorL = new THREE.Group();
  rearDoorL.position.set(-0.96, 1.58, 2.38);
  addBox(rearDoorL, 0.94, 1.8, 0.06, 0.47, 0, 0, mats.plasticWhite);
  addBox(rearDoorL, 0.04, 1.5, 0.08, 0.86, 0, 0.02, mats.chrome);
  group.add(rearDoorL);

  const rearDoorR = new THREE.Group();
  rearDoorR.position.set(0.96, 1.58, 2.38);
  addBox(rearDoorR, 0.94, 1.8, 0.06, -0.47, 0, 0, mats.plasticWhite);
  addBox(rearDoorR, 0.04, 1.5, 0.08, -0.86, 0, 0.02, mats.chrome);
  group.add(rearDoorR);

  // Stacked supplier boxes & cotton rolls inside cargo bed
  const cargoOffsets: [number, number, number, number, number, number][] = [
    [-0.45, 0.92, 0.55, 0.62, 0.5, 0.62],
    [0.35, 0.92, 0.55, 0.62, 0.5, 0.62],
    [-0.45, 0.92, 1.55, 0.62, 0.5, 0.62],
    [0.35, 0.92, 1.55, 0.62, 0.5, 0.62],
    [-0.42, 1.4, 1.5, 0.54, 0.44, 0.54],
    [0.36, 1.4, 1.5, 0.54, 0.44, 0.54],
  ];
  cargoOffsets.forEach(([cx, cy, cz, bw, bh, bd], idx) => {
    const item = addBox(
      group,
      bw,
      bh,
      bd,
      cx,
      cy,
      cz,
      idx % 2 === 0 ? mats.cardboard : mats.fabricCotton
    );
    cargoItems.push(item);
  });

  enableShadows(group, true, true);
  return {
    group,
    rearDoorL,
    rearDoorR,
    wheels,
    cargoItems,
  };
}

