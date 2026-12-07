import * as THREE from 'three';
import {
  FACTORY_DIMENSIONS,
  SECTORS,
  SectorId,
  WallMode,
} from '../data/factorySpec';
import {
  createAlmoxarifadoRack,
  createBathroomSink,
  createBathroomTrashBin,
  createBollard,
  createButtonPressMachine,
  createComputerSet,
  createCosturaSupportBench,
  createDeliveryTruck,
  createExteriorPoleLight,
  createFileCabinet,
  createFireExtinguisher,
  createHeatPress,
  createIndustrialGateLeaf,
  createKitchenSink,
  createMaterialCart,
  createOfficeDesk,
  createPackagingBench,
  createPaperTowelDispenser,
  createPickingBench,
  createPlanterShrub,
  createPlanterWithTree,
  createQuarantineZone,
  createSafetySignPlate,
  createSewingMachineStation,
  createSoapDispenser,
  createToilet,
  createTransferPrinter,
  createWasteStation,
  createWaterCooler,
  createWorkChair,
} from './equipment';
import { CharacterRig, createFactoryCharacter } from './characters';
import { MaterialRegistry, SafetySignKind } from './materials';
import {
  createFactorySimulation,
  FactorySimulation,
  StallDoorController,
  WorkerId,
} from './simulation';

export interface BuiltFactory {
  root: THREE.Group;
  roofGroup: THREE.Group;
  lowerWallGroup: THREE.Group;
  upperWallGroup: THREE.Group;
  floorCurbsGroup: THREE.Group;
  labelsGroup: THREE.Group;
  clickableHitboxes: THREE.Mesh[];
  sectorHighlights: Map<SectorId, THREE.Mesh>;
  simulation: FactorySimulation;
  setRoofVisible: (visible: boolean) => void;
  setWallMode: (mode: WallMode) => void;
  setLabelsVisible: (visible: boolean) => void;
  highlightSector: (sectorId: SectorId | null) => void;
}

export function buildFactoryScene(mats: MaterialRegistry): BuiltFactory {
  const root = new THREE.Group();
  const roofGroup = new THREE.Group();
  const lowerWallGroup = new THREE.Group();
  const upperWallGroup = new THREE.Group();
  const frontCutawayUpperGroup = new THREE.Group();
  const floorCurbsGroup = new THREE.Group();
  const labelsGroup = new THREE.Group();
  const furnitureGroup = new THREE.Group();
  const exteriorGroup = new THREE.Group();

  root.add(
    exteriorGroup,
    lowerWallGroup,
    upperWallGroup,
    frontCutawayUpperGroup,
    floorCurbsGroup,
    furnitureGroup,
    labelsGroup,
    roofGroup
  );

  const clickableHitboxes: THREE.Mesh[] = [];
  const sectorHighlights = new Map<SectorId, THREE.Mesh>();

  const W = FACTORY_DIMENSIONS.width; // 20
  const D = FACTORY_DIMENSIONS.depth; // 16
  const H = FACTORY_DIMENSIONS.wallHeight; // 3.8
  const CUT_H = FACTORY_DIMENSIONS.cutawayHeight; // 1.18
  const EXT_T = FACTORY_DIMENSIONS.exteriorWallThickness; // 0.22
  const INT_T = FACTORY_DIMENSIONS.interiorWallThickness; // 0.16

  // =========================================================================
  // 1. GROUNDS, PAVED PLAZA, SIDEWALKS & EXTERIOR LANDSCAPING
  // =========================================================================
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), mats.grass);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.06;
  lawn.receiveShadow = true;
  exteriorGroup.add(lawn);

  // Asphalt parking & access road on East & South sides
  const eastRoad = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 24), mats.asphalt);
  eastRoad.position.set(14.1, -0.03, 1.0);
  eastRoad.receiveShadow = true;
  exteriorGroup.add(eastRoad);

  const southRoad = new THREE.Mesh(new THREE.BoxGeometry(28, 0.04, 7.6), mats.asphalt);
  southRoad.position.set(3.8, -0.03, 10.9);
  southRoad.receiveShadow = true;
  exteriorGroup.add(southRoad);

  // Parking bay white stripe markings on South-East apron
  const stripeMat = mats.wallExteriorWhite;
  for (let i = 0; i < 4; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 3.2), stripeMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(-3.4 + i * 2.2, 0.002, 10.6);
    exteriorGroup.add(line);
  }

  // Concrete sidewalk (Calçada) wrapping the factory perimeter
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(W + 2.8, 0.12, D + 2.8),
    mats.sidewalkConcrete
  );
  sidewalk.position.set(0.15, 0.0, 0.15);
  sidewalk.receiveShadow = true;
  exteriorGroup.add(sidewalk);

  // Entrance plaza extension at East Main Gate (Z = +2.1)
  const entryPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.12, 3.6),
    mats.sidewalkConcrete
  );
  entryPlaza.position.set(9.1, 0.004, 2.1);
  entryPlaza.receiveShadow = true;
  exteriorGroup.add(entryPlaza);

  // Heavy-duty threshold plate at industrial gate
  const entryMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.025, 2.1),
    mats.steelDark
  );
  entryMat.position.set(7.85, 0.072, 2.1);
  entryMat.receiveShadow = true;
  exteriorGroup.add(entryMat);

  // Trees & planters around the building
  const treePositions: [number, number, number][] = [
    [8.45, -4.2, 0.94],
    [8.45, 5.0, 0.92],
    [-8.25, 5.2, 0.98],
    [-8.25, -5.2, 0.9],
    [3.2, -6.85, 0.94],
    [-4.0, -6.85, 0.94],
  ];
  treePositions.forEach(([tx, tz, sc]) => {
    const tree = createPlanterWithTree(mats, sc);
    tree.position.set(tx, 0.06, tz);
    exteriorGroup.add(tree);
  });

  // Low planters along South facade
  [-4.8, -1.2, 2.2, 5.6].forEach((sx) => {
    const shrub = createPlanterShrub(mats);
    shrub.position.set(sx, 0.06, 6.75);
    exteriorGroup.add(shrub);
  });

  // Bollards flanking the Main Industrial Gate
  [0.7, 3.5].forEach((bz) => {
    const b = createBollard(mats);
    b.position.set(8.95, 0.06, bz);
    exteriorGroup.add(b);
  });

  // Exterior pole lights (Iluminação externa)
  const poleLocations: [number, number, number][] = [
    [9.25, -2.5, Math.PI],
    [9.25, 5.8, Math.PI],
    [-4.2, 7.1, -Math.PI / 2],
    [2.8, 7.1, -Math.PI / 2],
  ];
  poleLocations.forEach(([px, pz, rot]) => {
    const pole = createExteriorPoleLight(mats);
    pole.position.set(px, 0.06, pz);
    pole.rotation.y = rot;
    exteriorGroup.add(pole);
  });

  // =========================================================================
  // 2. FACTORY SLAB, SECTOR FLOOR ZONES & INTERACTIVE HITBOXES
  // =========================================================================
  const mainFloor = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.14, D),
    mats.floorConcrete
  );
  mainFloor.position.set(0, 0.01, 0);
  mainFloor.receiveShadow = true;
  exteriorGroup.add(mainFloor);

  SECTORS.forEach((sec) => {
    if (sec.id === 'fachada') return;

    // Subtle colored zone mat matching floor plan tint (ceramic tile texture inside bathrooms)
    const isBathroom = sec.id === '07-banheiro';
    const zoneMat = isBathroom
      ? mats.bathroomTile
      : new THREE.MeshStandardMaterial({
          color: sec.floorColor,
          roughness: 0.65,
          metalness: 0.04,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
    if (!isBathroom) {
      mats.materials.push(zoneMat);
    }

    const zone = new THREE.Mesh(
      new THREE.PlaneGeometry(sec.bounds.width, sec.bounds.depth),
      zoneMat
    );
    zone.rotation.x = -Math.PI / 2;
    zone.position.set(sec.bounds.x, 0.084, sec.bounds.z);
    zone.receiveShadow = true;
    exteriorGroup.add(zone);

    // Selection highlight border frame
    const hlMat = new THREE.MeshBasicMaterial({
      color: 0x789bae,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    mats.materials.push(hlMat);
    const hl = new THREE.Mesh(
      new THREE.PlaneGeometry(sec.bounds.width - 0.1, sec.bounds.depth - 0.1),
      hlMat
    );
    hl.rotation.x = -Math.PI / 2;
    hl.position.set(sec.bounds.x, 0.088, sec.bounds.z);
    exteriorGroup.add(hl);
    sectorHighlights.set(sec.id, hl);

    // Invisible hitbox on Layer 1 for crisp raycast clicking
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(sec.bounds.width, 0.4, sec.bounds.depth),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.set(sec.bounds.x, 0.25, sec.bounds.z);
    hitbox.layers.set(1);
    hitbox.userData.sectorId = sec.id;
    exteriorGroup.add(hitbox);
    clickableHitboxes.push(hitbox);

    // Floor label plaque matching floor plan labels (01..08)
    const labelTex = mats.makeSignTexture(sec.shortLabel.toUpperCase(), undefined, {
      width: 384,
      height: 88,
      fontSize: 34,
      bg: '#FFFFFF',
      fg: '#334155',
      accent: '#789BAE',
    });
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    mats.materials.push(labelMat);
    const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.38), labelMat);
    labelMesh.rotation.x = -Math.PI / 2;
    labelMesh.position.set(
      sec.bounds.x - sec.bounds.width / 2 + 1.05,
      0.092,
      sec.bounds.z - sec.bounds.depth / 2 + 0.38
    );
    labelsGroup.add(labelMesh);
  });

  // Additional circulation & zone floor labels from the plan
  const addFloorLabel = (
    text: string,
    x: number,
    z: number,
    w: number,
    h: number,
    rotY = 0
  ) => {
    const tex = mats.makeSignTexture(text, undefined, {
      width: 512,
      height: 96,
      fontSize: 34,
      bg: '#F4F6F8',
      fg: '#475569',
      accent: '#94A3B8',
      border: false,
    });
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    mats.materials.push(mat);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    plane.rotation.x = -Math.PI / 2;
    plane.rotation.z = rotY;
    plane.position.set(x, 0.09, z);
    labelsGroup.add(plane);
  };

  addFloorLabel('CIRCULAÇÃO LIVRE', -0.15, -1.28, 1.9, 0.34);
  addFloorLabel('ACESSO AOS AMBIENTES', 1.22, -3.05, 1.85, 0.32, -Math.PI / 2);
  addFloorLabel('RESÍDUOS', 6.42, -0.1, 0.95, 0.25, Math.PI / 2);
  addFloorLabel('PORTÃO PRINCIPAL', 6.62, 2.1, 1.25, 0.28, Math.PI / 2);

  // =========================================================================
  // 3. ARCHITECTURAL WALL HELPER (SUPPORTS FULL / CUTAWAY / HIDDEN MODES)
  // =========================================================================
  const FLOOR_Y = 0.08;

  const isSouthFacadeWall = (z1: number, z2: number, isExterior: boolean) =>
    isExterior && Math.abs(z1 - 5.9) < 0.01 && Math.abs(z2 - 5.9) < 0.01;

  const addWallBox = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    thickness: number,
    isExterior: boolean,
    bottomY: number = 0,
    topY: number = H,
    customMat?: THREE.Material
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const angle = Math.atan2(dz, dx);

    const mat =
      customMat ?? (isExterior ? mats.wallExteriorWhite : mats.wallInteriorWhite);
    const targetUpper = isSouthFacadeWall(z1, z2, isExterior)
      ? frontCutawayUpperGroup
      : upperWallGroup;

    // Lower segment (0 .. min(topY, CUT_H))
    const lowerTop = Math.min(topY, CUT_H);
    if (lowerTop > bottomY) {
      const lh = lowerTop - bottomY;
      const lowerMesh = new THREE.Mesh(
        new THREE.BoxGeometry(len, lh, thickness),
        customMat ?? (isExterior && bottomY < 0.05 ? mats.brandBlue : mat)
      );
      lowerMesh.position.set(cx, FLOOR_Y + bottomY + lh / 2, cz);
      lowerMesh.rotation.y = -angle;
      lowerMesh.castShadow = true;
      lowerMesh.receiveShadow = true;
      lowerWallGroup.add(lowerMesh);

      // Cutaway top architectural cap line
      if (bottomY < CUT_H && topY >= CUT_H && !customMat) {
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(len + 0.01, 0.025, thickness + 0.01),
          mats.wallCutCap
        );
        cap.position.set(cx, FLOOR_Y + CUT_H + 0.012, cz);
        cap.rotation.y = -angle;
        lowerWallGroup.add(cap);
      }
    }

    // Upper segment (max(bottomY, CUT_H) .. topY)
    const upperBot = Math.max(bottomY, CUT_H);
    if (topY > upperBot) {
      const uh = topY - upperBot;
      const upperMesh = new THREE.Mesh(
        new THREE.BoxGeometry(len, uh, thickness),
        mat
      );
      upperMesh.position.set(cx, FLOOR_Y + upperBot + uh / 2, cz);
      upperMesh.rotation.y = -angle;
      upperMesh.castShadow = true;
      upperMesh.receiveShadow = true;
      targetUpper.add(upperMesh);

      // Exterior #789BAE top parapet cornice band
      if (isExterior && topY > H - 0.3) {
        const fascia = new THREE.Mesh(
          new THREE.BoxGeometry(len + 0.04, 0.34, thickness + 0.06),
          mats.brandBlue
        );
        fascia.position.set(cx, FLOOR_Y + H - 0.12, cz);
        fascia.rotation.y = -angle;
        fascia.castShadow = true;
        targetUpper.add(fascia);
      }
    }

    // Low floor-plan curb when walls are hidden
    if (bottomY < 0.5 && !customMat) {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.14, thickness),
        isExterior ? mats.brandBlueDark : mats.wallCutCap
      );
      curb.position.set(cx, FLOOR_Y + 0.07, cz);
      curb.rotation.y = -angle;
      floorCurbsGroup.add(curb);
    }
  };

  const addWindowSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    thickness: number,
    sillY: number,
    headY: number,
    isExterior: boolean
  ) => {
    addWallBox(x1, z1, x2, z2, thickness, isExterior, 0, sillY);
    addWallBox(x1, z1, x2, z2, thickness, isExterior, headY, H);

    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const angle = Math.atan2(dz, dx);
    const wh = headY - sillY;

    const targetGroup =
      sillY < CUT_H
        ? lowerWallGroup
        : isSouthFacadeWall(z1, z2, isExterior)
          ? frontCutawayUpperGroup
          : upperWallGroup;
    const frameGroup = new THREE.Group();
    frameGroup.position.set(cx, FLOOR_Y + sillY + wh / 2, cz);
    frameGroup.rotation.y = -angle;

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(len - 0.06, wh - 0.06, 0.03),
      mats.glass
    );
    frameGroup.add(glass);

    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.05, thickness + 0.02),
      mats.aluminum
    );
    topBar.position.y = wh / 2 - 0.025;
    const botBar = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.05, thickness + 0.03),
      mats.aluminum
    );
    botBar.position.y = -wh / 2 + 0.025;
    const midBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, wh, thickness + 0.01),
      mats.aluminum
    );
    frameGroup.add(topBar, botBar, midBar);

    targetGroup.add(frameGroup);
  };

  /**
   * Accurate architectural door helper:
   * - hingeAt: 'start' -> hinged at (x1, z1); 'end' -> hinged at (x2, z2)
   * - swingRad: angle from closed line around +Y (+ is CCW from above, - is CW from above)
   */
  const addDoorSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    thickness: number,
    isExterior: boolean,
    hingeAt: 'start' | 'end',
    swingRad: number,
    doorSign?: {
      kind: SafetySignKind;
      title: string;
      subtitle?: string;
      icon: Parameters<MaterialRegistry['makeSafetySignTexture']>[3];
    }
  ) => {
    const doorH = 2.25;
    addWallBox(x1, z1, x2, z2, thickness, isExterior, doorH, H);

    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);

    const hx = hingeAt === 'start' ? x1 : x2;
    const hz = hingeAt === 'start' ? z1 : z2;
    const dirX = hingeAt === 'start' ? dx : -dx;
    const dirZ = hingeAt === 'start' ? dz : -dz;
    const closedRotY = -Math.atan2(dirZ, dirX);

    // Door jamb posts
    const jambGeo = new THREE.BoxGeometry(0.05, doorH, thickness + 0.02);
    const j1 = new THREE.Mesh(jambGeo, mats.steelDark);
    j1.position.set(x1, FLOOR_Y + doorH / 2, z1);
    j1.rotation.y = closedRotY;
    const j2 = new THREE.Mesh(jambGeo, mats.steelDark);
    j2.position.set(x2, FLOOR_Y + doorH / 2, z2);
    j2.rotation.y = closedRotY;
    upperWallGroup.add(j1, j2);

    // Lower leaf (visible in full and cutaway)
    const pivotLow = new THREE.Group();
    pivotLow.position.set(hx, FLOOR_Y, hz);
    pivotLow.rotation.y = closedRotY + swingRad;
    const leafLow = new THREE.Mesh(
      new THREE.BoxGeometry(len - 0.05, CUT_H - 0.02, 0.045),
      mats.woodLight
    );
    leafLow.position.set((len - 0.05) / 2, (CUT_H - 0.02) / 2, 0);
    leafLow.castShadow = true;
    pivotLow.add(leafLow);
    lowerWallGroup.add(pivotLow);

    // Upper leaf (visible in full mode)
    const pivotUp = new THREE.Group();
    pivotUp.position.set(hx, FLOOR_Y, hz);
    pivotUp.rotation.y = closedRotY + swingRad;
    const leafUp = new THREE.Mesh(
      new THREE.BoxGeometry(len - 0.05, doorH - CUT_H, 0.045),
      mats.woodLight
    );
    leafUp.position.set((len - 0.05) / 2, CUT_H + (doorH - CUT_H) / 2, 0);
    leafUp.castShadow = true;
    pivotUp.add(leafUp);
    // Door handle
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.03, 0.09),
      mats.chrome
    );
    handle.position.set(len - 0.14, 1.02, 0);
    pivotLow.add(handle);

    if (doorSign) {
      const leafCenterX = (len - 0.05) / 2;
      const frontPlate = createSafetySignPlate(
        mats,
        doorSign.kind,
        doorSign.title,
        doorSign.subtitle,
        doorSign.icon,
        0.28,
        0.12
      );
      frontPlate.position.set(leafCenterX, 0.8, 0.027);
      const backPlate = createSafetySignPlate(
        mats,
        doorSign.kind,
        doorSign.title,
        doorSign.subtitle,
        doorSign.icon,
        0.28,
        0.12
      );
      backPlate.position.set(leafCenterX, 0.8, -0.027);
      backPlate.rotation.y = Math.PI;
      pivotLow.add(frontPlate, backPlate);
    }

    upperWallGroup.add(pivotUp);
  };

  /**
   * Industrial Metallic Double-Leaf Gate ("Portão Industrial Metálico") on East Main Entrance
   */
  const addIndustrialGateSegment = (
    x: number,
    zStart: number,
    zEnd: number,
    thickness: number
  ) => {
    const gateH = 2.55;
    const totalW = Math.abs(zEnd - zStart);
    const leafW = totalW / 2 - 0.03;
    const cz = (zStart + zEnd) / 2;

    // Wall above gate header
    addWallBox(x, zStart, x, zEnd, thickness, true, gateH, H);

    // Heavy structural steel portal frame & upper guide beam
    const postGeo = new THREE.BoxGeometry(thickness + 0.08, gateH, 0.12);
    const pNorth = new THREE.Mesh(postGeo, mats.steelDark);
    pNorth.position.set(x, FLOOR_Y + gateH / 2, zStart);
    const pSouth = new THREE.Mesh(postGeo, mats.steelDark);
    pSouth.position.set(x, FLOOR_Y + gateH / 2, zEnd);
    const headerBeam = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.12, 0.16, totalW + 0.24),
      mats.steelDark
    );
    headerBeam.position.set(x, FLOOR_Y + gateH + 0.04, cz);
    upperWallGroup.add(pNorth, pSouth, headerBeam);

    // Lower portal bases so gate opening is framed even in cutaway mode
    const lowPostGeo = new THREE.BoxGeometry(thickness + 0.08, CUT_H, 0.12);
    const lp1 = new THREE.Mesh(lowPostGeo, mats.steelDark);
    lp1.position.set(x, FLOOR_Y + CUT_H / 2, zStart);
    const lp2 = new THREE.Mesh(lowPostGeo, mats.steelDark);
    lp2.position.set(x, FLOOR_Y + CUT_H / 2, zEnd);
    lowerWallGroup.add(lp1, lp2);

    // North industrial metal leaf hinged at zStart, swung inward (-X) ~75 deg
    const northLeaf = createIndustrialGateLeaf(mats, leafW, gateH, 1);
    const pN = new THREE.Group();
    pN.position.set(x, FLOOR_Y, zStart + 0.04);
    pN.rotation.y = -Math.PI / 2 - 1.28; // swings inward (-X)
    pN.add(northLeaf);
    upperWallGroup.add(pN);

    // South industrial metal leaf hinged at zEnd, swung inward (-X) ~75 deg
    const southLeaf = createIndustrialGateLeaf(mats, leafW, gateH, -1);
    const pS = new THREE.Group();
    pS.position.set(x, FLOOR_Y, zEnd - 0.04);
    pS.rotation.y = -Math.PI / 2 + 1.28; // swings inward (-X)
    pS.add(southLeaf);
    upperWallGroup.add(pS);

    // Low cutaway representation of the open industrial gate leaves
    const lowLeafN = createIndustrialGateLeaf(mats, leafW, CUT_H - 0.02, 1);
    const lpN = new THREE.Group();
    lpN.position.set(x, FLOOR_Y, zStart + 0.04);
    lpN.rotation.y = -Math.PI / 2 - 1.28;
    lpN.add(lowLeafN);
    lowerWallGroup.add(lpN);

    const lowLeafS = createIndustrialGateLeaf(mats, leafW, CUT_H - 0.02, -1);
    const lpS = new THREE.Group();
    lpS.position.set(x, FLOOR_Y, zEnd - 0.04);
    lpS.rotation.y = -Math.PI / 2 + 1.28;
    lpS.add(lowLeafS);
    lowerWallGroup.add(lpS);
  };

  // =========================================================================
  // 4. EXTERIOR WALLS & MODERN FACTORY FACADE ("INSIDE ECOBAG")
  // =========================================================================
  // NORTH WALL (Z = -5.9, X: -7.3 .. +7.3)
  addWallBox(-7.3, -5.9, -6.65, -5.9, EXT_T, true);
  addWindowSegment(-6.65, -5.9, -5.25, -5.9, EXT_T, 1.4, 2.22, true);
  addWallBox(-5.25, -5.9, -3.25, -5.9, EXT_T, true);
  addWindowSegment(-3.25, -5.9, -1.85, -5.9, EXT_T, 1.4, 2.22, true);
  addWallBox(-1.85, -5.9, 0.35, -5.9, EXT_T, true);
  addWindowSegment(0.35, -5.9, 1.8, -5.9, EXT_T, 1.05, 2.22, true);
  addWallBox(1.8, -5.9, 4.05, -5.9, EXT_T, true);
  addWindowSegment(4.05, -5.9, 6.15, -5.9, EXT_T, 0.92, 2.3, true);
  addWallBox(6.15, -5.9, 7.3, -5.9, EXT_T, true);

  // WEST WALL (X = -7.3, Z: -5.9 .. +5.9)
  addWallBox(-7.3, -5.9, -7.3, -1.45, EXT_T, true);
  addWindowSegment(-7.3, -1.45, -7.3, 3.75, EXT_T, 2.05, 2.8, true);
  addWallBox(-7.3, 3.75, -7.3, 5.9, EXT_T, true);

  // SOUTH WALL (Z = +5.9, X: -7.3 .. +7.3)
  addWallBox(-7.3, 5.9, -2.65, 5.9, EXT_T, true);
  addWindowSegment(-2.65, 5.9, 2.35, 5.9, EXT_T, 1.15, 2.35, true);
  addWallBox(2.35, 5.9, 3.85, 5.9, EXT_T, true);
  addWindowSegment(3.85, 5.9, 6.55, 5.9, EXT_T, 1.15, 2.35, true);
  addWallBox(6.55, 5.9, 7.3, 5.9, EXT_T, true);

  // EAST WALL (X = +7.3, Z: -5.9 .. +5.9) — MAIN ENTRANCE WITH INDUSTRIAL METAL GATE
  addWallBox(7.3, -5.9, 7.3, -5.0, EXT_T, true);
  addWindowSegment(7.3, -5.0, 7.3, -2.4, EXT_T, 0.92, 2.35, true);
  addWallBox(7.3, -2.4, 7.3, -0.95, EXT_T, true);
  addWindowSegment(7.3, -0.95, 7.3, 0.7, EXT_T, 1.1, 2.35, true);
  addWallBox(7.3, 0.7, 7.3, 1.05, EXT_T, true);
  addIndustrialGateSegment(7.3, 1.05, 3.15, EXT_T);
  addWallBox(7.3, 3.15, 7.3, 5.9, EXT_T, true);

  // Architectural Main Entrance Canopy (Marquise) & Front Facade Logo ("Inside Ecobag")
  const canopyGroup = new THREE.Group();
  const canopyDeck = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.15, 3.5),
    mats.brandBlueDark
  );
  canopyDeck.position.set(8.22, FLOOR_Y + 2.82, 2.1);
  canopyDeck.castShadow = true;
  canopyGroup.add(canopyDeck);

  [0.7, 3.5].forEach((rz) => {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 1.6, 8),
      mats.chrome
    );
    rod.rotation.z = Math.PI / 4;
    rod.position.set(8.05, FLOOR_Y + 3.12, rz);
    canopyGroup.add(rod);
  });

  [1.4, 2.1, 2.8].forEach((lz) => {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12),
      mats.emissiveWarmLight
    );
    lamp.position.set(8.22, FLOOR_Y + 2.73, lz);
    canopyGroup.add(lamp);
  });

  [0.8, 3.4].forEach((pz) => {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, H, 0.2),
      mats.brandBlue
    );
    fin.position.set(7.48, FLOOR_Y + H / 2, pz);
    fin.castShadow = true;
    canopyGroup.add(fin);
  });

  const logoTex = mats.makeMainLogoTexture();
  const logoMat = new THREE.MeshStandardMaterial({
    map: logoTex,
    roughness: 0.35,
    metalness: 0.12,
  });
  mats.materials.push(logoMat);

  const eastSignBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 1.72, 3.44),
    mats.wallExteriorWhite
  );
  eastSignBack.position.set(7.45, FLOOR_Y + H + 0.6, 2.1);
  eastSignBack.castShadow = true;
  canopyGroup.add(eastSignBack);

  const eastSignFace = new THREE.Mesh(new THREE.PlaneGeometry(3.32, 1.66), logoMat);
  eastSignFace.rotation.y = Math.PI / 2;
  eastSignFace.position.set(7.54, FLOOR_Y + H + 0.6, 2.1);
  canopyGroup.add(eastSignFace);

  upperWallGroup.add(canopyGroup);

  // =========================================================================
  // 5. INTERIOR WALLS & PARTITIONS (BANHEIROS, COZINHA NO CORREDOR & PORTAS)
  // =========================================================================
  // Animated bathroom stall door helper (syncs lowerWallGroup + upperWallGroup)
  const addStallDoor = (hingeX: number, hingeZ: number): StallDoorController => {
    const doorW = 0.72;
    const pivotLow = new THREE.Group();
    pivotLow.position.set(hingeX, FLOOR_Y, hingeZ);
    const lowPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, CUT_H - 0.12, doorW),
      mats.stallPartition
    );
    lowPanel.position.set(0, 0.12 + (CUT_H - 0.12) / 2, doorW / 2);
    lowPanel.castShadow = true;
    pivotLow.add(lowPanel);
    lowerWallGroup.add(pivotLow);

    const pivotUp = new THREE.Group();
    pivotUp.position.set(hingeX, FLOOR_Y, hingeZ);
    const upPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 1.88 - CUT_H, doorW),
      mats.stallPartition
    );
    upPanel.position.set(0, CUT_H + (1.88 - CUT_H) / 2, doorW / 2);
    upPanel.castShadow = true;
    pivotUp.add(upPanel);
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.08), mats.chrome);
    latch.position.set(0, 1.05, doorW - 0.08);
    pivotLow.add(latch);
    upperWallGroup.add(pivotUp);

    const setAngle = (rad: number) => {
      pivotLow.rotation.y = rad;
      pivotUp.rotation.y = rad;
    };
    setAngle(0.42);
    return {
      getAngle: () => pivotLow.rotation.y,
      setAngle,
    };
  };

  // --- BANHEIRO 1 (X: -7.3 .. -3.8, Z: -5.9 .. -1.95) ---
  addWallBox(-3.8, -5.9, -3.8, -1.95, INT_T, false);
  addWallBox(-7.3, -1.95, -4.85, -1.95, INT_T, false);
  addDoorSegment(-4.85, -1.95, -4.0, -1.95, INT_T, false, 'end', -1.25, {
    kind: 'sector',
    title: 'BANHEIRO FEMININO',
    subtitle: 'Vestiário / Sanitário',
    icon: 'female',
  });
  addWallBox(-4.0, -1.95, -3.8, -1.95, INT_T, false);

  // Stall partitions in Banheiro 1 (2 stalls on right)
  addWallBox(-5.1, -5.5, -3.88, -5.5, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-5.1, -4.3, -3.88, -4.3, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-5.1, -3.1, -3.88, -3.1, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-5.1, -5.5, -5.1, -5.28, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-5.1, -4.52, -5.1, -4.08, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-5.1, -3.32, -5.1, -3.1, 0.08, false, 0, 1.98, mats.stallPartition);
  const stallDoors = {
    bath1S1: addStallDoor(-5.1, -5.26),
    bath1S2: addStallDoor(-5.1, -4.06),
    bath2S1: addStallDoor(-1.6, -5.26),
    bath2S2: addStallDoor(-1.6, -4.06),
  };

  // --- BANHEIRO 2 (X: -3.8 .. -0.3, Z: -5.9 .. -1.95) ---
  addWallBox(-0.3, -5.9, -0.3, -1.95, INT_T, false);
  addWallBox(-3.8, -1.95, -1.35, -1.95, INT_T, false);
  addDoorSegment(-1.35, -1.95, -0.5, -1.95, INT_T, false, 'end', -1.25, {
    kind: 'sector',
    title: 'BANHEIRO MASCULINO',
    subtitle: 'Vestiário / Sanitário',
    icon: 'male',
  });
  addWallBox(-0.5, -1.95, -0.3, -1.95, INT_T, false);

  // Stall partitions in Banheiro 2 (2 stalls on right)
  addWallBox(-1.6, -5.5, -0.38, -5.5, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-1.6, -4.3, -0.38, -4.3, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-1.6, -3.1, -0.38, -3.1, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-1.6, -5.5, -1.6, -5.28, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-1.6, -4.52, -1.6, -4.08, 0.08, false, 0, 1.98, mats.stallPartition);
  addWallBox(-1.6, -3.32, -1.6, -3.1, 0.08, false, 0, 1.98, mats.stallPartition);

  // --- 08 COZINHA (Small open alcove at North end of corridor X: -0.3 .. +2.65) ---

  // --- 06 ESCRITÓRIO (X: +2.65 .. +7.3, Z: -5.9 .. -1.55) ---
  addWallBox(2.65, -5.9, 2.65, -3.2, INT_T, false, 0, 0.88);
  addWindowSegment(2.65, -5.9, 2.65, -3.2, 0.08, 0.88, 2.45, false);
  addWallBox(2.65, -3.2, 2.65, -2.95, INT_T, false);
  addDoorSegment(2.65, -2.95, 2.65, -2.1, INT_T, false, 'end', -1.25);
  addWallBox(2.65, -2.1, 2.65, -1.55, INT_T, false);
  addWallBox(2.65, -1.55, 7.3, -1.55, INT_T, false, 0, 0.88);
  addWindowSegment(2.65, -1.55, 7.3, -1.55, 0.08, 0.88, 2.45, false);

  // =========================================================================
  // 6. ROOF, SKYLIGHTS, TRUSSES & HIGH-BAY LED LIGHTING (roofGroup)
  // =========================================================================
  [-3.65, 0.0, 3.65].forEach((tx) => {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.2, D - 0.4),
      mats.brandBlueDark
    );
    beam.position.set(tx, FLOOR_Y + H - 0.12, 0);
    roofGroup.add(beam);
  });

  [
    [-5.25, 1.05],
    [-1.4, 0.35],
    [0.0, 4.35],
    [5.2, 4.35],
    [2.8, 0.85],
    [5.0, -3.7],
    [1.15, -4.1],
    [-5.5, -3.9],
    [-2.0, -3.9],
  ].forEach(([lx, lz]) => {
    const fixture = new THREE.Group();
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.055, 0.18),
      mats.aluminum
    );
    const diffuser = new THREE.Mesh(
      new THREE.BoxGeometry(1.34, 0.02, 0.14),
      mats.emissiveLed
    );
    diffuser.position.y = -0.032;
    fixture.add(housing, diffuser);
    fixture.position.set(lx, FLOOR_Y + H - 0.18, lz);
    roofGroup.add(fixture);
  });

  const roofLeft = new THREE.Mesh(
    new THREE.BoxGeometry(W / 2 + 0.35, 0.16, D + 0.42),
    mats.roofMetal
  );
  roofLeft.position.set(-W / 4 - 0.05, FLOOR_Y + H + 0.28, 0);
  roofLeft.rotation.z = 0.055;
  roofLeft.castShadow = true;
  roofLeft.receiveShadow = true;
  roofGroup.add(roofLeft);

  const roofRight = new THREE.Mesh(
    new THREE.BoxGeometry(W / 2 + 0.35, 0.16, D + 0.42),
    mats.roofMetal
  );
  roofRight.position.set(W / 4 + 0.05, FLOOR_Y + H + 0.28, 0);
  roofRight.rotation.z = -0.055;
  roofRight.castShadow = true;
  roofRight.receiveShadow = true;
  roofGroup.add(roofRight);

  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.12, D + 0.48),
    mats.brandBlue
  );
  ridgeCap.position.set(0, FLOOR_Y + H + 0.54, 0);
  roofGroup.add(ridgeCap);

  [-2.8, 2.8].forEach((sz) => {
    const sky = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.08, 1.35),
      mats.skylightGlass
    );
    sky.position.set(-3.0, FLOOR_Y + H + 0.39, sz);
    sky.rotation.z = 0.055;
    roofGroup.add(sky);

    const sky2 = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.08, 1.35),
      mats.skylightGlass
    );
    sky2.position.set(3.0, FLOOR_Y + H + 0.39, sz);
    sky2.rotation.z = -0.055;
    roofGroup.add(sky2);
  });

  [-3.9, 3.5].forEach((hx) => {
    const hvac = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.52, 0.88),
      mats.aluminum
    );
    hvac.position.set(hx, FLOOR_Y + H + 0.54, -3.3);
    hvac.castShadow = true;
    roofGroup.add(hvac);
  });

  // =========================================================================
  // 7. INTERIOR FURNITURE & EQUIPMENT FOR ALL 8 SECTORS (COMPACT & ALIGNED)
  // =========================================================================
  const place = (obj: THREE.Object3D, x: number, z: number, rotY = 0, y = FLOOR_Y) => {
    obj.position.set(x, y, z);
    obj.rotation.y = rotY;
    furnitureGroup.add(obj);
  };

  // --- 01 ALMOXARIFADO (Aligned 3x3 grid, clear aisles & clear Banheiro passage) ---
  const rackCols = [-6.72, -5.26, -3.8];
  const rackRows = [-0.28, 1.54, 3.36];
  const rackCodes = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'];
  let rIdx = 0;
  rackRows.forEach((rz) => {
    rackCols.forEach((rx) => {
      place(createAlmoxarifadoRack(mats, rackCodes[rIdx], rIdx), rx, rz, 0);
      rIdx++;
    });
  });

  place(createQuarantineZone(mats), -6.15, 5.2, 0);
  place(createMaterialCart(mats, 'mixed'), -4.6, 5.2, 0);

  // Aligned box-transport carts along clear transfer lanes
  const activeCart = createMaterialCart(mats, 'boxes');
  const cartBoxes: THREE.Object3D[] = [0, 1, 2, 3]
    .map((idx) => activeCart.getObjectByName(`cartBox${idx}`))
    .filter((o): o is THREE.Object3D => Boolean(o));
  cartBoxes.forEach((b) => {
    b.visible = false;
  });
  place(activeCart, -3.55, 4.65, 0);
  // Align second box cart vertically beside Embalagem bench so north-south aisle stays completely clear
  place(createMaterialCart(mats, 'boxes'), 0.95, 0.95, Math.PI / 2);

  // --- 02 PICKING (Aligned & open to circulation) ---
  const pickingBench = createPickingBench(mats);
  place(pickingBench, -1.35, 0.55, 0);

  // --- 03 COSTURA (EXACTLY 2 Industrial Sewing Machines + 2 Chairs + 1 Support Bench, evenly aligned) ---
  const sewingWheels: [THREE.Object3D | null, THREE.Object3D | null] = [null, null];
  [-1.65, 0.3].forEach((sx, idx) => {
    const station = createSewingMachineStation(mats);
    sewingWheels[idx] = station.getObjectByName('sewingWheel') ?? null;
    place(station, sx, 4.45, 0);
    place(createWorkChair(mats), sx, 5.3, 0);
  });
  place(createCosturaSupportBench(mats), 2.05, 4.45, 0);

  // --- 04 PERSONALIZAÇÃO (PC + Impressora + Prensa Térmica + Máquina de Bottons com Insumos) ---
  const persBench = new THREE.Group();
  const pbW = 3.68;
  const pbD = 0.84;
  const pbH = 0.84;
  [
    [-pbW / 2 + 0.1, -pbD / 2 + 0.1],
    [pbW / 2 - 0.1, -pbD / 2 + 0.1],
    [-pbW / 2 + 0.1, pbD / 2 - 0.1],
    [pbW / 2 - 0.1, pbD / 2 - 0.1],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, pbH - 0.04, 0.06), mats.steelDark);
    leg.position.set(lx, (pbH - 0.04) / 2, lz);
    leg.castShadow = true;
    persBench.add(leg);
  });
  const pbTop = new THREE.Mesh(new THREE.BoxGeometry(pbW, 0.05, pbD), mats.woodLight);
  pbTop.position.y = pbH - 0.025;
  pbTop.castShadow = true;
  pbTop.receiveShadow = true;
  persBench.add(pbTop);

  const persPc = createComputerSet(mats);
  persPc.position.set(-1.36, pbH, 0.02);
  persBench.add(persPc);

  const printer = createTransferPrinter(mats);
  printer.position.set(-0.5, pbH, 0.0);
  persBench.add(printer);

  const press = createHeatPress(mats);
  press.position.set(0.42, pbH, 0.0);
  persBench.add(press);
  const heatPressUpperArm = press.getObjectByName('heatPressUpperArm') ?? null;

  const buttonMachine = createButtonPressMachine(mats);
  buttonMachine.position.set(1.34, pbH, 0.02);
  persBench.add(buttonMachine);
  const buttonPressLever = buttonMachine.getObjectByName('buttonPressLever') ?? null;

  place(persBench, 5.26, 4.25, 0);
  place(createWorkChair(mats), 3.9, 4.82, 0);

  // --- 05 EMBALAGEM (Bench aligned + waste bins flush against East wall under window) ---
  place(createPackagingBench(mats), 2.75, 0.95, 0);
  place(createWasteStation(mats), 6.97, -0.1, 0);

  // --- 06 ESCRITÓRIO (Aligned desk, chair & flush cabinet) ---
  place(createOfficeDesk(mats), 4.95, -4.85, 0);
  place(createWorkChair(mats), 4.95, -3.9, 0);
  place(createFileCabinet(mats), 6.9, -3.05, 0);

  // --- 07 BANHEIROS (1 toilet per stall, sinks, trash bins flush against left wall, dispensers) ---
  const populateBathroom = (leftWallX: number, rightWallX: number) => {
    place(createToilet(mats), rightWallX - 0.36, -4.9, -Math.PI / 2);
    place(createToilet(mats), rightWallX - 0.36, -3.7, -Math.PI / 2);

    place(createBathroomSink(mats), leftWallX + 0.25, -4.65, Math.PI / 2);
    place(createBathroomSink(mats), leftWallX + 0.25, -2.85, Math.PI / 2);

    place(createBathroomTrashBin(mats), leftWallX + 0.15, -3.75, Math.PI / 2);

    place(createSoapDispenser(mats), leftWallX + 0.06, -5.1, Math.PI / 2, FLOOR_Y + 1.08);
    place(createSoapDispenser(mats), leftWallX + 0.06, -3.3, Math.PI / 2, FLOOR_Y + 1.08);

    place(createPaperTowelDispenser(mats), leftWallX + 0.08, -4.2, Math.PI / 2, FLOOR_Y + 1.18);
    place(createPaperTowelDispenser(mats), leftWallX + 0.08, -2.4, Math.PI / 2, FLOOR_Y + 1.18);
  };

  populateBathroom(-7.19, -3.88); // Banheiro 1 (Feminino)
  populateBathroom(-3.72, -0.38); // Banheiro 2 (Masculino)

  // --- 08 COZINHA (1 pia, 1 bebedouro e lixeira compacta ao lado) ---
  place(createKitchenSink(mats), 0.55, -5.45, 0);
  place(createWaterCooler(mats), 1.68, -5.5, 0);
  place(createBathroomTrashBin(mats), 2.15, -5.52, 0);

  // --- EXTINTORES DE INCÊNDIO E PLACAS DE IDENTIFICAÇÃO E SEGURANÇA ---
  const mountSign = (
    kind: SafetySignKind,
    title: string,
    subtitle: string | undefined,
    icon: Parameters<MaterialRegistry['makeSafetySignTexture']>[3],
    x: number,
    y: number,
    z: number,
    rotY: number,
    width = 0.34,
    height = 0.145
  ) => {
    const sign = createSafetySignPlate(mats, kind, title, subtitle, icon, width, height);
    sign.position.set(x, FLOOR_Y + y, z);
    sign.rotation.y = rotY;
    lowerWallGroup.add(sign);
  };

  const mountExtinguisher = (x: number, z: number, rotY: number) => {
    const ext = createFireExtinguisher(mats);
    ext.position.set(x, FLOOR_Y + 0.06, z);
    ext.rotation.y = rotY;
    lowerWallGroup.add(ext);
    const nx = Math.sin(rotY) * 0.07;
    const nz = Math.cos(rotY) * 0.07;
    mountSign(
      'fire',
      'EXTINTOR DE INCÊNDIO',
      'NÃO OBSTRUIR O ACESSO',
      'extinguisher',
      x - nx,
      0.85,
      z - nz,
      rotY,
      0.26,
      0.12
    );
  };

  // 1 Extintor de Incêndio único na área de expedição / saída principal
  mountExtinguisher(7.08, -1.14, -Math.PI / 2);

  // 1. Entrada Principal (Portão Leste X = 7.3, Z = 1.05..3.15)
  mountSign('sector', 'ENTRADA PRINCIPAL', 'Inside Ecobag', 'sector', 7.43, 0.85, 0.25, Math.PI / 2, 0.32, 0.135);
  mountSign('prohibition', 'PROIBIDO FUMAR', 'Área livre de tabaco', 'nosmoke', 7.43, 0.85, 4.05, Math.PI / 2, 0.28, 0.12);
  mountSign('emergency', 'SAÍDA DE EMERGÊNCIA', 'Portão Principal', 'exit', 7.17, 0.85, 0.55, -Math.PI / 2, 0.3, 0.125);

  // 2. Almoxarifado
  mountSign('sector', 'ALMOXARIFADO', 'Recebimento e Estoque', 'sector', -6.65, 0.85, -1.85, 0, 0.3, 0.125);
  mountSign('warning', 'MOVIMENTAÇÃO DE CARGAS', 'Atenção na área de estoque', 'load', -7.17, 0.85, 2.45, Math.PI / 2, 0.28, 0.12);

  // 3. Costura
  mountSign('sector', 'COSTURA', 'Confecção de Ecobags', 'sector', -1.6, 0.85, 5.77, Math.PI, 0.3, 0.125);
  mountSign('warning', 'MÁQUINAS EM OPERAÇÃO', 'Cabelos presos e atenção', 'machine', 0.65, 0.85, 5.77, Math.PI, 0.29, 0.12);

  // 4. Personalização
  mountSign('sector', 'PERSONALIZAÇÃO', 'Estamparia e Bottons', 'sector', 3.95, 0.85, 5.77, Math.PI, 0.3, 0.125);
  mountSign('warning', 'SUPERFÍCIE QUENTE', 'Prensa térmica e bottons', 'hot', 5.85, 0.85, 5.77, Math.PI, 0.29, 0.12);

  // 5. Picking (poste discreto no canto esquerdo da bancada)
  const pickingMast = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.26, 0.025),
    mats.steelDark
  );
  pickingMast.position.set(-2.34, FLOOR_Y + 0.93, 0.16);
  lowerWallGroup.add(pickingMast);
  mountSign('sector', 'PICKING', 'Separação', 'sector', -2.34, 1.01, 0.175, 0, 0.28, 0.12);

  // 6. Embalagem
  mountSign('sector', 'EMBALAGEM', 'Conferência e Expedição', 'sector', 3.2, 0.62, -1.46, 0, 0.29, 0.12);

  // 7. Escritório
  mountSign('sector', 'ESCRITÓRIO', 'Administração', 'sector', 2.55, 0.85, -1.82, -Math.PI / 2, 0.28, 0.12);

  // 8. Cozinha / Copa (placas dos banheiros ficam montadas diretamente nas portas)
  mountSign('sector', 'COPA / COZINHA', 'Bebedouro e Pia', 'sector', -0.21, 0.85, -2.55, Math.PI / 2, 0.28, 0.12);

  // =========================================================================
  // 8. EMPLOYEES (EXACTLY 5 PEOPLE WITH SECTOR-APPROPRIATE PPE & POSES)
  // =========================================================================
  const characterRigs = {} as Record<WorkerId, CharacterRig>;

  // 1-2: 2 Costureiras seated at the 2 aligned sewing machines (tied hair, closed shoes, work uniform, safety glasses)
  const seamstressSpecs = [
    {
      id: 'seamstress-1' as const,
      x: -1.65,
      skinHex: 0xe6b89c,
      skinCss: '#E6B89C',
      hairStyle: 'bun-dark' as const,
      hairHex: 0x261c17,
      hairCss: '#261C17',
      eyeCss: '#4A3628',
      lipCss: '#B86F69',
      shirtHex: 0x5c8094,
    },
    {
      id: 'seamstress-2' as const,
      x: 0.3,
      skinHex: 0xc68b67,
      skinCss: '#C68B67',
      hairStyle: 'bun-brown' as const,
      hairHex: 0x3b2820,
      hairCss: '#3B2820',
      eyeCss: '#3B2C22',
      lipCss: '#A65E58',
      shirtHex: 0x6b8e9f,
    },
  ];
  seamstressSpecs.forEach((s) => {
    const built = createFactoryCharacter(mats, {
      gender: 'female',
      skinHex: s.skinHex,
      skinCss: s.skinCss,
      hairStyle: s.hairStyle,
      hairHex: s.hairHex,
      hairCss: s.hairCss,
      eyeCss: s.eyeCss,
      lipCss: s.lipCss,
      shirtHex: s.shirtHex,
      pantsHex: 0x2d3748,
      shoeHex: 0x1f242b,
      pose: 'seated-sewing',
      ppe: { safetyGlasses: true },
    });
    characterRigs[s.id] = built.rig;
    place(built.root, s.x, 5.18, Math.PI);
  });

  // 4: Almoxarifado worker organizing materials/boxes at rack A6 (safety boots, work gloves, work clothes)
  const stockBuilt = createFactoryCharacter(mats, {
    gender: 'male',
    skinHex: 0xd49d7a,
    skinCss: '#D49D7A',
    hairStyle: 'short-dark',
    hairHex: 0x241d19,
    hairCss: '#241D19',
    eyeCss: '#3D2E24',
    lipCss: '#A8665E',
    shirtHex: 0x476a7e,
    pantsHex: 0x374151,
    shoeHex: 0x1e2228,
    pose: 'standing-organize',
    ppe: { workGloves: true, safetyBoots: true },
  });
  characterRigs['stock-worker'] = stockBuilt.rig;
  place(stockBuilt.root, -4.53, 1.55, Math.PI / 2);

  // 5: Dual-role Almoxarifado / Personalização worker operating the heat press (apron, thermal gloves, tied hair, closed shoes, safety glasses)
  const pressBuilt = createFactoryCharacter(mats, {
    gender: 'female',
    skinHex: 0xdfae8e,
    skinCss: '#DFAE8E',
    hairStyle: 'bun-dark',
    hairHex: 0x281e19,
    hairCss: '#281E19',
    eyeCss: '#44352A',
    lipCss: '#B56B65',
    shirtHex: 0x789bae,
    pantsHex: 0x2f3846,
    shoeHex: 0x1f242b,
    pose: 'standing-press',
    ppe: {
      apron: true,
      thermalGloves: true,
      safetyGlasses: true,
    },
  });
  characterRigs['press-worker'] = pressBuilt.rig;
  place(pressBuilt.root, 5.68, 5.05, Math.PI);

  // 6: Owner (proprietária) working at the office computer (parda skin, chestnut brown bun, blazer, NO industrial PPE)
  const ownerBuilt = createFactoryCharacter(mats, {
    gender: 'female',
    skinHex: 0xb07452,
    skinCss: '#B07452',
    hairStyle: 'bun-brown',
    hairHex: 0x5a3a26,
    hairCss: '#5A3A26',
    eyeCss: '#3B281E',
    lipCss: '#9C5650',
    shirtHex: 0x3b5364,
    pantsHex: 0x262f3b,
    shoeHex: 0x2b2421,
    pose: 'seated-office',
    outfitStyle: 'blazer',
    ppe: {},
  });
  characterRigs.owner = ownerBuilt.rig;
  place(ownerBuilt.root, 4.95, -4.02, Math.PI);

  // Occasional supplier delivery truck + temporary driver (only present during active truck delivery)
  const truck = createDeliveryTruck(mats);
  exteriorGroup.add(truck.group);

  const driverBuilt = createFactoryCharacter(mats, {
    gender: 'male',
    skinHex: 0xc88d67,
    skinCss: '#C88D67',
    hairStyle: 'short-dark',
    hairHex: 0x2c221d,
    hairCss: '#2C221D',
    eyeCss: '#3D2E24',
    lipCss: '#9D5D54',
    shirtHex: 0x3b5978,
    pantsHex: 0x263140,
    shoeHex: 0x1e2228,
    pose: 'standing-organize',
    ppe: { safetyBoots: true, workGloves: true },
  });
  driverBuilt.rig.carriedBox.visible = false;
  driverBuilt.rig.clipboard.visible = true;
  driverBuilt.root.visible = false;
  exteriorGroup.add(driverBuilt.root);

  // Exterior staging boxes placed physically in the open exterior truck loading yard
  const stagingBoxes: THREE.Mesh[] = [];
  const stagingOffsets: [number, number, number][] = [
    [10.85, -0.01 + 0.17, 3.15],
    [10.85, -0.01 + 0.17, 3.55],
    [10.85, -0.01 + 0.49, 3.15],
    [10.85, -0.01 + 0.49, 3.55],
  ];
  stagingOffsets.forEach(([sx, sy, sz], idx) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.34, 0.34),
      idx % 2 === 0 ? mats.cardboard : mats.fabricCotton
    );
    box.position.set(sx, sy, sz);
    box.castShadow = true;
    box.receiveShadow = true;
    box.visible = false;
    exteriorGroup.add(box);
    stagingBoxes.push(box);
  });

  const simulation = createFactorySimulation({
    characters: characterRigs,
    activeCart,
    cartBoxes,
    heatPressUpperArm,
    buttonPressLever,
    sewingWheels,
    truck,
    deliveryDriver: driverBuilt.rig,
    stagingBoxes,
    stallDoors,
  });

  // =========================================================================
  // 8. VISIBILITY & HIGHLIGHT CONTROLLERS
  // =========================================================================
  const setRoofVisible = (visible: boolean) => {
    roofGroup.visible = visible;
  };

  const setWallMode = (mode: WallMode) => {
    if (mode === 'full') {
      lowerWallGroup.visible = true;
      upperWallGroup.visible = true;
      frontCutawayUpperGroup.visible = true;
      floorCurbsGroup.visible = false;
    } else if (mode === 'cutaway') {
      lowerWallGroup.visible = true;
      upperWallGroup.visible = true;
      frontCutawayUpperGroup.visible = false;
      floorCurbsGroup.visible = false;
    } else {
      lowerWallGroup.visible = false;
      upperWallGroup.visible = false;
      frontCutawayUpperGroup.visible = false;
      floorCurbsGroup.visible = true;
    }
  };

  const setLabelsVisible = (visible: boolean) => {
    labelsGroup.visible = visible;
  };

  const highlightSector = (sectorId: SectorId | null) => {
    sectorHighlights.forEach((mesh, id) => {
      const m = mesh.material as THREE.MeshBasicMaterial;
      m.opacity = id === sectorId ? 0.22 : 0.0;
    });
  };

  return {
    root,
    roofGroup,
    lowerWallGroup,
    upperWallGroup,
    floorCurbsGroup,
    labelsGroup,
    clickableHitboxes,
    sectorHighlights,
    simulation,
    setRoofVisible,
    setWallMode,
    setLabelsVisible,
    highlightSector,
  };
}
