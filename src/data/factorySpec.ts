export type ViewMode = 'external' | 'internal' | 'top';
export type WallMode = 'full' | 'cutaway' | 'hidden';

export type SectorId =
  | 'fachada'
  | '01-almoxarifado'
  | '02-picking'
  | '03-costura'
  | '04-personalizacao'
  | '05-embalagem'
  | '06-escritorio'
  | '07-banheiro'
  | '08-cozinha';

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export interface SectorInfo {
  id: SectorId;
  code: string;
  name: string;
  shortLabel: string;
  floorColor: string;
  summary: string;
  equipment: string[];
  bounds: {
    x: number;
    z: number;
    width: number;
    depth: number;
  };
  camera: CameraPreset;
}

export const FACTORY_DIMENSIONS = {
  width: 14.6, // X: -7.3 to +7.3
  depth: 11.8, // Z: -5.9 to +5.9
  wallHeight: 3.35,
  cutawayHeight: 1.08,
  exteriorWallThickness: 0.22,
  interiorWallThickness: 0.16,
  roofPeakHeight: 4.35,
} as const;

export const VIEW_PRESETS: Record<ViewMode, CameraPreset> = {
  external: {
    position: [17.4, 9.0, 13.8],
    target: [0.9, 1.4, 0.3],
  },
  internal: {
    position: [10.8, 8.8, 10.0],
    target: [-0.3, 0.72, 0.15],
  },
  top: {
    position: [0.0, 19.2, 0.01],
    target: [0.0, 0.0, 0.0],
  },
};

export const SECTORS: SectorInfo[] = [
  {
    id: 'fachada',
    code: 'EXT',
    name: 'Fachada & Área Externa',
    shortLabel: 'Fachada',
    floorColor: '#789BAE',
    summary:
      'Fachada industrial contemporânea em azul acinzentado (#789BAE) e branco, placa principal com logotipo Inside Ecobag na frente, marquise com portão industrial metálico, calçada acessível, paisagismo e iluminação externa.',
    equipment: [
      'Placa Principal Inside Ecobag (Fachada Frontal)',
      'Portão Industrial Metálico Principal',
      'Janelas de Vidro Temperado',
      'Calçada e Pátio Pavimentado',
      'Iluminação Externa e Paisagismo',
    ],
    bounds: { x: 0, z: 0, width: 14.6, depth: 11.8 },
    camera: VIEW_PRESETS.external,
  },
  {
    id: '01-almoxarifado',
    code: '01',
    name: '01 · Almoxarifado',
    shortLabel: '01 Almoxarifado',
    floorColor: '#DCE4EA',
    summary:
      'Estocagem organizada de rolos de algodão, linhas e aviamentos em 9 estantes industriais (A1–A9) com corredores amplos para circulação, área de quarentena e carrinhos de transporte.',
    equipment: [
      '9 Estantes Industriais (A1–A9) com Corredores Amplos',
      'Rolos de Algodão, Linhas e Aviamentos',
      'Área de Quarentena Demarcada',
      'Carrinhos de Transporte de Caixas e Materiais',
    ],
    bounds: { x: -5.25, z: 1.9, width: 3.9, depth: 7.7 },
    camera: {
      position: [-0.8, 4.3, 7.2],
      target: [-5.25, 0.9, 1.9],
    },
  },
  {
    id: '02-picking',
    code: '02',
    name: '02 · Picking',
    shortLabel: '02 Picking',
    floorColor: '#DCE8DF',
    summary:
      'Estação aberta e integrada à circulação para separação, pesagem e etiquetagem de kits de matéria-prima, com carrinho de transporte de caixas próximo.',
    equipment: [
      'Bancada de Separação e Conferência',
      'Caixas Organizadoras e Kits Separados',
      'Balança Digital e Etiquetadora',
      'Carrinhos de Transporte de Caixas',
    ],
    bounds: { x: -1.4, z: 0.65, width: 2.8, depth: 2.5 },
    camera: {
      position: [0.1, 3.4, 3.8],
      target: [-1.4, 0.8, 0.65],
    },
  },
  {
    id: '03-costura',
    code: '03',
    name: '03 · Costura',
    shortLabel: '03 Costura',
    floorColor: '#EFE6D9',
    summary:
      'Linha de confecção organizada com exatamente duas máquinas de costura industriais alinhadas, duas cadeiras ergonômicas e bancada de apoio para ecobags prontas aguardando personalização.',
    equipment: [
      '2 Máquinas de Costura Industriais',
      '2 Cadeiras Ergonômicas de Trabalho',
      'Bancada de Apoio com Ecobags Prontas',
      'Cones de Linha e Peças em Montagem',
    ],
    bounds: { x: 0.15, z: 4.6, width: 5.8, depth: 2.4 },
    camera: {
      position: [0.15, 3.5, 8.2],
      target: [0.15, 0.8, 4.6],
    },
  },
  {
    id: '04-personalizacao',
    code: '04',
    name: '04 · Personalização',
    shortLabel: '04 Personalização',
    floorColor: '#ECE1E4',
    summary:
      'Setor de estamparia e acabamento visual com prensa térmica industrial, impressora de transfer/sublimação, computador de controle e bancada dedicada.',
    equipment: [
      'Prensa Térmica Industrial',
      'Computador de Criação / Impressão',
      'Equipamento de Transfer / Estamparia',
      'Bancada de Trabalho e Cadeira',
    ],
    bounds: { x: 5.2, z: 4.55, width: 3.9, depth: 2.5 },
    camera: {
      position: [5.2, 3.3, 8.0],
      target: [5.2, 0.85, 4.6],
    },
  },
  {
    id: '05-embalagem',
    code: '05',
    name: '05 · Embalagem',
    shortLabel: '05 Embalagem',
    floorColor: '#E1E9EC',
    summary:
      'Etapa final da produção com bancada ampla de conferência, caixas de papelão, coleta seletiva (Resíduos) e saída direta pelo portão industrial.',
    equipment: [
      'Bancada Ampla de Embalagem',
      'Caixas de Papelão e Fita / Insumos',
      'Estação de Coleta Seletiva (Resíduos)',
    ],
    bounds: { x: 2.85, z: 0.9, width: 4.8, depth: 3.1 },
    camera: {
      position: [3.1, 3.8, 4.7],
      target: [2.85, 0.85, 0.9],
    },
  },
  {
    id: '06-escritorio',
    code: '06',
    name: '06 · Escritório',
    shortLabel: '06 Escritório',
    floorColor: '#DFE7EC',
    summary:
      'Área administrativa envidraçada com acesso pelo corredor central, equipada com mesa de trabalho, computador, cadeira giratória e armário vertical para documentos.',
    equipment: [
      'Mesa Administrativa',
      'Computador Completo',
      'Cadeira Giratória',
      'Armário para Documentos',
    ],
    bounds: { x: 4.95, z: -3.72, width: 4.5, depth: 4.2 },
    camera: {
      position: [2.2, 3.6, 0.0],
      target: [5.1, 0.85, -3.8],
    },
  },
  {
    id: '07-banheiro',
    code: '07',
    name: '07 · Banheiros',
    shortLabel: '07 Banheiros',
    floorColor: '#EAECEE',
    summary:
      'Dois conjuntos sanitários com divisórias laterais formando cabines individuais (1 privada por divisão), pias de apoio, lixeiras, dispenser de sabonete líquido e suporte de papel-toalha.',
    equipment: [
      'Divisórias em Cabines Individuais',
      '1 Privada por Divisão',
      'Pias com Torneira e Espelho',
      'Lixeira, Sabonete Líquido e Papel-Toalha',
    ],
    bounds: { x: -3.8, z: -3.9, width: 6.8, depth: 3.8 },
    camera: {
      position: [-3.8, 5.1, 0.3],
      target: [-3.8, 0.8, -3.95],
    },
  },
  {
    id: '08-cozinha',
    code: '08',
    name: '08 · Cozinha',
    shortLabel: '08 Cozinha',
    floorColor: '#EBECE8',
    summary:
      'Pequeno espaço funcional aberto no fundo do corredor central, contendo exclusivamente uma pia e um bebedouro de água.',
    equipment: [
      'Uma Pia com Torneira',
      'Um Bebedouro de Água (Galão)',
    ],
    bounds: { x: 1.18, z: -5.05, width: 2.8, depth: 1.55 },
    camera: {
      position: [1.18, 3.0, -1.5],
      target: [1.18, 0.85, -5.15],
    },
  },
];
