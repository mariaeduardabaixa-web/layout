import * as THREE from 'three';

export type SafetySignKind =
  | 'mandatory'
  | 'warning'
  | 'prohibition'
  | 'emergency'
  | 'fire'
  | 'info'
  | 'sector';

export interface MaterialRegistry {
  textures: THREE.Texture[];
  materials: THREE.Material[];
  brandBlue: THREE.MeshStandardMaterial;
  brandBlueDark: THREE.MeshStandardMaterial;
  wallExteriorWhite: THREE.MeshStandardMaterial;
  wallInteriorWhite: THREE.MeshStandardMaterial;
  wallCutCap: THREE.MeshStandardMaterial;
  floorConcrete: THREE.MeshStandardMaterial;
  bathroomTile: THREE.MeshStandardMaterial;
  sidewalkConcrete: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  steelBrushed: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshPhysicalMaterial;
  aluminum: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  woodLight: THREE.MeshStandardMaterial;
  woodPallet: THREE.MeshStandardMaterial;
  fabricCotton: THREE.MeshStandardMaterial;
  fabricBlue: THREE.MeshStandardMaterial;
  fabricWhite: THREE.MeshStandardMaterial;
  fabricCharcoal: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  ceramic: THREE.MeshStandardMaterial;
  plasticWhite: THREE.MeshStandardMaterial;
  plasticBlue: THREE.MeshStandardMaterial;
  plasticDark: THREE.MeshStandardMaterial;
  safetyRed: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  roofMetal: THREE.MeshStandardMaterial;
  skylightGlass: THREE.MeshPhysicalMaterial;
  emissiveLed: THREE.MeshStandardMaterial;
  emissiveWarmLight: THREE.MeshStandardMaterial;
  stallPartition: THREE.MeshStandardMaterial;
  industrialGateMetal: THREE.MeshStandardMaterial;
  quarantineStripe: THREE.MeshStandardMaterial;
  waterJug: THREE.MeshPhysicalMaterial;
  screenMonitor: THREE.MeshStandardMaterial;
  partitionGlass: THREE.MeshPhysicalMaterial;
  makeSignTexture: (
    title: string,
    subtitle?: string,
    options?: {
      bg?: string;
      fg?: string;
      accent?: string;
      width?: number;
      height?: number;
      fontSize?: number;
      border?: boolean;
    }
  ) => THREE.CanvasTexture;
  makeSafetySignTexture: (
    kind: SafetySignKind,
    title: string,
    subtitle?: string,
    icon?:
      | 'epi'
      | 'footwear'
      | 'gloves'
      | 'hands'
      | 'machine'
      | 'hot'
      | 'cart'
      | 'load'
      | 'stack'
      | 'norun'
      | 'restricted'
      | 'exit'
      | 'extinguisher'
      | 'clearway'
      | 'recycle'
      | 'tidy'
      | 'nosmoke'
      | 'noflame'
      | 'notouch'
      | 'poweroff'
      | 'tiedhair'
      | 'sector'
      | 'female'
      | 'male'
  ) => THREE.CanvasTexture;
  makeMainLogoTexture: () => THREE.CanvasTexture;
  dispose: () => void;
}

function configureColorTexture(
  tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createMaterialRegistry(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): MaterialRegistry {
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Industrial Polished Concrete / Epoxy Floor Texture
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fctx = floorCanvas.getContext('2d')!;
  fctx.fillStyle = '#E1E6EB';
  fctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 208 + Math.floor(Math.random() * 28);
    fctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.55)`;
    fctx.fillRect(x, y, 2, 2);
  }
  fctx.strokeStyle = 'rgba(120, 136, 150, 0.28)';
  fctx.lineWidth = 2;
  fctx.strokeRect(1, 1, 510, 510);
  fctx.beginPath();
  fctx.moveTo(256, 0);
  fctx.lineTo(256, 512);
  fctx.moveTo(0, 256);
  fctx.lineTo(512, 256);
  fctx.stroke();
  const floorTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(floorCanvas), maxAniso, 10, 8)
  );

  // 1b. Architectural Wall Plaster Texture (subtle matte micro-grain)
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 256;
  wallCanvas.height = 256;
  const wlCtx = wallCanvas.getContext('2d')!;
  wlCtx.fillStyle = '#F7F8FA';
  wlCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = 236 + Math.floor(Math.random() * 16);
    wlCtx.fillStyle = `rgba(${v},${v + 1},${v + 2},0.45)`;
    wlCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const wallTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(wallCanvas), maxAniso, 4, 2)
  );

  // 1c. Clean Ceramic Tile Floor for Bathrooms
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = 256;
  tileCanvas.height = 256;
  const tctx = tileCanvas.getContext('2d')!;
  tctx.fillStyle = '#ECEFF2';
  tctx.fillRect(0, 0, 256, 256);
  tctx.strokeStyle = '#CBD3DC';
  tctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    tctx.beginPath();
    tctx.moveTo(i, 0);
    tctx.lineTo(i, 256);
    tctx.moveTo(0, i);
    tctx.lineTo(256, i);
    tctx.stroke();
  }
  const tileTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(tileCanvas), maxAniso, 5, 4)
  );

  // 2. Sidewalk concrete slabs
  const sideCanvas = document.createElement('canvas');
  sideCanvas.width = 256;
  sideCanvas.height = 256;
  const sctx = sideCanvas.getContext('2d')!;
  sctx.fillStyle = '#D5DBE0';
  sctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = 198 + Math.floor(Math.random() * 26);
    sctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    sctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  sctx.strokeStyle = 'rgba(110, 125, 138, 0.35)';
  sctx.lineWidth = 2;
  sctx.strokeRect(0, 0, 256, 256);
  const sideTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(sideCanvas), maxAniso, 16, 12)
  );

  // 3. Asphalt driveway texture
  const aspCanvas = document.createElement('canvas');
  aspCanvas.width = 256;
  aspCanvas.height = 256;
  const actx = aspCanvas.getContext('2d')!;
  actx.fillStyle = '#525B65';
  actx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const v = 68 + Math.floor(Math.random() * 38);
    actx.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
    actx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const aspTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(aspCanvas), maxAniso, 14, 14)
  );

  // 4. Cotton canvas weave texture
  const cotCanvas = document.createElement('canvas');
  cotCanvas.width = 128;
  cotCanvas.height = 128;
  const cctx = cotCanvas.getContext('2d')!;
  cctx.fillStyle = '#EDE4D3';
  cctx.fillRect(0, 0, 128, 128);
  cctx.strokeStyle = 'rgba(170, 156, 132, 0.3)';
  cctx.lineWidth = 1;
  for (let i = 0; i < 128; i += 4) {
    cctx.beginPath();
    cctx.moveTo(i, 0);
    cctx.lineTo(i, 128);
    cctx.moveTo(0, i);
    cctx.lineTo(128, i);
    cctx.stroke();
  }
  const cottonTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(cotCanvas), maxAniso, 2, 2)
  );

  // 5. Realistic light oak laminate wood grain texture
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 256;
  woodCanvas.height = 256;
  const wctx = woodCanvas.getContext('2d')!;
  wctx.fillStyle = '#C7A983';
  wctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.14) * 6;
    const alpha = 0.04 + Math.random() * 0.065;
    wctx.fillStyle = `rgba(115, 76, 36, ${alpha})`;
    wctx.fillRect(0, y, 256, 1.5);
    if (y % 18 === 0) {
      wctx.strokeStyle = 'rgba(98, 62, 28, 0.12)';
      wctx.beginPath();
      wctx.moveTo(0, y);
      wctx.quadraticCurveTo(128, y + wave, 256, y);
      wctx.stroke();
    }
  }
  const woodTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(woodCanvas), maxAniso, 2, 2)
  );

  // 6. Corrugated cardboard texture
  const boxCanvas = document.createElement('canvas');
  boxCanvas.width = 128;
  boxCanvas.height = 128;
  const bctx = boxCanvas.getContext('2d')!;
  bctx.fillStyle = '#C09665';
  bctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    bctx.fillStyle = 'rgba(130, 92, 48, 0.08)';
    bctx.fillRect(0, y, 128, 1);
  }
  for (let i = 0; i < 650; i++) {
    bctx.fillStyle = 'rgba(110, 76, 38, 0.14)';
    bctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 1);
  }
  const cardTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(boxCanvas), maxAniso, 1, 1)
  );

  // 7. Quarantine hazard stripe texture
  const qCanvas = document.createElement('canvas');
  qCanvas.width = 256;
  qCanvas.height = 256;
  const qctx = qCanvas.getContext('2d')!;
  qctx.fillStyle = '#F3C623';
  qctx.fillRect(0, 0, 256, 256);
  qctx.fillStyle = '#2B3036';
  for (let i = -256; i < 512; i += 48) {
    qctx.beginPath();
    qctx.moveTo(i, 0);
    qctx.lineTo(i + 24, 0);
    qctx.lineTo(i - 232, 256);
    qctx.lineTo(i - 256, 256);
    qctx.closePath();
    qctx.fill();
  }
  const qTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(qCanvas), maxAniso, 3, 2)
  );

  // 8. Monitor screen texture
  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 256;
  scrCanvas.height = 160;
  const scrCtx = scrCanvas.getContext('2d')!;
  scrCtx.fillStyle = '#1E293B';
  scrCtx.fillRect(0, 0, 256, 160);
  scrCtx.fillStyle = '#789BAE';
  scrCtx.fillRect(0, 0, 256, 24);
  scrCtx.fillStyle = '#F8FAFC';
  scrCtx.fillRect(14, 36, 140, 108);
  scrCtx.fillStyle = '#CBD5E1';
  scrCtx.fillRect(166, 36, 76, 48);
  scrCtx.fillRect(166, 94, 76, 50);
  scrCtx.fillStyle = '#789BAE';
  scrCtx.fillRect(46, 60, 74, 58);
  const scrTex = trackTex(
    configureColorTexture(new THREE.CanvasTexture(scrCanvas), maxAniso)
  );

  const makeSignTexture: MaterialRegistry['makeSignTexture'] = (
    title,
    subtitle,
    options = {}
  ) => {
    const {
      bg = '#FFFFFF',
      fg = '#1E293B',
      accent = '#789BAE',
      width = 512,
      height = 160,
      fontSize = 44,
      border = true,
    } = options;
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    if (border) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, width - 12, height - 12);
    }

    ctx.fillStyle = accent;
    ctx.fillRect(16, 16, 14, height - 32);

    ctx.fillStyle = fg;
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = subtitle ? 'bottom' : 'middle';
    ctx.fillText(title, 46, subtitle ? height * 0.56 : height * 0.52);

    if (subtitle) {
      ctx.fillStyle = '#526577';
      ctx.font = `600 ${Math.round(fontSize * 0.5)}px "Plus Jakarta Sans", Arial, sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(subtitle, 46, height * 0.62);
    }

    return trackTex(configureColorTexture(new THREE.CanvasTexture(c), maxAniso));
  };

  const makeSafetySignTexture: MaterialRegistry['makeSafetySignTexture'] = (
    kind,
    title,
    subtitle,
    icon = 'sector'
  ) => {
    const W = 512;
    const H = 220;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d')!;

    // Industrial sign palette per ABNT NBR 7195 / ISO 7010 with refined architectural contrast
    const palette: Record<SafetySignKind, { bg: string; header: string; fg: string; badge: string }> = {
      mandatory: { bg: '#FFFFFF', header: '#1E40AF', fg: '#0F172A', badge: '#1D4ED8' },
      warning: { bg: '#FEFCE8', header: '#EAB308', fg: '#111827', badge: '#EAB308' },
      prohibition: { bg: '#FFFFFF', header: '#B91C1C', fg: '#111827', badge: '#DC2626' },
      emergency: { bg: '#15803D', header: '#166534', fg: '#FFFFFF', badge: '#FFFFFF' },
      fire: { bg: '#B91C1C', header: '#991B1B', fg: '#FFFFFF', badge: '#FFFFFF' },
      info: { bg: '#F8FAFC', header: '#0369A1', fg: '#0F172A', badge: '#0284C7' },
      sector: { bg: '#FFFFFF', header: '#4E7690', fg: '#1E293B', badge: '#4E7690' },
    };
    const pal = palette[kind];

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Crisp outer border
    ctx.strokeStyle = kind === 'emergency' || kind === 'fire' ? '#FFFFFF' : pal.header;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, W - 10, H - 10);

    // Top banner bar for Warning/Mandatory/Prohibition/Info clarity
    if (kind === 'warning' || kind === 'mandatory' || kind === 'prohibition' || kind === 'info') {
      ctx.fillStyle = pal.header;
      ctx.fillRect(10, 10, W - 20, 32);
      ctx.fillStyle = kind === 'warning' ? '#111827' : '#FFFFFF';
      ctx.font = '800 19px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const hdrTxt =
        kind === 'warning'
          ? 'ATENÇÃO · CUIDADO'
          : kind === 'mandatory'
            ? 'OBRIGATÓRIO'
            : kind === 'prohibition'
              ? 'PROIBIDO / RESTRITO'
              : 'ORIENTAÇÃO';
      ctx.fillText(hdrTxt, W / 2, 27);
    } else if (kind === 'sector') {
      ctx.fillStyle = pal.header;
      ctx.fillRect(10, 10, 14, H - 20);
    }

    // Pictogram left area
    const icX = kind === 'sector' ? 88 : 92;
    const icY = kind === 'sector' || kind === 'emergency' || kind === 'fire' ? H / 2 : 132;
    ctx.save();
    ctx.translate(icX, icY);

    if (kind === 'mandatory') {
      ctx.fillStyle = pal.badge;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      if (icon === 'epi') {
        // Hardhat + safety glasses icon
        ctx.beginPath();
        ctx.arc(0, -6, 23, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(-28, -6, 56, 6);
        ctx.strokeRect(-18, 8, 15, 11);
        ctx.strokeRect(3, 8, 15, 11);
      } else if (icon === 'footwear') {
        // Safety boot / closed shoe silhouette
        ctx.beginPath();
        ctx.moveTo(-22, -20);
        ctx.lineTo(-4, -20);
        ctx.lineTo(-2, 4);
        ctx.lineTo(24, 10);
        ctx.lineTo(26, 22);
        ctx.lineTo(-24, 22);
        ctx.closePath();
        ctx.fill();
      } else if (icon === 'gloves') {
        ctx.fillRect(-16, -20, 12, 26);
        ctx.fillRect(-16, 4, 22, 18);
        ctx.fillRect(6, -12, 10, 18);
      } else if (icon === 'tiedhair') {
        // Head profile with pulled-back bun icon
        ctx.beginPath();
        ctx.arc(-4, -2, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(20, -4, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (icon === 'poweroff') {
        // Power switch / unplugged symbol
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 4, 20, -Math.PI * 0.25, Math.PI * 1.25);
        ctx.stroke();
        ctx.fillRect(-3.5, -24, 7, 24);
      } else {
        ctx.beginPath();
        ctx.arc(-8, -18, 6, 0, Math.PI * 2);
        ctx.arc(10, -12, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-24, 4, 48, 12);
      }
    } else if (kind === 'warning') {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(50, 42);
      ctx.lineTo(-50, 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111827';
      if (icon === 'hot') {
        ctx.fillRect(-24, 24, 48, 7);
        for (let wx = -14; wx <= 14; wx += 14) {
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(wx, 18);
          ctx.quadraticCurveTo(wx - 5, 4, wx + 4, -8);
          ctx.stroke();
        }
      } else if (icon === 'cart' || icon === 'load') {
        ctx.fillRect(-16, 4, 26, 16);
        ctx.fillRect(-20, 22, 34, 5);
        ctx.beginPath();
        ctx.arc(-12, 31, 4.5, 0, Math.PI * 2);
        ctx.arc(8, 31, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (icon === 'stack') {
        ctx.fillRect(-18, -6, 36, 4);
        ctx.fillRect(-12, 4, 24, 12);
        ctx.fillRect(-14, 19, 28, 12);
      } else if (icon === 'machine') {
        ctx.beginPath();
        ctx.arc(0, 12, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(0, 12, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-4, -18, 8, 28);
        ctx.beginPath();
        ctx.arc(0, 22, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'prohibition') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111827';
      if (icon === 'restricted') {
        ctx.fillRect(-16, -20, 32, 34);
      } else if (icon === 'nosmoke') {
        ctx.fillRect(-28, 2, 46, 10);
        ctx.fillStyle = '#B45309';
        ctx.fillRect(18, 2, 10, 10);
      } else if (icon === 'noflame') {
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.quadraticCurveTo(18, 0, 8, 22);
        ctx.lineTo(-8, 22);
        ctx.quadraticCurveTo(-18, 0, 0, -24);
        ctx.fill();
      } else if (icon === 'notouch') {
        ctx.fillRect(-12, -16, 24, 28);
        ctx.fillRect(-14, -28, 5, 14);
        ctx.fillRect(-5, -31, 5, 17);
        ctx.fillRect(4, -29, 5, 15);
      } else {
        ctx.beginPath();
        ctx.arc(4, -22, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#111827';
        ctx.beginPath();
        ctx.moveTo(2, -12);
        ctx.lineTo(-6, 8);
        ctx.lineTo(14, 24);
        ctx.stroke();
      }
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-32, -32);
      ctx.lineTo(32, 32);
      ctx.stroke();
    } else if (kind === 'emergency') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-44, -44, 40, 88);
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(-20, -24, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(-22, -14);
      ctx.lineTo(-26, 12);
      ctx.lineTo(-38, 30);
      ctx.moveTo(-26, 10);
      ctx.lineTo(-10, 28);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(6, -12);
      ctx.lineTo(30, -12);
      ctx.lineTo(30, -26);
      ctx.lineTo(54, 0);
      ctx.lineTo(30, 26);
      ctx.lineTo(30, 12);
      ctx.lineTo(6, 12);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'fire') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-16, -18, 32, 62);
      ctx.fillRect(-8, -32, 16, 14);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(8, -26);
      ctx.lineTo(28, -20);
      ctx.lineTo(30, 6);
      ctx.stroke();
    } else if (kind === 'info') {
      const boxFill = icon === 'recycle' ? '#15803D' : '#0284C7';
      ctx.fillStyle = boxFill;
      ctx.beginPath();
      ctx.roundRect(-42, -42, 84, 84, 12);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#FFFFFF';
      if (icon === 'recycle') {
        // Clean recycling / waste-bin icon
        ctx.fillRect(-18, -10, 36, 32);
        ctx.fillRect(-22, -18, 44, 6);
        ctx.fillRect(-8, -25, 16, 6);
      } else if (icon === 'tidy') {
        // Checkmark & organization lines
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-22, 2);
        ctx.lineTo(-6, 18);
        ctx.lineTo(24, -16);
        ctx.stroke();
      } else {
        // Directional clearway arrows
        ctx.beginPath();
        ctx.moveTo(-24, -10);
        ctx.lineTo(6, -10);
        ctx.lineTo(6, -24);
        ctx.lineTo(30, 0);
        ctx.lineTo(6, 24);
        ctx.lineTo(6, 10);
        ctx.lineTo(-24, 10);
        ctx.closePath();
        ctx.fill();
      }
    } else if (icon === 'female' || icon === 'male') {
      const isFemale = icon === 'female';
      ctx.fillStyle = isFemale ? '#BE185D' : '#1D4ED8';
      ctx.beginPath();
      ctx.roundRect(-42, -42, 84, 84, 12);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      // Head
      ctx.beginPath();
      ctx.arc(0, -24, 9, 0, Math.PI * 2);
      ctx.fill();
      if (isFemale) {
        // Dress silhouette + legs
        ctx.beginPath();
        ctx.moveTo(-8, -11);
        ctx.lineTo(8, -11);
        ctx.lineTo(18, 17);
        ctx.lineTo(-18, 17);
        ctx.closePath();
        ctx.fill();
        // Arms
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.lineTo(-17, 7);
        ctx.moveTo(8, -8);
        ctx.lineTo(17, 7);
        ctx.stroke();
        // Legs
        ctx.fillRect(-8, 17, 5, 16);
        ctx.fillRect(3, 17, 5, 16);
      } else {
        // Male torso + arms + legs
        ctx.beginPath();
        ctx.roundRect(-12, -11, 24, 24, 5);
        ctx.fill();
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-11, -7);
        ctx.lineTo(-16, 11);
        ctx.moveTo(11, -7);
        ctx.lineTo(16, 11);
        ctx.stroke();
        ctx.fillRect(-10, 11, 7.5, 22);
        ctx.fillRect(2.5, 11, 7.5, 22);
      }
    } else {
      ctx.fillStyle = '#EAF1F5';
      ctx.strokeStyle = '#4E7690';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-36, -36, 72, 72, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4E7690';
      ctx.font = '800 26px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SETOR', 0, 2);
    }
    ctx.restore();

    const textX = 168;
    const textMaxW = W - textX - 24;
    const titleY = subtitle ? icY - 13 : icY + 2;
    ctx.fillStyle = pal.fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const baseSize = title.length > 26 ? 26 : title.length > 20 ? 30 : title.length > 14 ? 34 : 38;
    ctx.font = `800 ${baseSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText(title, textX, titleY, textMaxW);

    if (subtitle) {
      ctx.fillStyle = kind === 'emergency' || kind === 'fire' ? '#F1F5F9' : '#475569';
      ctx.font = '600 20px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(subtitle, textX, icY + 23, textMaxW);
    }

    return trackTex(configureColorTexture(new THREE.CanvasTexture(c), maxAniso));
  };

  const makeMainLogoTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    const brandColor = '#4E7690';
    const borderBlue = '#789BAE';

    // Crisp white architectural sign panel with subtle brand blue-gray frame
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = borderBlue;
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 1000, 488);

    // 1. Four-petal heart clover flower emblem centered at top (512, 114)
    ctx.save();
    ctx.translate(512, 112);
    ctx.strokeStyle = brandColor;
    ctx.lineWidth = 5.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(Math.PI / 4 + (i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(-24, -22, -34, -52, -16, -64);
      ctx.bezierCurveTo(-5, -71, -1, -60, 0, -52);
      ctx.bezierCurveTo(1, -60, 5, -71, 16, -64);
      ctx.bezierCurveTo(34, -52, 24, -22, 0, -4);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 2. "inside" in classic serif lowercase
    ctx.fillStyle = brandColor;
    ctx.font = '500 132px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('inside', 512, 276);

    // 3. "e c o b a g" spaced sans-serif lowercase below
    ctx.font = '500 44px "Plus Jakarta Sans", Arial, sans-serif';
    const ecobagLetters = ['e', 'c', 'o', 'b', 'a', 'g'];
    const letterStep = 44;
    const startX = 512 - ((ecobagLetters.length - 1) * letterStep) / 2;
    ecobagLetters.forEach((ch, idx) => {
      ctx.fillText(ch, startX + idx * letterStep, 330);
    });

    // 4. Horizontal line + center heart outline + horizontal line
    ctx.strokeStyle = brandColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(312, 370);
    ctx.lineTo(474, 370);
    ctx.moveTo(550, 370);
    ctx.lineTo(712, 370);
    ctx.stroke();

    // Small outline heart at (512, 372)
    ctx.save();
    ctx.translate(512, 374);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-18, -2, -20, -16, -9, -18);
    ctx.bezierCurveTo(-3, -19, 0, -13, 0, -9);
    ctx.bezierCurveTo(0, -13, 3, -19, 9, -18);
    ctx.bezierCurveTo(20, -16, 18, -2, 0, 11);
    ctx.stroke();
    ctx.restore();

    // 5. Slogan: "Sua ideia, sem limites."
    ctx.fillStyle = brandColor;
    ctx.font = '400 38px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sua ideia, sem limites.', 512, 434);

    return trackTex(configureColorTexture(new THREE.CanvasTexture(c), maxAniso));
  };

  return {
    textures,
    materials,
    brandBlue: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7295a8,
        roughness: 0.44,
        metalness: 0.2,
      })
    ),
    brandBlueDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4c6b7e,
        roughness: 0.4,
        metalness: 0.3,
      })
    ),
    wallExteriorWhite: trackMat(
      new THREE.MeshStandardMaterial({
        map: wallTex,
        color: 0xf4f6f8,
        roughness: 0.72,
        metalness: 0.03,
      })
    ),
    wallInteriorWhite: trackMat(
      new THREE.MeshStandardMaterial({
        map: wallTex,
        color: 0xf9fafb,
        roughness: 0.76,
        metalness: 0.02,
      })
    ),
    wallCutCap: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c7787,
        roughness: 0.55,
        metalness: 0.12,
      })
    ),
    floorConcrete: trackMat(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.52,
        metalness: 0.08,
      })
    ),
    bathroomTile: trackMat(
      new THREE.MeshStandardMaterial({
        map: tileTex,
        roughness: 0.34,
        metalness: 0.04,
      })
    ),
    sidewalkConcrete: trackMat(
      new THREE.MeshStandardMaterial({
        map: sideTex,
        roughness: 0.86,
        metalness: 0.02,
      })
    ),
    asphalt: trackMat(
      new THREE.MeshStandardMaterial({
        map: aspTex,
        roughness: 0.9,
        metalness: 0.04,
      })
    ),
    grass: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7ea377,
        roughness: 0.94,
        metalness: 0.0,
      })
    ),
    soil: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x67523e,
        roughness: 0.96,
        metalness: 0.0,
      })
    ),
    steelDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x353e47,
        roughness: 0.38,
        metalness: 0.7,
      })
    ),
    steelBrushed: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xbac4cd,
        roughness: 0.24,
        metalness: 0.9,
        anisotropy: 0.7,
      })
    ),
    chrome: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe6ecf0,
        roughness: 0.12,
        metalness: 0.96,
        clearcoat: 0.5,
      })
    ),
    aluminum: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc2cbd2,
        roughness: 0.32,
        metalness: 0.82,
      })
    ),
    glass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd6e9f2,
        roughness: 0.08,
        metalness: 0.0,
        transmission: isSoftwareGl ? 0 : 0.75,
        transparent: true,
        opacity: isSoftwareGl ? 0.38 : 0.92,
        ior: 1.5,
        thickness: 0.1,
      })
    ),
    woodLight: trackMat(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.58,
        metalness: 0.04,
      })
    ),
    woodPallet: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc4a474,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    fabricCotton: trackMat(
      new THREE.MeshStandardMaterial({
        map: cottonTex,
        roughness: 0.94,
        metalness: 0.0,
      })
    ),
    fabricBlue: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7295a8,
        roughness: 0.9,
        metalness: 0.0,
      })
    ),
    fabricWhite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf5f5f3,
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    fabricCharcoal: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4b5560,
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    cardboard: trackMat(
      new THREE.MeshStandardMaterial({
        map: cardTex,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    ceramic: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfafafa,
        roughness: 0.16,
        metalness: 0.04,
      })
    ),
    plasticWhite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xeef2f5,
        roughness: 0.4,
        metalness: 0.04,
      })
    ),
    plasticBlue: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x658a9f,
        roughness: 0.46,
        metalness: 0.08,
      })
    ),
    plasticDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2c333a,
        roughness: 0.5,
        metalness: 0.08,
      })
    ),
    safetyRed: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc92a2a,
        roughness: 0.34,
        metalness: 0.28,
      })
    ),
    rubber: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22262a,
        roughness: 0.94,
        metalness: 0.02,
      })
    ),
    roofMetal: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd6dde3,
        roughness: 0.42,
        metalness: 0.55,
      })
    ),
    skylightGlass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdfeef6,
        roughness: 0.15,
        metalness: 0.0,
        transparent: true,
        opacity: 0.55,
      })
    ),
    emissiveLed: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xf4f9ff,
        emissiveIntensity: 0.92,
        roughness: 0.25,
      })
    ),
    emissiveWarmLight: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff3d6,
        emissive: 0xffe4ad,
        emissiveIntensity: 1.1,
        roughness: 0.2,
      })
    ),
    stallPartition: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7b756e,
        roughness: 0.62,
        metalness: 0.08,
      })
    ),
    industrialGateMetal: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x627785,
        roughness: 0.34,
        metalness: 0.74,
      })
    ),
    quarantineStripe: trackMat(
      new THREE.MeshStandardMaterial({
        map: qTex,
        roughness: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    ),
    waterJug: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x99d2f2,
        roughness: 0.12,
        metalness: 0.0,
        transparent: true,
        opacity: 0.68,
      })
    ),
    screenMonitor: trackMat(
      new THREE.MeshStandardMaterial({
        map: scrTex,
        emissive: 0x9fb8c7,
        emissiveMap: scrTex,
        emissiveIntensity: 0.4,
        roughness: 0.24,
      })
    ),
    partitionGlass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbe9f0,
        roughness: 0.1,
        metalness: 0.05,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    ),
    makeSignTexture,
    makeSafetySignTexture,
    makeMainLogoTexture,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
