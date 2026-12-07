import * as THREE from 'three';
import { CharacterRig } from './characters';
import { DeliveryTruckHandles } from './equipment';

export type WorkerId =
  | 'seamstress-1'
  | 'seamstress-2'
  | 'stock-worker'
  | 'press-worker'
  | 'owner';

export interface StallDoorController {
  getAngle: () => number;
  setAngle: (rad: number) => void;
}

export interface SimulationActors {
  characters: Record<WorkerId, CharacterRig>;
  activeCart: THREE.Object3D;
  cartBoxes: THREE.Object3D[];
  heatPressUpperArm: THREE.Object3D | null;
  buttonPressLever: THREE.Object3D | null;
  sewingWheels: [THREE.Object3D | null, THREE.Object3D | null];
  truck: DeliveryTruckHandles;
  deliveryDriver: CharacterRig;
  stagingBoxes: THREE.Mesh[];
  stallDoors: {
    bath1S1: StallDoorController;
    bath1S2: StallDoorController;
    bath2S1: StallDoorController;
    bath2S2: StallDoorController;
  };
}

export interface FactorySimulation {
  update: (delta: number) => void;
  getTimeLabel: () => string;
  getPhaseLabel: () => string;
  isDeliveryActive: () => boolean;
}

type NodeId =
  | 'almox_n_west'
  | 'almox_n_mid'
  | 'bath1_outside'
  | 'bath1_door'
  | 'bath1_entry'
  | 'bath1_hall_s'
  | 'bath1_hall_n'
  | 'bath1_stall1_front'
  | 'bath1_stall1_in'
  | 'bath1_stall2_front'
  | 'bath1_stall2_in'
  | 'bath1_sink1_soap'
  | 'bath1_sink1_wash'
  | 'bath1_sink1_towel'
  | 'bath1_sink2_soap'
  | 'bath1_sink2_wash'
  | 'bath1_sink2_towel'
  | 'corr_nw'
  | 'bath2_outside'
  | 'bath2_door'
  | 'bath2_entry'
  | 'bath2_hall_s'
  | 'bath2_hall_n'
  | 'bath2_stall1_front'
  | 'bath2_stall1_in'
  | 'bath2_stall2_front'
  | 'bath2_stall2_in'
  | 'bath2_sink1_soap'
  | 'bath2_sink1_wash'
  | 'bath2_sink1_towel'
  | 'bath2_sink2_soap'
  | 'bath2_sink2_wash'
  | 'bath2_sink2_towel'
  | 'corr_center_n'
  | 'corr_cozinha_mid'
  | 'office_door'
  | 'office_inside'
  | 'office_cabinet'
  | 'office_chair_approach'
  | 'office_seat'
  | 'cozinha_approach'
  | 'cozinha_cooler'
  | 'cozinha_sink'
  | 'almox_a1_a4'
  | 'almox_a2_a5'
  | 'almox_a6_work'
  | 'almox_a7_a8'
  | 'almox_a8_a9'
  | 'almox_south_l'
  | 'almox_south_r'
  | 'almox_cart_approach'
  | 'almox_east_n'
  | 'almox_cross2_e'
  | 'almox_east_s'
  | 'picking_nw'
  | 'picking_north'
  | 'picking_ne'
  | 'picking_east'
  | 'picking_se'
  | 'picking_south'
  | 'picking_sw_open'
  | 'corridor_mid_n'
  | 'corridor_mid_s'
  | 'embalagem_north'
  | 'embalagem_ne'
  | 'embalagem_east'
  | 'embalagem_se'
  | 'embalagem_south'
  | 'embalagem_sw'
  | 'waste_station'
  | 'break_spot'
  | 'owner_obs_emb'
  | 'owner_obs_pick'
  | 'owner_obs_prod'
  | 'owner_obs_pers'
  | 'prod_west'
  | 'prod_c1_n'
  | 'prod_c1'
  | 'prod_c2'
  | 'prod_c3'
  | 'prod_pers'
  | 'prod_pers_front'
  | 'costura_front_1'
  | 'costura_chat_w'
  | 'costura_chat_e'
  | 'costura_front_m'
  | 'costura_front_2'
  | 'costura_pickup'
  | 'sew1_lane'
  | 'sew1_side'
  | 'sew1_seat'
  | 'sew2_lane'
  | 'sew2_side'
  | 'sew2_seat'
  | 'pers_entry'
  | 'pers_behind_chair'
  | 'pers_printer'
  | 'pers_press'
  | 'pers_button'
  | 'gate_in'
  | 'gate_out'
  | 'ext_plaza'
  | 'ext_talk_spot'
  | 'ext_unload_truck'
  | 'ext_staging_spot'
  | 'ext_cart_load_spot'
  | 'ext_lane_1'
  | 'ext_lane_2'
  | 'ext_offsite_0'
  | 'ext_offsite_1'
  | 'ext_offsite_2'
  | 'ext_offsite_3'
  | 'ext_offsite_4'
  | 'ext_offsite_5';

interface NavNode {
  x: number;
  z: number;
}

interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  ignoreForWorker?: WorkerId;
  ignoreInsideStall?: 'b1s1' | 'b1s2' | 'b2s1' | 'b2s2';
}

// Exact waypoints matched millimeter-for-millimeter to the 14.6m x 11.8m compacted layout
const NODES: Record<NodeId, NavNode> = {
  // North corridor & Banheiro 1 (X: -7.3..-3.8, Z: -5.9..-1.95)
  almox_n_west: { x: -5.99, z: -1.35 },
  almox_n_mid: { x: -4.53, z: -1.35 },
  bath1_outside: { x: -4.45, z: -1.35 },
  bath1_door: { x: -4.45, z: -2.02 },
  bath1_entry: { x: -4.72, z: -2.55 },
  bath1_hall_s: { x: -5.95, z: -3.05 },
  bath1_hall_n: { x: -5.95, z: -4.9 },
  bath1_stall1_front: { x: -5.58, z: -4.9 },
  bath1_stall1_in: { x: -4.68, z: -4.9 },
  bath1_stall2_front: { x: -5.58, z: -3.7 },
  bath1_stall2_in: { x: -4.68, z: -3.7 },
  bath1_sink1_soap: { x: -6.48, z: -5.08 },
  bath1_sink1_wash: { x: -6.46, z: -4.65 },
  bath1_sink1_towel: { x: -6.48, z: -4.2 },
  bath1_sink2_soap: { x: -6.48, z: -3.3 },
  bath1_sink2_wash: { x: -6.46, z: -2.85 },
  bath1_sink2_towel: { x: -6.48, z: -2.4 },

  // Banheiro 2 (X: -3.8..-0.3, Z: -5.9..-1.95)
  corr_nw: { x: -2.85, z: -1.35 },
  bath2_outside: { x: -0.95, z: -1.35 },
  bath2_door: { x: -0.95, z: -2.02 },
  bath2_entry: { x: -1.22, z: -2.55 },
  bath2_hall_s: { x: -2.45, z: -3.05 },
  bath2_hall_n: { x: -2.45, z: -4.9 },
  bath2_stall1_front: { x: -2.08, z: -4.9 },
  bath2_stall1_in: { x: -1.18, z: -4.9 },
  bath2_stall2_front: { x: -2.08, z: -3.7 },
  bath2_stall2_in: { x: -1.18, z: -3.7 },
  bath2_sink1_soap: { x: -3.0, z: -5.08 },
  bath2_sink1_wash: { x: -2.98, z: -4.65 },
  bath2_sink1_towel: { x: -3.0, z: -4.2 },
  bath2_sink2_soap: { x: -3.0, z: -3.3 },
  bath2_sink2_wash: { x: -2.98, z: -2.85 },
  bath2_sink2_towel: { x: -3.0, z: -2.4 },

  // Cozinha & Escritório
  corr_center_n: { x: 1.15, z: -1.35 },
  corr_cozinha_mid: { x: 1.15, z: -2.55 },
  cozinha_approach: { x: 1.15, z: -4.25 },
  cozinha_cooler: { x: 1.65, z: -4.95 },
  cozinha_sink: { x: 0.55, z: -4.85 },

  office_door: { x: 2.65, z: -2.55 },
  office_inside: { x: 3.72, z: -2.75 },
  office_cabinet: { x: 6.22, z: -3.05 },
  office_chair_approach: { x: 4.15, z: -3.72 },
  office_seat: { x: 4.95, z: -4.02 },

  // Almoxarifado aisles (clear of all 9 racks & parked cart)
  almox_a1_a4: { x: -5.99, z: 0.63 },
  almox_a2_a5: { x: -4.53, z: 0.63 },
  almox_a6_work: { x: -4.53, z: 1.55 },
  almox_a7_a8: { x: -5.99, z: 2.45 },
  almox_a8_a9: { x: -4.53, z: 2.45 },
  almox_south_l: { x: -5.99, z: 4.28 },
  almox_south_r: { x: -4.53, z: 4.28 },
  almox_cart_approach: { x: -2.68, z: 4.65 },
  almox_east_n: { x: -2.85, z: 0.63 },
  almox_cross2_e: { x: -2.85, z: 2.45 },
  almox_east_s: { x: -2.85, z: 3.35 },

  // Picking perimeter (Bench at -1.35, 0.55)
  picking_nw: { x: -2.85, z: -0.28 },
  picking_north: { x: -1.35, z: -0.28 },
  picking_ne: { x: -0.05, z: -0.28 },
  picking_east: { x: -0.05, z: 0.63 },
  picking_se: { x: -0.05, z: 1.55 },
  picking_south: { x: -1.35, z: 1.55 },
  picking_sw_open: { x: -2.65, z: 1.55 },

  // Embalagem perimeter (Bench at 2.75, 0.95; static cart at 0.95, 0.95)
  corridor_mid_n: { x: 0.24, z: -0.32 },
  corridor_mid_s: { x: 0.24, z: 2.15 },
  embalagem_north: { x: 2.65, z: -0.28 },
  embalagem_ne: { x: 4.65, z: -0.28 },
  embalagem_east: { x: 4.65, z: 0.95 },
  embalagem_se: { x: 4.65, z: 2.25 },
  embalagem_south: { x: 2.65, z: 2.25 },
  embalagem_sw: { x: 1.55, z: 2.25 },
  waste_station: { x: 6.38, z: -0.1 },
  break_spot: { x: 5.55, z: 2.25 },

  // Dedicated owner inspection nodes offset cleanly from stock-worker paths
  owner_obs_emb: { x: 2.05, z: -0.78 },
  owner_obs_pick: { x: -1.9, z: -0.78 },
  owner_obs_prod: { x: 0.1, z: 2.95 },
  owner_obs_pers: { x: 4.35, z: 2.95 },

  // Main East-West Production Corridor (Z = 3.35)
  prod_west: { x: -2.85, z: 3.35 },
  prod_c1_n: { x: -0.05, z: 2.68 },
  prod_c1: { x: -0.95, z: 3.35 },
  prod_c2: { x: 0.85, z: 3.35 },
  prod_c3: { x: 2.65, z: 3.35 },
  prod_pers: { x: 3.6, z: 3.35 },
  prod_pers_front: { x: 5.25, z: 3.35 },

  // Costura internal aisle, chat & ready-ecobag pickup bench
  costura_front_1: { x: -2.72, z: 3.82 },
  costura_chat_w: { x: -1.35, z: 3.82 },
  costura_chat_e: { x: -0.55, z: 3.82 },
  costura_front_m: { x: -0.45, z: 3.82 },
  costura_front_2: { x: 1.25, z: 3.82 },
  costura_pickup: { x: 2.05, z: 3.82 },
  sew1_lane: { x: -2.72, z: 5.18 },
  sew1_side: { x: -2.18, z: 5.18 },
  sew1_seat: { x: -1.65, z: 5.18 },
  sew2_lane: { x: 1.25, z: 5.18 },
  sew2_side: { x: 0.78, z: 5.18 },
  sew2_seat: { x: 0.3, z: 5.18 },

  // Personalização stations (Bench at 5.26, 4.25; Printer 4.76, Heat Press 5.68, Button Press 6.60)
  pers_entry: { x: 3.0, z: 5.15 },
  pers_behind_chair: { x: 4.3, z: 5.22 },
  pers_printer: { x: 4.76, z: 5.05 },
  pers_press: { x: 5.68, z: 5.05 },
  pers_button: { x: 6.6, z: 5.05 },

  // Main Gate & Exterior Truck Loading Yard
  gate_in: { x: 6.55, z: 2.1 },
  gate_out: { x: 8.6, z: 2.1 },
  ext_plaza: { x: 10.0, z: 2.1 },
  ext_cart_load_spot: { x: 11.2, z: 2.7 },
  ext_staging_spot: { x: 11.28, z: 3.35 },
  ext_talk_spot: { x: 12.35, z: 2.95 },
  ext_unload_truck: { x: 12.55, z: 2.65 },
  ext_lane_1: { x: 10.15, z: 4.85 },
  ext_lane_2: { x: 10.15, z: 8.2 },
  ext_offsite_0: { x: 9.4, z: 12.6 },
  ext_offsite_1: { x: 10.1, z: 12.8 },
  ext_offsite_2: { x: 10.8, z: 12.6 },
  ext_offsite_3: { x: 9.6, z: 13.3 },
  ext_offsite_4: { x: 10.4, z: 13.4 },
  ext_offsite_5: { x: 11.2, z: 13.3 },
};

const EDGE_LIST: [NodeId, NodeId][] = [
  // North corridor & Banheiro 1
  ['almox_n_west', 'almox_n_mid'],
  ['almox_n_mid', 'bath1_outside'],
  ['bath1_outside', 'bath1_door'],
  ['bath1_door', 'bath1_entry'],
  ['bath1_entry', 'bath1_hall_s'],
  ['bath1_hall_s', 'bath1_hall_n'],
  ['bath1_hall_s', 'bath1_stall2_front'],
  ['bath1_stall2_front', 'bath1_stall2_in'],
  ['bath1_hall_n', 'bath1_stall1_front'],
  ['bath1_stall1_front', 'bath1_stall1_in'],
  ['bath1_hall_n', 'bath1_sink1_soap'],
  ['bath1_hall_n', 'bath1_sink1_wash'],
  ['bath1_sink1_soap', 'bath1_sink1_wash'],
  ['bath1_sink1_wash', 'bath1_sink1_towel'],
  ['bath1_sink1_towel', 'bath1_hall_n'],
  ['bath1_hall_s', 'bath1_sink2_soap'],
  ['bath1_hall_s', 'bath1_sink2_wash'],
  ['bath1_sink2_soap', 'bath1_sink2_wash'],
  ['bath1_sink2_wash', 'bath1_sink2_towel'],
  ['bath1_sink2_towel', 'bath1_hall_s'],
  ['bath1_sink2_towel', 'bath1_entry'],

  // North corridor & Banheiro 2
  ['bath1_outside', 'corr_nw'],
  ['corr_nw', 'bath2_outside'],
  ['bath2_outside', 'bath2_door'],
  ['bath2_door', 'bath2_entry'],
  ['bath2_entry', 'bath2_hall_s'],
  ['bath2_hall_s', 'bath2_hall_n'],
  ['bath2_hall_s', 'bath2_stall2_front'],
  ['bath2_stall2_front', 'bath2_stall2_in'],
  ['bath2_hall_n', 'bath2_stall1_front'],
  ['bath2_stall1_front', 'bath2_stall1_in'],
  ['bath2_hall_n', 'bath2_sink1_soap'],
  ['bath2_hall_n', 'bath2_sink1_wash'],
  ['bath2_sink1_soap', 'bath2_sink1_wash'],
  ['bath2_sink1_wash', 'bath2_sink1_towel'],
  ['bath2_sink1_towel', 'bath2_hall_n'],
  ['bath2_hall_s', 'bath2_sink2_soap'],
  ['bath2_hall_s', 'bath2_sink2_wash'],
  ['bath2_sink2_soap', 'bath2_sink2_wash'],
  ['bath2_sink2_wash', 'bath2_sink2_towel'],
  ['bath2_sink2_towel', 'bath2_hall_s'],
  ['bath2_sink2_towel', 'bath2_entry'],

  // Cozinha & Escritório
  ['bath2_outside', 'corr_center_n'],
  ['corr_center_n', 'corr_cozinha_mid'],
  ['corr_cozinha_mid', 'cozinha_approach'],
  ['cozinha_approach', 'cozinha_cooler'],
  ['cozinha_approach', 'cozinha_sink'],
  ['cozinha_cooler', 'cozinha_sink'],
  ['corr_cozinha_mid', 'office_door'],
  ['office_door', 'office_inside'],
  ['office_inside', 'office_cabinet'],
  ['office_inside', 'office_chair_approach'],
  ['office_chair_approach', 'office_seat'],

  // Almoxarifado internal aisles
  ['almox_n_west', 'almox_a1_a4'],
  ['almox_a1_a4', 'almox_a7_a8'],
  ['almox_a7_a8', 'almox_south_l'],
  ['almox_n_mid', 'almox_a2_a5'],
  ['almox_a2_a5', 'almox_a6_work'],
  ['almox_a6_work', 'almox_a8_a9'],
  ['almox_a8_a9', 'almox_south_r'],
  ['almox_a1_a4', 'almox_a2_a5'],
  ['almox_a7_a8', 'almox_a8_a9'],
  ['almox_south_l', 'almox_south_r'],
  ['almox_south_r', 'almox_cart_approach'],
  ['almox_cart_approach', 'almox_east_s'],

  // East edge of Almoxarifado
  ['corr_nw', 'picking_nw'],
  ['picking_nw', 'almox_east_n'],
  ['almox_a2_a5', 'almox_east_n'],
  ['almox_a8_a9', 'almox_cross2_e'],
  ['almox_east_n', 'almox_cross2_e'],
  ['almox_cross2_e', 'almox_east_s'],
  ['almox_east_s', 'prod_west'],

  // Picking perimeter
  ['picking_nw', 'picking_north'],
  ['picking_north', 'owner_obs_pick'],
  ['owner_obs_pick', 'bath2_outside'],
  ['picking_north', 'picking_ne'],
  ['picking_ne', 'corridor_mid_n'],
  ['picking_ne', 'picking_east'],
  ['picking_east', 'picking_se'],
  ['picking_se', 'picking_south'],
  ['picking_se', 'corridor_mid_s'],
  ['picking_south', 'picking_sw_open'],
  ['picking_sw_open', 'almox_east_s'],
  ['picking_sw_open', 'prod_west'],
  ['picking_se', 'prod_c1_n'],
  ['corridor_mid_s', 'prod_c1_n'],
  ['corridor_mid_s', 'prod_c2'],
  ['corridor_mid_s', 'embalagem_sw'],
  ['prod_c1_n', 'prod_c1'],
  ['prod_c1_n', 'prod_c2'],
  ['prod_c1_n', 'owner_obs_prod'],
  ['owner_obs_prod', 'prod_c2'],

  // Embalagem perimeter
  ['corridor_mid_n', 'corr_center_n'],
  ['corridor_mid_n', 'embalagem_north'],
  ['embalagem_north', 'owner_obs_emb'],
  ['owner_obs_emb', 'corr_center_n'],
  ['embalagem_north', 'embalagem_ne'],
  ['embalagem_ne', 'embalagem_east'],
  ['embalagem_east', 'waste_station'],
  ['embalagem_east', 'embalagem_se'],
  ['embalagem_se', 'embalagem_south'],
  ['embalagem_south', 'embalagem_sw'],
  ['embalagem_sw', 'prod_c2'],
  ['embalagem_sw', 'prod_c3'],
  ['embalagem_south', 'prod_c3'],
  ['embalagem_se', 'break_spot'],
  ['embalagem_east', 'break_spot'],
  ['break_spot', 'prod_pers_front'],
  ['prod_pers', 'owner_obs_pers'],
  ['owner_obs_pers', 'prod_pers_front'],

  // Main Gate & Exterior truck yard / pedestrian paths
  ['embalagem_se', 'gate_in'],
  ['embalagem_east', 'gate_in'],
  ['break_spot', 'gate_in'],
  ['gate_in', 'gate_out'],
  ['gate_out', 'ext_plaza'],
  ['ext_plaza', 'ext_cart_load_spot'],
  ['ext_cart_load_spot', 'ext_staging_spot'],
  ['ext_cart_load_spot', 'ext_talk_spot'],
  ['ext_staging_spot', 'ext_talk_spot'],
  ['ext_staging_spot', 'ext_unload_truck'],
  ['ext_talk_spot', 'ext_unload_truck'],
  ['ext_plaza', 'ext_lane_1'],
  ['ext_lane_1', 'ext_lane_2'],
  ['ext_lane_2', 'ext_offsite_0'],
  ['ext_lane_2', 'ext_offsite_1'],
  ['ext_lane_2', 'ext_offsite_2'],
  ['ext_lane_2', 'ext_offsite_3'],
  ['ext_lane_2', 'ext_offsite_4'],
  ['ext_lane_2', 'ext_offsite_5'],

  // Production corridor
  ['prod_west', 'prod_c1'],
  ['prod_c1', 'prod_c2'],
  ['prod_c2', 'prod_c3'],
  ['prod_c3', 'prod_pers'],
  ['prod_pers', 'prod_pers_front'],

  // Costura internal aisle & 2 sewing seats
  ['prod_west', 'costura_front_1'],
  ['costura_front_1', 'costura_chat_w'],
  ['costura_chat_w', 'costura_chat_e'],
  ['costura_chat_e', 'costura_front_m'],
  ['costura_front_m', 'prod_c1'],
  ['costura_front_m', 'prod_c1_n'],
  ['costura_front_m', 'costura_front_2'],
  ['costura_front_2', 'costura_pickup'],
  ['costura_pickup', 'prod_c3'],
  ['costura_front_1', 'sew1_lane'],
  ['sew1_lane', 'sew1_side'],
  ['sew1_side', 'sew1_seat'],
  ['costura_front_2', 'sew2_lane'],
  ['sew2_lane', 'sew2_side'],
  ['sew2_side', 'sew2_seat'],

  // Personalização
  ['prod_pers', 'pers_entry'],
  ['costura_pickup', 'pers_entry'],
  ['pers_entry', 'pers_behind_chair'],
  ['pers_behind_chair', 'pers_printer'],
  ['pers_printer', 'pers_press'],
  ['pers_press', 'pers_button'],
];

const ADJ = new Map<NodeId, NodeId[]>();
(Object.keys(NODES) as NodeId[]).forEach((k) => ADJ.set(k, []));
EDGE_LIST.forEach(([a, b]) => {
  ADJ.get(a)!.push(b);
  ADJ.get(b)!.push(a);
});

// Exact physical AABB colliders derived from compacted 14.6m x 11.8m factoryBuilder.ts
const STATIC_OBSTACLES: BoxCollider[] = [
  // Exterior perimeter walls (East leaves Main Gate open Z: 1.05..3.15)
  { minX: -7.41, maxX: 7.41, minZ: -6.01, maxZ: -5.79 },
  { minX: -7.41, maxX: 7.41, minZ: 5.79, maxZ: 6.01 },
  { minX: -7.41, maxX: -7.19, minZ: -6.01, maxZ: 6.01 },
  { minX: 7.19, maxX: 7.41, minZ: -6.01, maxZ: 1.04 },
  { minX: 7.19, maxX: 7.41, minZ: 3.16, maxZ: 6.01 },

  // Banheiro 1 walls, open door leaf & stalls
  { minX: -3.88, maxX: -3.72, minZ: -5.9, maxZ: -1.95 },
  { minX: -7.3, maxX: -4.86, minZ: -2.03, maxZ: -1.87 },
  { minX: -3.99, maxX: -3.72, minZ: -2.03, maxZ: -1.87 },
  { minX: -4.27, maxX: -3.98, minZ: -2.72, maxZ: -1.95 },
  { minX: -5.1, maxX: -3.88, minZ: -5.54, maxZ: -5.46 },
  { minX: -5.1, maxX: -3.88, minZ: -4.34, maxZ: -4.26 },
  { minX: -5.1, maxX: -3.88, minZ: -3.14, maxZ: -3.06 },
  { minX: -5.14, maxX: -5.06, minZ: -5.5, maxZ: -5.28 },
  { minX: -5.14, maxX: -5.06, minZ: -4.52, maxZ: -4.08 },
  { minX: -5.14, maxX: -5.06, minZ: -3.32, maxZ: -3.1 },
  // Banheiro 1 sinks & toilets
  { minX: -7.19, maxX: -6.72, minZ: -4.96, maxZ: -4.34 },
  { minX: -7.19, maxX: -6.72, minZ: -3.16, maxZ: -2.54 },
  { minX: -4.52, maxX: -3.88, minZ: -5.12, maxZ: -4.68, ignoreInsideStall: 'b1s1' },
  { minX: -4.52, maxX: -3.88, minZ: -3.92, maxZ: -3.48, ignoreInsideStall: 'b1s2' },

  // Banheiro 2 walls, open door leaf & stalls
  { minX: -0.38, maxX: -0.22, minZ: -5.9, maxZ: -1.95 },
  { minX: -3.8, maxX: -1.36, minZ: -2.03, maxZ: -1.87 },
  { minX: -0.49, maxX: -0.22, minZ: -2.03, maxZ: -1.87 },
  { minX: -0.77, maxX: -0.48, minZ: -2.72, maxZ: -1.95 },
  { minX: -1.6, maxX: -0.38, minZ: -5.54, maxZ: -5.46 },
  { minX: -1.6, maxX: -0.38, minZ: -4.34, maxZ: -4.26 },
  { minX: -1.6, maxX: -0.38, minZ: -3.14, maxZ: -3.06 },
  { minX: -1.64, maxX: -1.56, minZ: -5.5, maxZ: -5.28 },
  { minX: -1.64, maxX: -1.56, minZ: -4.52, maxZ: -4.08 },
  { minX: -1.64, maxX: -1.56, minZ: -3.32, maxZ: -3.1 },
  // Banheiro 2 sinks & toilets
  { minX: -3.69, maxX: -3.22, minZ: -4.96, maxZ: -4.34 },
  { minX: -3.69, maxX: -3.22, minZ: -3.16, maxZ: -2.54 },
  { minX: -1.02, maxX: -0.38, minZ: -5.12, maxZ: -4.68, ignoreInsideStall: 'b2s1' },
  { minX: -1.02, maxX: -0.38, minZ: -3.92, maxZ: -3.48, ignoreInsideStall: 'b2s2' },

  // Cozinha sink, water cooler & bin
  { minX: -0.07, maxX: 1.18, minZ: -5.76, maxZ: -5.14 },
  { minX: 1.5, maxX: 2.32, minZ: -5.7, maxZ: -5.32 },

  // Escritório walls, door leaf, desk, chair & cabinet
  { minX: 2.57, maxX: 2.73, minZ: -5.9, maxZ: -2.96 },
  { minX: 2.57, maxX: 2.73, minZ: -2.09, maxZ: -1.55 },
  { minX: 2.65, maxX: 3.42, minZ: -2.38, maxZ: -2.08 },
  { minX: 2.57, maxX: 7.3, minZ: -1.63, maxZ: -1.47 },
  { minX: 3.72, maxX: 6.18, minZ: -5.26, maxZ: -4.44 },
  { minX: 4.72, maxX: 5.18, minZ: -4.13, maxZ: -3.67, ignoreForWorker: 'owner' },
  { minX: 6.62, maxX: 7.18, minZ: -4.02, maxZ: -2.08 },

  // Almoxarifado 9 Racks (cols [-6.72, -5.26, -3.80], rows [-0.28, 1.54, 3.36])
  ...[-6.72, -5.26, -3.8].flatMap((rx) =>
    [-0.28, 1.54, 3.36].map((rz) => ({
      minX: rx - 0.41,
      maxX: rx + 0.41,
      minZ: rz - 0.62,
      maxZ: rz + 0.62,
    }))
  ),

  // Quarantine, Mixed Cart & Static Embalagem Cart (0.95, 0.95, PI/2)
  { minX: -7.12, maxX: -5.18, minZ: 4.64, maxZ: 5.76 },
  { minX: -5.12, maxX: -4.08, minZ: 4.91, maxZ: 5.49 },
  { minX: 0.65, maxX: 1.25, minZ: 0.42, maxZ: 1.48 },

  // Picking Bench, Packaging Bench, Waste Station
  { minX: -2.43, maxX: -0.27, minZ: 0.11, maxZ: 0.99 },
  { minX: 1.37, maxX: 4.13, minZ: 0.29, maxZ: 1.61 },
  { minX: 6.75, maxX: 7.2, minZ: -0.78, maxZ: 0.58 },

  // 2 Aligned Sewing Stations, 2 Chairs & Costura Support Bench
  { minX: -2.33, maxX: -0.97, minZ: 4.11, maxZ: 4.79 },
  { minX: -0.38, maxX: 0.98, minZ: 4.11, maxZ: 4.79 },
  { minX: 1.52, maxX: 2.58, minZ: 4.11, maxZ: 4.79 },
  { minX: -1.89, maxX: -1.41, minZ: 5.06, maxZ: 5.54, ignoreForWorker: 'seamstress-1' },
  { minX: 0.06, maxX: 0.54, minZ: 5.06, maxZ: 5.54, ignoreForWorker: 'seamstress-2' },

  // Personalização Widened Bench (5.26, 4.25, 3.68 x 0.84) & Chair (3.90, 4.82)
  { minX: 3.42, maxX: 7.1, minZ: 3.83, maxZ: 4.67 },
  { minX: 3.66, maxX: 4.14, minZ: 4.58, maxZ: 5.06 },

  // Exterior bollards, planter tree & light pole near East route
  { minX: 8.8, maxX: 9.1, minZ: 0.55, maxZ: 0.85 },
  { minX: 8.8, maxX: 9.1, minZ: 3.35, maxZ: 3.65 },
  { minX: 7.78, maxX: 9.12, minZ: 4.33, maxZ: 5.67 },
  { minX: 9.07, maxX: 9.43, minZ: 5.62, maxZ: 5.98 },
];

function findPath(start: NodeId, goal: NodeId, nodePenalty?: Map<NodeId, number>): NodeId[] {
  if (start === goal) return [goal];
  const dist = new Map<NodeId, number>();
  const prev = new Map<NodeId, NodeId>();
  const unvisited = new Set<NodeId>(Object.keys(NODES) as NodeId[]);
  dist.set(start, 0);

  while (unvisited.size > 0) {
    let u: NodeId | null = null;
    let best = Infinity;
    for (const n of unvisited) {
      const d = dist.get(n) ?? Infinity;
      if (d < best) {
        best = d;
        u = n;
      }
    }
    if (!u || best === Infinity) break;
    unvisited.delete(u);
    if (u === goal) break;

    const nu = NODES[u];
    const neighbors = ADJ.get(u) ?? [];
    for (const v of neighbors) {
      if (!unvisited.has(v)) continue;
      const nv = NODES[v];
      const penalty = v === goal ? 0 : nodePenalty?.get(v) ?? 0;
      const alt = best + Math.hypot(nv.x - nu.x, nv.z - nu.z) + penalty;
      if (alt < (dist.get(v) ?? Infinity)) {
        dist.set(v, alt);
        prev.set(v, u);
      }
    }
  }

  const out: NodeId[] = [];
  let cur: NodeId | undefined = goal;
  while (cur) {
    out.push(cur);
    if (cur === start) break;
    cur = prev.get(cur);
  }
  out.reverse();
  return out[0] === start ? out : [goal];
}

function findNearestNode(x: number, z: number): NodeId {
  let best: NodeId = 'almox_east_s';
  let bestD = Infinity;
  (Object.keys(NODES) as NodeId[]).forEach((id) => {
    const n = NODES[id];
    const d = Math.hypot(n.x - x, n.z - z);
    if (d < bestD) {
      bestD = d;
      best = id;
    }
  });
  return best;
}

type CartNodeId =
  | 'c_park'
  | 'c_almox_out'
  | 'c_almox_s'
  | 'c_pick_jct'
  | 'c_pick_se'
  | 'c_pick_ne'
  | 'c_pick'
  | 'c_costura'
  | 'c_emb_jct'
  | 'c_emb'
  | 'c_pers'
  | 'c_gate_in'
  | 'c_gate_out'
  | 'c_plaza_load';

const CART_NODES: Record<CartNodeId, NavNode> = {
  c_park: { x: -3.55, z: 4.65 },
  c_almox_out: { x: -2.68, z: 4.65 },
  c_almox_s: { x: -2.85, z: 3.35 },
  c_pick_jct: { x: -0.05, z: 3.35 },
  c_pick_se: { x: -0.05, z: 1.55 },
  c_pick_ne: { x: -0.05, z: -0.32 },
  c_pick: { x: -1.35, z: -0.32 },
  c_costura: { x: 0.9, z: 3.35 },
  c_emb_jct: { x: 2.65, z: 3.35 },
  c_emb: { x: 2.65, z: 2.25 },
  c_pers: { x: 3.65, z: 3.35 },
  c_gate_in: { x: 6.4, z: 2.1 },
  c_gate_out: { x: 9.25, z: 2.1 },
  c_plaza_load: { x: 11.2, z: 2.08 },
};

const CART_ROUTES: Record<
  'picking' | 'costura' | 'embalagem' | 'personalizacao' | 'truck',
  CartNodeId[]
> = {
  picking: ['c_park', 'c_almox_out', 'c_almox_s', 'c_pick_jct', 'c_pick_se', 'c_pick_ne', 'c_pick'],
  costura: ['c_park', 'c_almox_out', 'c_almox_s', 'c_costura'],
  embalagem: ['c_park', 'c_almox_out', 'c_almox_s', 'c_costura', 'c_emb_jct', 'c_emb'],
  personalizacao: ['c_park', 'c_almox_out', 'c_almox_s', 'c_costura', 'c_emb_jct', 'c_pers'],
  truck: [
    'c_park',
    'c_almox_out',
    'c_almox_s',
    'c_costura',
    'c_emb_jct',
    'c_emb',
    'c_gate_in',
    'c_gate_out',
    'c_plaza_load',
  ],
};

type PoseMode =
  | 'seated-sewing'
  | 'position-fabric'
  | 'remove-piece'
  | 'seated-office'
  | 'seated-stall'
  | 'standing-idle'
  | 'walking'
  | 'push-cart'
  | 'organize-shelf'
  | 'organize-bench'
  | 'pack-boxes'
  | 'position-press'
  | 'work-press'
  | 'remove-press'
  | 'work-button'
  | 'prep-prints'
  | 'use-soap'
  | 'wash-hands'
  | 'dry-hands'
  | 'fill-water'
  | 'drink-water'
  | 'inspect-cargo'
  | 'talk';

type TaskKind =
  | 'arriving'
  | 'work-sewing'
  | 'place-ready-bags'
  | 'organize-station'
  | 'work-office'
  | 'check-cabinet'
  | 'factory-tour'
  | 'organize-rack'
  | 'carry-supply'
  | 'picking-run'
  | 'push-cart'
  | 'help-embalagem'
  | 'truck-delivery'
  | 'work-press'
  | 'work-button'
  | 'prep-prints'
  | 'fetch-costura-bags'
  | 'bathroom'
  | 'drink-water'
  | 'rest'
  | 'chat'
  | 'leaving-lunch'
  | 'at-lunch'
  | 'closing-prep'
  | 'leaving-home'
  | 'offsite';

type ShiftPhase =
  | 'pre-open'
  | 'arrival'
  | 'morning-shift'
  | 'lunch-exit'
  | 'lunch-break'
  | 'lunch-return'
  | 'afternoon-shift'
  | 'closing-prep'
  | 'closing-exit'
  | 'closed';

type TruckState =
  | 'away'
  | 'arriving'
  | 'opening-doors'
  | 'waiting-unload'
  | 'closing-doors'
  | 'departing';

type StallId = 'b1s1' | 'b1s2' | 'b2s1' | 'b2s2';

interface TaskStep {
  type:
    | 'walk'
    | 'act'
    | 'cart-grab'
    | 'cart-push'
    | 'cart-return'
    | 'cart-park-align'
    | 'release-lock'
    | 'stall-door'
    | 'signal';
  targetNode?: NodeId;
  duration?: number;
  pose?: PoseMode;
  faceAngle?: number;
  carryBox?: boolean;
  carryEcobag?: boolean;
  drinkCup?: boolean;
  clipboard?: boolean;
  cartRoute?: CartNodeId[];
  stallId?: StallId;
  stallAngle?: number;
  lockName?: 'b1s1' | 'b1s2' | 'b2s1' | 'b2s2' | 'cooler' | 'cart' | 'break' | 'costura_pickup';
  signalName?:
    | 'show-cart-all'
    | 'show-cart-box-0'
    | 'show-cart-box-1'
    | 'show-cart-box-2'
    | 'show-cart-box-3'
    | 'hide-cart-box-0'
    | 'hide-cart-box-1'
    | 'hide-cart-box-2'
    | 'hide-cart-box-3'
    | 'hide-cart-all'
    | 'unload-truck-0'
    | 'unload-truck-1'
    | 'unload-truck-2'
    | 'unload-truck-3'
    | 'pick-staging-0'
    | 'pick-staging-1'
    | 'pick-staging-2'
    | 'pick-staging-3'
    | 'driver-dismiss'
    | 'delivery-complete'
    | 'went-offsite';
}

interface WorkerState {
  id: WorkerId;
  index: number;
  rig: CharacterRig;
  currentNode: NodeId;
  homeNode: NodeId;
  homeRotY: number;
  homePose: PoseMode;
  offsiteNode: NodeId;
  isSeated: boolean;
  pose: PoseMode;
  targetRotY: number;
  stepTimer: number;
  walkPhase: number;
  actionPhase: number;
  moveSpeedNorm: number;
  queue: TaskStep[];
  walkPath: NodeId[];
  walkIndex: number;
  activeCartRoute: CartNodeId[];
  cartIdx: number;
  cartReturning: boolean;
  activeKind: TaskKind;
  resumableKind: TaskKind | null;
  holdingBreakLock: boolean;
  holdingCartLock: boolean;
  holdingPickupLock: boolean;
  heldStallLock: StallId | null;
  heldCoolerLock: boolean;
  insideStall: StallId | null;
  cycleCount: number;
  yieldTimer: number;
}

const FLOOR_Y = 0.08;
const PLAZA_Y = 0.064;
const SIDEWALK_Y = 0.06;
const ROAD_Y = -0.01;

const TRUCK_X = 12.6;
const TRUCK_PARK_Z = -0.35;
const TRUCK_START_Z = 13.5;
const TRUCK_END_Z = -11.5;

// 2.8 simulated minutes per real second (~3m15s full 06:58 -> 16:22 shift)
const SIM_MINUTES_PER_SEC = 2.8;

function groundHeightAt(x: number, z: number): number {
  if (Math.abs(x) <= 7.3 && Math.abs(z) <= 5.9) return FLOOR_Y;
  if (x > 7.9 && x <= 10.3 && z >= 0.3 && z <= 3.9) return PLAZA_Y;
  if (x >= -8.55 && x <= 8.85 && z >= -7.15 && z <= 7.45) return SIDEWALK_Y;
  return ROAD_Y;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export function createFactorySimulation(actors: SimulationActors): FactorySimulation {
  let simMinutes = 6 * 60 + 58;
  let shiftPhase: ShiftPhase = 'pre-open';

  const stallOwners: Record<StallId, WorkerId | null> = {
    b1s1: null,
    b1s2: null,
    b2s1: null,
    b2s2: null,
  };
  const stallTargets: Record<StallId, number> = {
    b1s1: 0.42,
    b1s2: 0.42,
    b2s1: 0.42,
    b2s2: 0.42,
  };

  let coolerOwner: WorkerId | null = null;
  let cartOwner: WorkerId | null = null;
  let costuraPickupOwner: WorkerId | null = null;
  let breakCount = 0;
  let chatCooldown = 8;

  // Occasional supplier truck delivery state
  let truckState: TruckState = 'away';
  let morningDeliveryDone = false;
  let afternoonDeliveryDone = false;
  let truckDoorAngle = 0;
  let deliveryPending = false;
  let deliveryClaimed = false;
  let driverState: 'hidden' | 'standing' | 'unloading' | 'returning' = 'hidden';
  let driverActionPhase = 0;

  actors.truck.group.visible = false;
  actors.truck.group.position.set(TRUCK_X, ROAD_Y, TRUCK_START_Z);
  actors.deliveryDriver.root.visible = false;

  const setCartBoxesCount = (count: number) => {
    actors.cartBoxes.forEach((b, i) => {
      b.visible = i < count;
    });
  };
  setCartBoxesCount(0);

  const resetTruckAndStaging = () => {
    actors.truck.cargoItems.forEach((item) => {
      item.visible = true;
    });
    actors.stagingBoxes.forEach((b) => {
      b.visible = false;
    });
  };
  resetTruckAndStaging();

  const makeWorker = (
    id: WorkerId,
    index: number,
    homeNode: NodeId,
    homeRotY: number,
    homePose: PoseMode,
    offsiteNode: NodeId
  ): WorkerState => {
    const startN = NODES[offsiteNode];
    actors.characters[id].root.position.set(startN.x, groundHeightAt(startN.x, startN.z), startN.z);
    actors.characters[id].root.rotation.y = Math.PI;
    actors.characters[id].root.visible = true;
    actors.characters[id].carriedBox.visible = false;
    actors.characters[id].carriedEcobag.visible = false;
    actors.characters[id].drinkingCup.visible = false;
    actors.characters[id].clipboard.visible = false;
    actors.characters[id].cleaningMop.visible = false;

    return {
      id,
      index,
      rig: actors.characters[id],
      currentNode: offsiteNode,
      homeNode,
      homeRotY,
      homePose,
      offsiteNode,
      isSeated: false,
      pose: 'standing-idle',
      targetRotY: Math.PI,
      stepTimer: 0.4 + index * 1.15,
      walkPhase: Math.random() * Math.PI * 2,
      actionPhase: Math.random() * Math.PI * 2,
      moveSpeedNorm: 0,
      queue: [
        { type: 'act', duration: 0.4 + index * 1.15, pose: 'standing-idle', faceAngle: Math.PI },
      ],
      walkPath: [],
      walkIndex: 0,
      activeCartRoute: [],
      cartIdx: 0,
      cartReturning: false,
      activeKind: 'offsite',
      resumableKind: null,
      holdingBreakLock: false,
      holdingCartLock: false,
      holdingPickupLock: false,
      heldStallLock: null,
      heldCoolerLock: false,
      insideStall: null,
      cycleCount: 0,
      yieldTimer: 0,
    };
  };

  const workers: WorkerState[] = [
    makeWorker('owner', 0, 'office_seat', Math.PI, 'seated-office', 'ext_offsite_0'),
    makeWorker('stock-worker', 1, 'almox_a6_work', Math.PI / 2, 'organize-shelf', 'ext_offsite_1'),
    makeWorker('press-worker', 2, 'pers_press', Math.PI, 'work-press', 'ext_offsite_2'),
    makeWorker('seamstress-1', 3, 'sew1_seat', Math.PI, 'seated-sewing', 'ext_offsite_3'),
    makeWorker('seamstress-2', 4, 'sew2_seat', Math.PI, 'seated-sewing', 'ext_offsite_4'),
  ];

  const byId = new Map<WorkerId, WorkerState>(workers.map((w) => [w.id, w]));

  const releaseAllLocks = (w: WorkerState) => {
    if (w.heldStallLock) {
      if (stallOwners[w.heldStallLock] === w.id) {
        stallOwners[w.heldStallLock] = null;
        stallTargets[w.heldStallLock] = 0.42;
      }
      w.heldStallLock = null;
      w.insideStall = null;
    }
    if (w.heldCoolerLock && coolerOwner === w.id) {
      coolerOwner = null;
      w.heldCoolerLock = false;
    }
    if (w.holdingCartLock && cartOwner === w.id) {
      cartOwner = null;
      w.holdingCartLock = false;
    }
    if (w.holdingPickupLock && costuraPickupOwner === w.id) {
      costuraPickupOwner = null;
      w.holdingPickupLock = false;
    }
    if (w.holdingBreakLock) {
      breakCount = Math.max(0, breakCount - 1);
      w.holdingBreakLock = false;
    }
  };

  // Real-time 2D obstacle push-out + dynamic cart & truck avoidance
  const resolveObstacleCollision = (w: WorkerState, nextX: number, nextZ: number): [number, number] => {
    const r = 0.23;
    let px = nextX;
    let pz = nextZ;

    const pushOut = (minX: number, maxX: number, minZ: number, maxZ: number) => {
      const eMinX = minX - r;
      const eMaxX = maxX + r;
      const eMinZ = minZ - r;
      const eMaxZ = maxZ + r;
      if (px > eMinX && px < eMaxX && pz > eMinZ && pz < eMaxZ) {
        const dLeft = px - eMinX;
        const dRight = eMaxX - px;
        const dTop = pz - eMinZ;
        const dBot = eMaxZ - pz;
        const m = Math.min(dLeft, dRight, dTop, dBot);
        if (m === dLeft) px = eMinX;
        else if (m === dRight) px = eMaxX;
        else if (m === dTop) pz = eMinZ;
        else pz = eMaxZ;
      }
    };

    for (let i = 0; i < STATIC_OBSTACLES.length; i++) {
      const c = STATIC_OBSTACLES[i];
      if (c.ignoreForWorker === w.id) continue;
      if (c.ignoreInsideStall && w.insideStall === c.ignoreInsideStall) continue;
      pushOut(c.minX, c.maxX, c.minZ, c.maxZ);
    }

    // Dynamic activeCart collider when worker is NOT holding it
    if (!w.holdingCartLock) {
      const cx = actors.activeCart.position.x;
      const cz = actors.activeCart.position.z;
      const alongZ = Math.abs(Math.sin(actors.activeCart.rotation.y)) > 0.7;
      const hw = alongZ ? 0.29 : 0.52;
      const hd = alongZ ? 0.52 : 0.29;
      pushOut(cx - hw, cx + hw, cz - hd, cz + hd);
    }

    // Dynamic delivery truck collider when present
    if (truckState !== 'away') {
      const tx = actors.truck.group.position.x;
      const tz = actors.truck.group.position.z;
      pushOut(tx - 1.05, tx + 1.05, tz - 2.35, tz + 2.42);
    }

    return [px, pz];
  };

  const tryScheduleBathroom = (w: WorkerState, resumeKind: TaskKind): boolean => {
    if (breakCount >= 2) return false;
    const candidates: StallId[] =
      w.id === 'stock-worker' ? ['b2s1', 'b2s2'] : ['b1s1', 'b1s2'];

    const chosen = candidates.find((s) => stallOwners[s] === null) ?? null;
    if (!chosen) return false;

    stallOwners[chosen] = w.id;
    w.heldStallLock = chosen;
    w.holdingBreakLock = true;
    w.resumableKind = resumeKind;
    breakCount++;
    w.activeKind = 'bathroom';

    const isB1 = chosen.startsWith('b1');
    const isS1 = chosen.endsWith('s1');
    const stallFront: NodeId = isB1
      ? isS1
        ? 'bath1_stall1_front'
        : 'bath1_stall2_front'
      : isS1
        ? 'bath2_stall1_front'
        : 'bath2_stall2_front';
    const stallIn: NodeId = isB1
      ? isS1
        ? 'bath1_stall1_in'
        : 'bath1_stall2_in'
      : isS1
        ? 'bath2_stall1_in'
        : 'bath2_stall2_in';
    const soapNode: NodeId = isB1
      ? isS1
        ? 'bath1_sink1_soap'
        : 'bath1_sink2_soap'
      : isS1
        ? 'bath2_sink1_soap'
        : 'bath2_sink2_soap';
    const washNode: NodeId = isB1
      ? isS1
        ? 'bath1_sink1_wash'
        : 'bath1_sink2_wash'
      : isS1
        ? 'bath2_sink1_wash'
        : 'bath2_sink2_wash';
    const towelNode: NodeId = isB1
      ? isS1
        ? 'bath1_sink1_towel'
        : 'bath1_sink2_towel'
      : isS1
        ? 'bath2_sink1_towel'
        : 'bath2_sink2_towel';
    const exitOutside: NodeId = isB1 ? 'bath1_outside' : 'bath2_outside';

    w.queue = [
      { type: 'walk', targetNode: stallFront, carryBox: false, carryEcobag: false },
      { type: 'stall-door', stallId: chosen, stallAngle: 0.88, duration: 0.45 },
      { type: 'walk', targetNode: stallIn },
      { type: 'stall-door', stallId: chosen, stallAngle: 0.0, duration: 0.45 },
      { type: 'act', duration: 4.4, pose: 'seated-stall', faceAngle: -Math.PI / 2 },
      { type: 'stall-door', stallId: chosen, stallAngle: 0.88, duration: 0.45 },
      { type: 'walk', targetNode: stallFront },
      { type: 'stall-door', stallId: chosen, stallAngle: 0.42, duration: 0.25 },
      { type: 'walk', targetNode: soapNode },
      { type: 'act', duration: 1.4, pose: 'use-soap', faceAngle: -Math.PI / 2 },
      { type: 'walk', targetNode: washNode },
      { type: 'act', duration: 2.8, pose: 'wash-hands', faceAngle: -Math.PI / 2 },
      { type: 'walk', targetNode: towelNode },
      { type: 'act', duration: 1.8, pose: 'dry-hands', faceAngle: -Math.PI / 2 },
      { type: 'walk', targetNode: exitOutside },
      { type: 'release-lock', lockName: chosen },
      { type: 'release-lock', lockName: 'break' },
    ];
    return true;
  };

  const tryScheduleWater = (w: WorkerState, resumeKind: TaskKind): boolean => {
    if (breakCount >= 2 || coolerOwner !== null) return false;
    coolerOwner = w.id;
    w.heldCoolerLock = true;
    w.holdingBreakLock = true;
    w.resumableKind = resumeKind;
    breakCount++;
    w.activeKind = 'drink-water';
    w.queue = [
      { type: 'walk', targetNode: 'cozinha_cooler', carryBox: false, carryEcobag: false },
      {
        type: 'act',
        duration: 2.0,
        pose: 'fill-water',
        faceAngle: Math.PI,
        drinkCup: true,
      },
      {
        type: 'act',
        duration: 2.8,
        pose: 'drink-water',
        faceAngle: Math.PI,
        drinkCup: true,
      },
      { type: 'walk', targetNode: 'corr_cozinha_mid', carryBox: false, carryEcobag: false },
      { type: 'release-lock', lockName: 'cooler' },
      { type: 'release-lock', lockName: 'break' },
    ];
    return true;
  };

  const tryScheduleRest = (w: WorkerState, resumeKind: TaskKind): boolean => {
    if (breakCount >= 2) return false;
    w.holdingBreakLock = true;
    w.resumableKind = resumeKind;
    breakCount++;
    w.activeKind = 'rest';
    const spot: NodeId =
      w.id === 'owner'
        ? 'corr_cozinha_mid'
        : w.id === 'stock-worker'
          ? 'almox_east_n'
          : w.id === 'seamstress-1'
            ? 'costura_front_1'
            : w.id === 'seamstress-2'
              ? 'costura_front_2'
              : 'break_spot';
    w.queue = [
      { type: 'walk', targetNode: spot, carryBox: false, carryEcobag: false },
      { type: 'act', duration: 4.5, pose: 'standing-idle', faceAngle: Math.PI * 0.75 },
      { type: 'release-lock', lockName: 'break' },
    ];
    return true;
  };

  const buildSewingSteps = (cycles = 1): TaskStep[] => {
    const steps: TaskStep[] = [];
    for (let k = 0; k < cycles; k++) {
      steps.push(
        { type: 'act', duration: 2.2, pose: 'position-fabric', faceAngle: Math.PI },
        { type: 'act', duration: 8.5 + Math.random() * 3.5, pose: 'seated-sewing', faceAngle: Math.PI },
        { type: 'act', duration: 2.2, pose: 'remove-piece', faceAngle: Math.PI }
      );
    }
    return steps;
  };

  // Builds complete Personalização workflow: transfer printer -> heat press -> button press machine
  const buildPersonalizacaoSteps = (): TaskStep[] => [
    { type: 'walk', targetNode: 'pers_printer', carryBox: false },
    { type: 'act', duration: 3.8, pose: 'prep-prints', faceAngle: Math.PI },
    { type: 'walk', targetNode: 'pers_press', carryBox: false },
    { type: 'act', duration: 2.1, pose: 'position-press', faceAngle: Math.PI },
    { type: 'act', duration: 4.2, pose: 'work-press', faceAngle: Math.PI },
    { type: 'act', duration: 2.0, pose: 'remove-press', faceAngle: Math.PI },
    { type: 'walk', targetNode: 'pers_button', carryBox: false },
    { type: 'act', duration: 4.2, pose: 'work-button', faceAngle: Math.PI },
  ];

  const getCartApproachNode = (): NodeId => 'almox_cart_approach';

  const buildReturnCartFromCurrentPos = (): CartNodeId[] => {
    const cx = actors.activeCart.position.x;
    const cz = actors.activeCart.position.z;
    if (Math.hypot(cx - CART_NODES.c_park.x, cz - CART_NODES.c_park.z) < 0.35) {
      return [];
    }
    let bestRoute: CartNodeId[] = CART_ROUTES.truck;
    let bestIdx = bestRoute.length - 1;
    let bestDist = Infinity;
    (Object.values(CART_ROUTES) as CartNodeId[][]).forEach((route) => {
      route.forEach((cn, idx) => {
        const d = Math.hypot(CART_NODES[cn].x - cx, CART_NODES[cn].z - cz);
        if (d < bestDist) {
          bestDist = d;
          bestRoute = route;
          bestIdx = idx;
        }
      });
    });
    const slice = bestRoute.slice(0, bestIdx + 1).reverse();
    return slice.length > 1 ? slice : ['c_almox_s', 'c_almox_out', 'c_park'];
  };

  const dismissTruckIfInterrupted = () => {
    deliveryPending = false;
    deliveryClaimed = false;
    actors.stagingBoxes.forEach((b) => {
      b.visible = false;
    });
    if (truckState === 'waiting-unload' || truckState === 'opening-doors') {
      driverState = 'returning';
      actors.deliveryDriver.root.visible = false;
      truckState = 'closing-doors';
    } else if (truckState === 'arriving') {
      driverState = 'hidden';
      actors.deliveryDriver.root.visible = false;
      truckState = 'departing';
    }
  };

  const enqueueEntryToWorkstation = (w: WorkerState, staggerSec: number) => {
    releaseAllLocks(w);
    w.resumableKind = null;
    w.rig.root.visible = true;
    w.rig.carriedBox.visible = false;
    w.rig.carriedEcobag.visible = false;
    w.rig.drinkingCup.visible = false;
    w.rig.clipboard.visible = false;
    w.rig.cleaningMop.visible = false;
    w.activeKind = 'arriving';
    w.walkPath = [];
    w.activeCartRoute = [];

    if (w.id === 'seamstress-1' || w.id === 'seamstress-2') {
      w.queue = [
        { type: 'act', duration: staggerSec, pose: 'standing-idle', faceAngle: Math.PI },
        { type: 'walk', targetNode: w.homeNode },
        ...buildSewingSteps(1),
      ];
    } else if (w.id === 'press-worker') {
      w.queue = [
        { type: 'act', duration: staggerSec, pose: 'standing-idle', faceAngle: Math.PI },
        { type: 'walk', targetNode: 'pers_press' },
        { type: 'act', duration: 2.1, pose: 'position-press', faceAngle: Math.PI },
        { type: 'act', duration: 4.2, pose: 'work-press', faceAngle: Math.PI },
        { type: 'act', duration: 2.0, pose: 'remove-press', faceAngle: Math.PI },
      ];
    } else {
      w.queue = [
        { type: 'act', duration: staggerSec, pose: 'standing-idle', faceAngle: Math.PI },
        { type: 'walk', targetNode: w.homeNode },
        {
          type: 'act',
          duration: 6 + w.index * 1.5,
          pose: w.homePose,
          faceAngle: w.homeRotY,
        },
      ];
    }
    w.stepTimer = 0.01;
  };

  const enqueueExitOutside = (
    w: WorkerState,
    kind: 'leaving-lunch' | 'leaving-home',
    staggerSec: number
  ) => {
    w.activeKind = kind;
    w.resumableKind = null;
    w.rig.carriedEcobag.visible = false;
    w.rig.clipboard.visible = false;
    w.rig.cleaningMop.visible = false;
    const prefix: TaskStep[] = [];

    if (w.holdingCartLock && w.activeCartRoute.length > 0 && !w.cartReturning) {
      const passedRoute = w.activeCartRoute.slice(
        0,
        Math.min(w.cartIdx + 1, w.activeCartRoute.length)
      );
      if (passedRoute.length > 1) {
        prefix.push({ type: 'cart-return', cartRoute: [...passedRoute].reverse() });
      }
      prefix.push({ type: 'signal', signalName: 'hide-cart-all' });
      prefix.push({ type: 'cart-park-align', duration: 0.3 });
      prefix.push({ type: 'release-lock', lockName: 'cart' });
    } else if (w.holdingCartLock && w.cartReturning && w.activeCartRoute.length > 0) {
      const remaining = w.activeCartRoute.slice(Math.max(0, w.cartIdx - 1));
      if (remaining.length > 1) {
        prefix.push({ type: 'cart-return', cartRoute: remaining });
      }
      prefix.push({ type: 'signal', signalName: 'hide-cart-all' });
      prefix.push({ type: 'cart-park-align', duration: 0.3 });
      prefix.push({ type: 'release-lock', lockName: 'cart' });
    } else if (w.holdingCartLock) {
      const ret = buildReturnCartFromCurrentPos();
      if (ret.length > 1) {
        prefix.push({ type: 'cart-return', cartRoute: ret });
      }
      prefix.push({ type: 'signal', signalName: 'hide-cart-all' });
      prefix.push({ type: 'cart-park-align', duration: 0.3 });
      prefix.push({ type: 'release-lock', lockName: 'cart' });
    }

    if (w.heldStallLock) {
      if (w.insideStall) {
        prefix.push({ type: 'stall-door', stallId: w.heldStallLock, stallAngle: 0.88, duration: 0.35 });
        const frontNode: NodeId =
          w.heldStallLock === 'b1s1'
            ? 'bath1_stall1_front'
            : w.heldStallLock === 'b1s2'
              ? 'bath1_stall2_front'
              : w.heldStallLock === 'b2s1'
                ? 'bath2_stall1_front'
                : 'bath2_stall2_front';
        prefix.push({ type: 'walk', targetNode: frontNode });
        prefix.push({ type: 'stall-door', stallId: w.heldStallLock, stallAngle: 0.42, duration: 0.2 });
      }
      prefix.push({ type: 'release-lock', lockName: w.heldStallLock });
    }
    if (w.heldCoolerLock) prefix.push({ type: 'release-lock', lockName: 'cooler' });
    if (w.holdingPickupLock) prefix.push({ type: 'release-lock', lockName: 'costura_pickup' });
    if (w.holdingBreakLock) prefix.push({ type: 'release-lock', lockName: 'break' });

    if (prefix.length === 0) {
      w.walkPath = [];
      w.activeCartRoute = [];
      w.currentNode = findNearestNode(w.rig.root.position.x, w.rig.root.position.z);
      w.queue = [
        {
          type: 'act',
          duration: staggerSec,
          pose: w.isSeated ? w.homePose : 'standing-idle',
          faceAngle: w.targetRotY,
        },
        { type: 'walk', targetNode: w.offsiteNode, carryBox: false, carryEcobag: false },
        { type: 'signal', signalName: 'went-offsite' },
      ];
      w.stepTimer = 0.01;
    } else {
      w.queue = [
        ...prefix,
        { type: 'walk', targetNode: w.offsiteNode, carryBox: false, carryEcobag: false },
        { type: 'signal', signalName: 'went-offsite' },
      ];
    }
  };

  const enqueueClosingPrep = (w: WorkerState) => {
    if (
      w.activeKind === 'closing-prep' ||
      w.activeKind === 'leaving-home' ||
      w.activeKind === 'offsite'
    ) {
      return;
    }
    w.activeKind = 'closing-prep';
    w.resumableKind = null;
    w.rig.carriedEcobag.visible = false;
    w.rig.clipboard.visible = false;
    w.rig.cleaningMop.visible = false;

    if (w.holdingCartLock) {
      const remaining =
        w.activeCartRoute.length > 0
          ? w.cartReturning
            ? w.activeCartRoute.slice(Math.max(0, w.cartIdx - 1))
            : [...w.activeCartRoute.slice(0, Math.min(w.cartIdx + 1, w.activeCartRoute.length))].reverse()
          : buildReturnCartFromCurrentPos();
      w.queue = [
        ...(remaining.length > 1
          ? [{ type: 'cart-return' as const, cartRoute: remaining }]
          : []),
        { type: 'signal' as const, signalName: 'hide-cart-all' as const },
        { type: 'cart-park-align' as const, duration: 0.35 },
        { type: 'release-lock' as const, lockName: 'cart' as const },
        { type: 'walk' as const, targetNode: w.homeNode, carryBox: false, carryEcobag: false },
        { type: 'act' as const, duration: 7.0, pose: 'organize-bench' as const, faceAngle: w.homeRotY },
      ];
      return;
    }

    releaseAllLocks(w);
    w.walkPath = [];
    w.currentNode = findNearestNode(w.rig.root.position.x, w.rig.root.position.z);
    w.queue = [
      { type: 'walk', targetNode: w.homeNode, carryBox: false, carryEcobag: false },
      { type: 'act', duration: 8.5, pose: 'organize-bench', faceAngle: w.homeRotY, carryBox: false },
    ];
    w.stepTimer = 0.01;
  };

  // Stock worker exits factory through the gate to the open exterior truck yard, unloads boxes, fetches cart, loads & shelves them
  const dispatchStockWorkerToTruck = (w: WorkerState) => {
    if (deliveryClaimed || !deliveryPending) return;
    deliveryClaimed = true;
    w.activeKind = 'truck-delivery';
    w.resumableKind = null;
    w.rig.carriedBox.visible = false;
    w.rig.carriedEcobag.visible = false;
    w.rig.drinkingCup.visible = false;
    w.rig.cleaningMop.visible = false;

    const route = CART_ROUTES.truck;
    const prefix: TaskStep[] = [];

    if (w.holdingCartLock) {
      const remaining = w.cartReturning
        ? w.activeCartRoute.slice(Math.max(0, w.cartIdx - 1))
        : [...w.activeCartRoute.slice(0, Math.min(w.cartIdx + 1, w.activeCartRoute.length))].reverse();
      if (remaining.length > 1) {
        prefix.push({ type: 'cart-return', cartRoute: remaining });
      }
      prefix.push({ type: 'signal', signalName: 'hide-cart-all' });
      prefix.push({ type: 'cart-park-align', duration: 0.4 });
      prefix.push({ type: 'release-lock', lockName: 'cart' });
    } else {
      releaseAllLocks(w);
      w.walkPath = [];
      w.currentNode = findNearestNode(w.rig.root.position.x, w.rig.root.position.z);
    }

    w.queue = [
      ...prefix,
      // 1. Walk outside EMPTY-HANDED through gate out to open exterior loading yard
      { type: 'walk', targetNode: 'ext_talk_spot', carryBox: false, clipboard: false },
      // 2. Converse with delivery driver & verify manifest
      { type: 'act', duration: 2.2, pose: 'talk', faceAngle: Math.PI / 2, clipboard: true },
      { type: 'walk', targetNode: 'ext_unload_truck', carryBox: false, clipboard: true },
      { type: 'act', duration: 1.2, pose: 'inspect-cargo', faceAngle: Math.PI, clipboard: true },
      // 3. Unload 4 boxes from open rear truck bed onto exterior staging spot
      { type: 'signal', signalName: 'unload-truck-0' },
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: true, clipboard: false },
      { type: 'act', duration: 0.24, pose: 'organize-bench', faceAngle: -Math.PI / 2, carryBox: false },
      { type: 'walk', targetNode: 'ext_unload_truck', carryBox: false },
      { type: 'signal', signalName: 'unload-truck-1' },
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: true },
      { type: 'act', duration: 0.24, pose: 'organize-bench', faceAngle: -Math.PI / 2, carryBox: false },
      { type: 'walk', targetNode: 'ext_unload_truck', carryBox: false },
      { type: 'signal', signalName: 'unload-truck-2' },
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: true },
      { type: 'act', duration: 0.24, pose: 'organize-bench', faceAngle: -Math.PI / 2, carryBox: false },
      { type: 'walk', targetNode: 'ext_unload_truck', carryBox: false },
      { type: 'signal', signalName: 'unload-truck-3' },
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: true },
      { type: 'act', duration: 0.28, pose: 'organize-bench', faceAngle: -Math.PI / 2, carryBox: false },
      // 4. Walk back inside to fetch EMPTY cart & push it out to truck loading bay
      { type: 'signal', signalName: 'hide-cart-all' },
      { type: 'walk', targetNode: 'almox_cart_approach', carryBox: false },
      { type: 'cart-grab', duration: 0.22 },
      { type: 'cart-push', cartRoute: route },
      // 5. Load all 4 staged boxes onto the cart
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: false },
      { type: 'signal', signalName: 'pick-staging-0' },
      { type: 'walk', targetNode: 'ext_cart_load_spot', carryBox: true },
      { type: 'act', duration: 0.24, pose: 'organize-bench', faceAngle: Math.PI, carryBox: false },
      { type: 'signal', signalName: 'show-cart-box-0' },
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: false },
      { type: 'signal', signalName: 'pick-staging-1' },
      { type: 'walk', targetNode: 'ext_cart_load_spot', carryBox: true },
      { type: 'act', duration: 0.24, pose: 'organize-bench', faceAngle: Math.PI, carryBox: false },
      { type: 'signal', signalName: 'show-cart-box-1' },
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: false },
      { type: 'signal', signalName: 'pick-staging-2' },
      { type: 'walk', targetNode: 'ext_cart_load_spot', carryBox: true },
      { type: 'act', duration: 0.24, pose: 'organize-bench', faceAngle: Math.PI, carryBox: false },
      { type: 'signal', signalName: 'show-cart-box-2' },
      { type: 'walk', targetNode: 'ext_staging_spot', carryBox: false },
      { type: 'signal', signalName: 'pick-staging-3' },
      { type: 'walk', targetNode: 'ext_cart_load_spot', carryBox: true },
      { type: 'act', duration: 0.24, pose: 'organize-bench', faceAngle: Math.PI, carryBox: false },
      { type: 'signal', signalName: 'show-cart-box-3' },
      // 6. Dismiss driver & return loaded cart cleanly inside to Almoxarifado
      { type: 'signal', signalName: 'driver-dismiss' },
      { type: 'cart-return', cartRoute: [...route].reverse() },
      { type: 'cart-park-align', duration: 0.3 },
      { type: 'release-lock', lockName: 'cart' },
      // 7. Store boxes onto Almoxarifado shelves
      { type: 'signal', signalName: 'hide-cart-box-3' },
      { type: 'walk', targetNode: 'almox_a8_a9', carryBox: true },
      { type: 'act', duration: 1.5, pose: 'organize-shelf', faceAngle: Math.PI / 2, carryBox: false },
      { type: 'signal', signalName: 'hide-cart-box-2' },
      { type: 'walk', targetNode: 'almox_a6_work', carryBox: true },
      { type: 'act', duration: 1.5, pose: 'organize-shelf', faceAngle: Math.PI / 2, carryBox: false },
      { type: 'signal', signalName: 'hide-cart-box-1' },
      { type: 'walk', targetNode: 'almox_a2_a5', carryBox: true },
      { type: 'act', duration: 1.5, pose: 'organize-shelf', faceAngle: Math.PI / 2, carryBox: false },
      { type: 'signal', signalName: 'hide-cart-all' },
      { type: 'walk', targetNode: 'almox_a1_a4', carryBox: true },
      { type: 'act', duration: 1.5, pose: 'organize-shelf', faceAngle: Math.PI / 2, carryBox: false },
      { type: 'signal', signalName: 'delivery-complete' },
    ];
    w.stepTimer = 0.01;
  };

  const enqueueTaskByKind = (w: WorkerState, kind: TaskKind): boolean => {
    if (w.id === 'seamstress-1' || w.id === 'seamstress-2') {
      if (kind === 'place-ready-bags' && costuraPickupOwner === null) {
        costuraPickupOwner = w.id;
        w.holdingPickupLock = true;
        w.activeKind = 'place-ready-bags';
        w.queue = [
          { type: 'walk', targetNode: 'costura_pickup', carryBox: false, carryEcobag: true },
          {
            type: 'act',
            duration: 2.2,
            pose: 'organize-bench',
            faceAngle: 0,
            carryBox: false,
            carryEcobag: false,
          },
          { type: 'walk', targetNode: w.id === 'seamstress-1' ? 'costura_front_1' : 'costura_front_2' },
          { type: 'release-lock', lockName: 'costura_pickup' },
          { type: 'walk', targetNode: w.homeNode },
          ...buildSewingSteps(1),
        ];
        return true;
      }
      w.activeKind = 'work-sewing';
      w.queue = [{ type: 'walk', targetNode: w.homeNode }, ...buildSewingSteps(1)];
      return true;
    }

    if (w.id === 'stock-worker') {
      if (kind === 'picking-run') {
        w.activeKind = 'picking-run';
        w.queue = [
          { type: 'walk', targetNode: 'almox_a1_a4' },
          { type: 'act', duration: 2.8, pose: 'organize-shelf', faceAngle: -Math.PI / 2, carryBox: true },
          { type: 'walk', targetNode: 'picking_north', carryBox: true },
          { type: 'act', duration: 3.8, pose: 'organize-bench', faceAngle: 0, carryBox: true },
          { type: 'walk', targetNode: 'embalagem_north', carryBox: true },
          { type: 'act', duration: 3.2, pose: 'pack-boxes', faceAngle: 0, carryBox: false },
        ];
        return true;
      }
      if (kind === 'help-embalagem') {
        w.activeKind = 'help-embalagem';
        w.queue = [
          { type: 'walk', targetNode: 'embalagem_north' },
          { type: 'act', duration: 5.5, pose: 'pack-boxes', faceAngle: 0 },
          { type: 'walk', targetNode: 'almox_a6_work' },
        ];
        return true;
      }
      w.activeKind = 'organize-rack';
      w.queue = [
        { type: 'walk', targetNode: 'almox_a6_work' },
        { type: 'act', duration: 4.5, pose: 'organize-shelf', faceAngle: Math.PI / 2 },
      ];
      return true;
    }

    if (w.id === 'press-worker') {
      w.activeKind = kind === 'work-button' ? 'work-button' : 'work-press';
      w.queue = buildPersonalizacaoSteps();
      return true;
    }

    if (w.id === 'owner') {
      if (kind === 'factory-tour') {
        w.activeKind = 'factory-tour';
        w.queue = [
          { type: 'walk', targetNode: 'owner_obs_prod', clipboard: true },
          { type: 'act', duration: 3.5, pose: 'talk', faceAngle: 0, clipboard: true },
          { type: 'walk', targetNode: 'office_seat', clipboard: false },
          { type: 'act', duration: 10, pose: 'seated-office', faceAngle: Math.PI },
        ];
        return true;
      }
      w.activeKind = 'work-office';
      w.queue = [
        { type: 'walk', targetNode: 'office_seat', clipboard: false },
        { type: 'act', duration: 10, pose: 'seated-office', faceAngle: Math.PI },
      ];
      return true;
    }
    return false;
  };

  const scheduleNextTask = (w: WorkerState) => {
    const resumeTarget = w.resumableKind;
    w.resumableKind = null;
    releaseAllLocks(w);

    if (
      shiftPhase === 'pre-open' ||
      shiftPhase === 'lunch-break' ||
      shiftPhase === 'closed'
    ) {
      w.activeKind = 'offsite';
      w.queue = [{ type: 'act', duration: 2.0, pose: 'standing-idle', faceAngle: Math.PI }];
      return;
    }

    if (shiftPhase === 'lunch-exit') {
      enqueueExitOutside(w, 'leaving-lunch', w.index * 1.1);
      return;
    }

    if (shiftPhase === 'closing-exit') {
      enqueueExitOutside(w, 'leaving-home', w.index * 1.1);
      return;
    }

    if (shiftPhase === 'closing-prep') {
      w.activeKind = 'closing-prep';
      w.queue = [
        { type: 'walk', targetNode: w.homeNode, carryBox: false, carryEcobag: false },
        {
          type: 'act',
          duration: 4.5,
          pose: 'organize-bench',
          faceAngle: w.homeRotY,
          carryBox: false,
          carryEcobag: false,
        },
      ];
      return;
    }

    if (resumeTarget) {
      if (enqueueTaskByKind(w, resumeTarget)) return;
    }

    const minsUntilBoundary =
      simMinutes < 11 * 60 ? 11 * 60 - simMinutes : 15 * 60 + 52 - simMinutes;
    const nearBoundary = minsUntilBoundary < 22;

    w.cycleCount++;
    const c = w.cycleCount;

    // 1. COSTUREIRAS (exclusively 03 Costura — ZERO boxes, ZERO other sectors)
    if (w.id === 'seamstress-1' || w.id === 'seamstress-2') {
      if (w.currentNode !== w.homeNode) {
        w.activeKind = 'work-sewing';
        w.queue = [{ type: 'walk', targetNode: w.homeNode }, ...buildSewingSteps(1)];
        return;
      }

      const roll = Math.random();

      if (roll < 0.28 && costuraPickupOwner === null) {
        costuraPickupOwner = w.id;
        w.holdingPickupLock = true;
        w.activeKind = 'place-ready-bags';
        w.queue = [
          { type: 'walk', targetNode: 'costura_pickup', carryBox: false, carryEcobag: true },
          {
            type: 'act',
            duration: 2.6,
            pose: 'organize-bench',
            faceAngle: 0,
            carryBox: false,
            carryEcobag: false,
          },
          { type: 'walk', targetNode: w.id === 'seamstress-1' ? 'costura_front_1' : 'costura_front_2' },
          { type: 'release-lock', lockName: 'costura_pickup' },
          { type: 'walk', targetNode: w.homeNode },
          ...buildSewingSteps(1),
        ];
        return;
      }

      if (roll < 0.44) {
        w.activeKind = 'organize-station';
        const orgSpot: NodeId = w.id === 'seamstress-1' ? 'costura_front_1' : 'costura_front_2';
        w.queue = [
          { type: 'walk', targetNode: orgSpot, carryBox: false, carryEcobag: false },
          { type: 'act', duration: 3.8, pose: 'organize-bench', faceAngle: 0 },
          { type: 'walk', targetNode: w.homeNode },
          ...buildSewingSteps(1),
        ];
        return;
      }

      const partnerId: WorkerId = w.id === 'seamstress-1' ? 'seamstress-2' : 'seamstress-1';
      const partner = byId.get(partnerId)!;
      const partnerAtMachine = partner.activeKind === 'work-sewing';
      const canLeaveMachine = !nearBoundary && partnerAtMachine;
      if (canLeaveMachine && roll < 0.56 && chatCooldown <= 0) {
        if (partner.stepTimer < 6 && !partner.resumableKind) {
          chatCooldown = 22;
          w.activeKind = 'chat';
          partner.activeKind = 'chat';
          const mySpot: NodeId = w.id === 'seamstress-1' ? 'costura_chat_w' : 'costura_chat_e';
          const partnerSpot: NodeId = partnerId === 'seamstress-1' ? 'costura_chat_w' : 'costura_chat_e';
          const myFace = w.id === 'seamstress-1' ? Math.PI / 2 : -Math.PI / 2;
          const partnerFace = partnerId === 'seamstress-1' ? Math.PI / 2 : -Math.PI / 2;
          w.queue = [
            { type: 'walk', targetNode: mySpot, carryBox: false, carryEcobag: false },
            { type: 'act', duration: 4.2, pose: 'talk', faceAngle: myFace },
            { type: 'walk', targetNode: w.homeNode },
            ...buildSewingSteps(1),
          ];
          partner.queue = [
            { type: 'walk', targetNode: partnerSpot, carryBox: false, carryEcobag: false },
            { type: 'act', duration: 4.2, pose: 'talk', faceAngle: partnerFace },
            { type: 'walk', targetNode: partner.homeNode },
            ...buildSewingSteps(1),
          ];
          partner.stepTimer = 0.05;
          return;
        }
      }

      if (canLeaveMachine && roll < 0.68 && tryScheduleWater(w, 'work-sewing')) return;
      if (canLeaveMachine && roll < 0.84 && tryScheduleBathroom(w, 'work-sewing')) return;
      if (canLeaveMachine && roll < 0.88 && tryScheduleRest(w, 'work-sewing')) return;

      w.activeKind = 'work-sewing';
      w.queue = [{ type: 'walk', targetNode: w.homeNode }, ...buildSewingSteps(1)];
      return;
    }

    // 2. ALMOXARIFADO (stock-worker)
    if (w.id === 'stock-worker') {
      if (deliveryPending && !deliveryClaimed) {
        dispatchStockWorkerToTruck(w);
        return;
      }

      if (nearBoundary) {
        w.activeKind = 'organize-rack';
        w.queue = [
          { type: 'walk', targetNode: 'almox_a6_work' },
          { type: 'act', duration: 5.0, pose: 'organize-shelf', faceAngle: Math.PI / 2 },
        ];
        return;
      }

      const roll = Math.random();

      if (roll < 0.3 && cartOwner === null) {
        cartOwner = w.id;
        w.holdingCartLock = true;
        w.activeKind = 'push-cart';
        const destKeys: ('picking' | 'costura' | 'personalizacao' | 'embalagem')[] = [
          'picking',
          'costura',
          'personalizacao',
          'embalagem',
        ];
        const dest = destKeys[c % destKeys.length];
        const route = CART_ROUTES[dest];
        w.queue = [
          { type: 'walk', targetNode: 'almox_a2_a5' },
          { type: 'act', duration: 2.2, pose: 'organize-shelf', faceAngle: Math.PI / 2, carryBox: true },
          { type: 'walk', targetNode: getCartApproachNode(), carryBox: true },
          { type: 'act', duration: 0.7, pose: 'organize-bench', faceAngle: -Math.PI / 2, carryBox: false },
          { type: 'signal', signalName: 'show-cart-box-0' },
          { type: 'signal', signalName: 'show-cart-box-1' },
          { type: 'cart-grab', duration: 0.2 },
          { type: 'cart-push', cartRoute: route },
          { type: 'act', duration: 3.4, pose: 'organize-bench', faceAngle: 0 },
          { type: 'signal', signalName: 'hide-cart-all' },
          { type: 'cart-return', cartRoute: [...route].reverse() },
          { type: 'cart-park-align', duration: 0.35 },
          { type: 'release-lock', lockName: 'cart' },
        ];
        return;
      }

      if (roll < 0.5) {
        w.activeKind = 'picking-run';
        w.queue = [
          { type: 'walk', targetNode: 'almox_a1_a4' },
          { type: 'act', duration: 2.6, pose: 'organize-shelf', faceAngle: -Math.PI / 2, carryBox: true },
          { type: 'walk', targetNode: 'picking_north', carryBox: true },
          { type: 'act', duration: 3.8, pose: 'organize-bench', faceAngle: 0, carryBox: false },
          { type: 'walk', targetNode: 'embalagem_north', carryBox: true },
          { type: 'act', duration: 3.4, pose: 'pack-boxes', faceAngle: 0, carryBox: false },
        ];
        return;
      }

      if (roll < 0.68) {
        w.activeKind = 'help-embalagem';
        w.queue = [
          { type: 'walk', targetNode: 'embalagem_north' },
          { type: 'act', duration: 5.6, pose: 'pack-boxes', faceAngle: 0 },
          { type: 'walk', targetNode: 'almox_a6_work' },
        ];
        return;
      }

      if (roll < 0.8) {
        w.activeKind = 'carry-supply';
        const target: NodeId = c % 2 === 0 ? 'prod_c2' : 'prod_pers_front';
        w.queue = [
          { type: 'walk', targetNode: 'almox_a7_a8' },
          { type: 'act', duration: 2.5, pose: 'organize-shelf', faceAngle: Math.PI / 2, carryBox: true },
          { type: 'walk', targetNode: target, carryBox: true },
          { type: 'act', duration: 2.8, pose: 'organize-bench', faceAngle: 0, carryBox: false },
          { type: 'walk', targetNode: 'almox_a6_work' },
        ];
        return;
      }

      if (roll < 0.87 && tryScheduleWater(w, 'organize-rack')) return;
      if (roll < 0.93 && tryScheduleBathroom(w, 'organize-rack')) return;
      if (roll < 0.96 && tryScheduleRest(w, 'organize-rack')) return;

      w.activeKind = 'organize-rack';
      const rackNodes: NodeId[] = [
        'almox_a1_a4',
        'almox_a2_a5',
        'almox_a6_work',
        'almox_a7_a8',
        'almox_a8_a9',
      ];
      w.queue = [
        { type: 'walk', targetNode: rackNodes[c % rackNodes.length] },
        { type: 'act', duration: 4.5, pose: 'organize-shelf', faceAngle: Math.PI / 2 },
      ];
      return;
    }

    // 3. PERSONALIZAÇÃO (press-worker — heat press + transfer printer + rotary button machine + Costura ecobag pickup)
    if (w.id === 'press-worker') {
      if (nearBoundary) {
        w.activeKind = 'work-press';
        w.queue = [
          { type: 'walk', targetNode: 'pers_press', carryBox: false, carryEcobag: false },
          { type: 'act', duration: 2.1, pose: 'position-press', faceAngle: Math.PI },
          { type: 'act', duration: 4.0, pose: 'work-press', faceAngle: Math.PI },
          { type: 'act', duration: 2.0, pose: 'remove-press', faceAngle: Math.PI },
        ];
        return;
      }

      const roll = Math.random();

      if (roll < 0.36 && costuraPickupOwner === null) {
        costuraPickupOwner = w.id;
        w.holdingPickupLock = true;
        w.activeKind = 'fetch-costura-bags';
        w.queue = [
          { type: 'walk', targetNode: 'costura_pickup', carryBox: false, carryEcobag: false },
          {
            type: 'act',
            duration: 2.0,
            pose: 'organize-bench',
            faceAngle: 0,
            carryEcobag: true,
          },
          { type: 'walk', targetNode: 'prod_c3', carryEcobag: true },
          { type: 'release-lock', lockName: 'costura_pickup' },
          { type: 'walk', targetNode: 'pers_printer', carryEcobag: true },
          { type: 'act', duration: 3.6, pose: 'prep-prints', faceAngle: Math.PI, carryEcobag: false },
          { type: 'walk', targetNode: 'pers_press', carryEcobag: false },
          { type: 'act', duration: 2.1, pose: 'position-press', faceAngle: Math.PI },
          { type: 'act', duration: 4.2, pose: 'work-press', faceAngle: Math.PI },
          { type: 'act', duration: 2.0, pose: 'remove-press', faceAngle: Math.PI },
        ];
        return;
      }

      if (roll < 0.56) {
        w.activeKind = 'work-button';
        w.queue = [
          { type: 'walk', targetNode: 'pers_button', carryBox: false, carryEcobag: false },
          { type: 'act', duration: 5.5, pose: 'work-button', faceAngle: Math.PI },
          { type: 'walk', targetNode: 'pers_press', carryBox: false },
          { type: 'act', duration: 2.1, pose: 'position-press', faceAngle: Math.PI },
          { type: 'act', duration: 4.0, pose: 'work-press', faceAngle: Math.PI },
          { type: 'act', duration: 2.0, pose: 'remove-press', faceAngle: Math.PI },
        ];
        return;
      }

      if (roll < 0.84) {
        w.activeKind = 'prep-prints';
        w.queue = buildPersonalizacaoSteps();
        return;
      }

      if (roll < 0.91 && tryScheduleWater(w, 'work-press')) return;
      if (roll < 0.97 && tryScheduleBathroom(w, 'work-press')) return;

      w.activeKind = 'work-press';
      w.queue = buildPersonalizacaoSteps();
      return;
    }

    // 4. PROPRIETÁRIA / ESCRITÓRIO (owner — uses dedicated observation nodes away from stock lanes)
    if (nearBoundary) {
      w.activeKind = 'work-office';
      w.queue = [
        { type: 'walk', targetNode: 'office_seat', clipboard: false },
        { type: 'act', duration: 6.5, pose: 'seated-office', faceAngle: Math.PI },
      ];
      return;
    }

    const roll = Math.random();
    if (roll < 0.25) {
      w.activeKind = 'check-cabinet';
      w.queue = [
        { type: 'walk', targetNode: 'office_cabinet' },
        { type: 'act', duration: 4.5, pose: 'organize-shelf', faceAngle: Math.PI / 2, clipboard: true },
        { type: 'walk', targetNode: 'office_seat', clipboard: false },
        { type: 'act', duration: 10 + Math.random() * 4, pose: 'seated-office', faceAngle: Math.PI },
      ];
      return;
    }

    if (roll < 0.54) {
      w.activeKind = 'factory-tour';
      const tourStops: { node: NodeId; face: number }[] = [
        { node: 'owner_obs_emb', face: 0 },
        { node: 'owner_obs_pick', face: 0 },
        { node: 'owner_obs_prod', face: 0 },
        { node: 'owner_obs_pers', face: 0 },
      ];
      const stop1 = tourStops[c % tourStops.length];
      const stop2 = tourStops[(c + 1) % tourStops.length];
      w.queue = [
        { type: 'walk', targetNode: stop1.node, clipboard: true },
        { type: 'act', duration: 4.2, pose: 'talk', faceAngle: stop1.face, clipboard: true },
        { type: 'walk', targetNode: stop2.node, clipboard: true },
        { type: 'act', duration: 4.0, pose: 'inspect-cargo', faceAngle: stop2.face, clipboard: true },
        { type: 'walk', targetNode: 'office_seat', clipboard: false },
        { type: 'act', duration: 10 + Math.random() * 4, pose: 'seated-office', faceAngle: Math.PI },
      ];
      return;
    }

    if (roll < 0.68 && tryScheduleWater(w, 'work-office')) return;
    if (roll < 0.84 && tryScheduleBathroom(w, 'work-office')) return;

    w.activeKind = 'work-office';
    w.queue = [
      { type: 'walk', targetNode: 'office_seat', clipboard: false },
      { type: 'act', duration: 10 + Math.random() * 5, pose: 'seated-office', faceAngle: Math.PI },
    ];
  };

  // Biomechanical human kinematics with heel-strike/toe-off ankle articulation & smooth speed damping
  const applyRigPose = (
    rig: CharacterRig,
    pose: PoseMode,
    walkPhase: number,
    actionPhase: number,
    delta: number,
    speedNorm: number,
    isPressWorker: boolean
  ) => {
    const damp = 1 - Math.exp(-11 * delta);

    let targetHipY = rig.standingHipY;
    let pelvisX = 0;
    let pelvisRotY = 0;
    let torsoX = 0;
    let torsoY = 0;
    let torsoZ = 0;
    let headX = 0;
    let headY = 0;

    let shLX = 0;
    let shLZ = 0;
    let elLX = 0;
    let handLX = 0;
    let shRX = 0;
    let shRZ = 0;
    let elRX = 0;
    let handRX = 0;

    let hipLX = 0;
    let kneeLX = 0;
    let ankleLX = 0;
    let hipRX = 0;
    let kneeRX = 0;
    let ankleRX = 0;

    if (speedNorm > 0.05) {
      const m = speedNorm;
      const s = Math.sin(walkPhase);
      const c = Math.cos(walkPhase);
      const bob = (1 - Math.abs(c)) * 0.022 * m;
      targetHipY = rig.standingHipY + bob - 0.008 * m;
      pelvisX = s * 0.012 * m;
      pelvisRotY = s * 0.055 * m;
      torsoX = 0.045 * m;
      torsoY = -s * 0.05 * m;
      torsoZ = -s * 0.018 * m;
      headX = 0.02 * m;
      headY = Math.sin(actionPhase * 0.35) * 0.04 * m;

      // Asymmetric thigh swing (more forward extension, soft backward push-off)
      hipLX = (s > 0 ? s * 0.38 : s * 0.31) * m;
      hipRX = (-s > 0 ? -s * 0.38 : -s * 0.31) * m;

      // Swing knee flexion + subtle shock-absorbing stance cushion bend
      kneeLX = (Math.max(0, -s) * 0.52 + Math.max(0, c) * 0.1) * m;
      kneeRX = (Math.max(0, s) * 0.52 + Math.max(0, -c) * 0.1) * m;

      // Heel strike (dorsiflexion on forward contact) & toe push-off (plantarflexion behind)
      ankleLX = (s > 0.3 ? -0.18 * (s - 0.3) : s < -0.2 ? 0.22 * (-s - 0.2) : 0) * m;
      ankleRX = (-s > 0.3 ? -0.18 * (-s - 0.3) : -s < -0.2 ? 0.22 * (s - 0.2) : 0) * m;

      if (pose === 'push-cart') {
        torsoX = 0.15 * m;
        pelvisRotY = s * 0.03 * m;
        torsoY = 0;
        shLX = -0.84;
        elLX = -0.44;
        shRX = -0.84;
        elRX = -0.44;
      } else if (rig.carriedBox.visible || rig.carriedEcobag.visible) {
        torsoX = 0.06 * m;
        torsoY = 0;
        shLX = -0.62;
        elLX = -0.85;
        shRX = -0.62;
        elRX = -0.85;
      } else if (rig.clipboard.visible) {
        shLX = -0.52;
        elLX = -0.85;
        shRX = s * 0.26 * m;
        elRX = -0.18 - Math.max(0, -s) * 0.12 * m;
        handRX = -s * 0.08 * m;
      } else {
        shLX = -s * 0.31 * m;
        shLZ = -0.05;
        elLX = -0.16 - Math.max(0, s) * 0.15 * m;
        handLX = s * 0.08 * m;
        shRX = s * 0.31 * m;
        shRZ = 0.05;
        elRX = -0.16 - Math.max(0, -s) * 0.15 * m;
        handRX = -s * 0.08 * m;
      }
    } else if (pose === 'seated-sewing') {
      targetHipY = 0.49;
      torsoX = 0.16 + Math.sin(actionPhase * 1.4) * 0.015;
      headX = 0.16 + Math.sin(actionPhase * 0.6) * 0.025;
      headY = Math.sin(actionPhase * 0.42) * 0.06;
      hipLX = -Math.PI / 2 + 0.08;
      hipRX = -Math.PI / 2 + 0.08;
      kneeLX = Math.PI / 2 - 0.08;
      kneeRX = Math.PI / 2 - 0.08 + Math.sin(actionPhase * 2.4) * 0.045;
      ankleRX = Math.sin(actionPhase * 2.4) * 0.14;

      const feed = Math.sin(actionPhase * 2.1) * 0.065;
      shLX = -0.68 + feed;
      shLZ = -0.14;
      elLX = -0.78 - feed * 0.55;
      handLX = -0.08 + feed * 0.3;
      shRX = -0.68 - feed;
      shRZ = 0.14;
      elRX = -0.78 + feed * 0.55;
      handRX = -0.08 - feed * 0.3;
    } else if (pose === 'position-fabric') {
      const p = Math.sin(actionPhase * 1.6) * 0.11;
      targetHipY = 0.49;
      torsoX = 0.2;
      headX = 0.18;
      hipLX = -Math.PI / 2 + 0.08;
      hipRX = -Math.PI / 2 + 0.08;
      kneeLX = Math.PI / 2 - 0.08;
      kneeRX = Math.PI / 2 - 0.08;
      shLX = -0.78 + p;
      shLZ = -0.1;
      elLX = -0.58;
      shRX = -0.78 - p;
      shRZ = 0.1;
      elRX = -0.58;
    } else if (pose === 'remove-piece') {
      const sweep = Math.sin(actionPhase * 1.25);
      targetHipY = 0.49;
      torsoX = 0.12;
      torsoY = sweep * 0.17;
      headX = 0.12;
      headY = sweep * 0.17;
      hipLX = -Math.PI / 2 + 0.08;
      hipRX = -Math.PI / 2 + 0.08;
      kneeLX = Math.PI / 2 - 0.08;
      kneeRX = Math.PI / 2 - 0.08;
      shLX = -0.62 - sweep * 0.14;
      shLZ = -0.14;
      elLX = -0.82;
      shRX = -0.62 - sweep * 0.14;
      shRZ = 0.14;
      elRX = -0.82;
    } else if (pose === 'seated-office') {
      targetHipY = 0.49;
      torsoX = 0.08;
      headX = 0.06 + Math.sin(actionPhase * 0.45) * 0.03;
      headY = Math.sin(actionPhase * 0.28) * 0.1;
      hipLX = -Math.PI / 2 + 0.06;
      hipRX = -Math.PI / 2 + 0.06;
      kneeLX = Math.PI / 2 - 0.06;
      kneeRX = Math.PI / 2 - 0.06;
      const typeL = Math.sin(actionPhase * 4.2) * 0.038;
      const typeR = Math.cos(actionPhase * 4.2) * 0.038;
      shLX = -0.52 + typeL;
      shLZ = -0.1;
      elLX = -0.92;
      shRX = -0.52 + typeR;
      shRZ = 0.1;
      elRX = -0.92;
    } else if (pose === 'seated-stall') {
      targetHipY = 0.52;
      torsoX = 0.04;
      hipLX = -Math.PI / 2 + 0.12;
      hipRX = -Math.PI / 2 + 0.12;
      kneeLX = Math.PI / 2 - 0.12;
      kneeRX = Math.PI / 2 - 0.12;
      shLX = -0.35;
      elLX = -0.65;
      shRX = -0.35;
      elRX = -0.65;
    } else if (pose === 'use-soap') {
      torsoX = 0.08;
      torsoY = -0.16;
      headX = 0.12;
      headY = -0.15;
      shLX = -0.88 - Math.sin(actionPhase * 2.8) * 0.09;
      shLZ = -0.22;
      elLX = -0.45;
      shRX = -0.45;
      elRX = -0.7;
    } else if (pose === 'wash-hands') {
      const rub = Math.sin(actionPhase * 4.0) * 0.075;
      torsoX = 0.14;
      headX = 0.18;
      shLX = -0.78 + rub;
      shLZ = 0.12;
      elLX = -0.68;
      shRX = -0.78 - rub;
      shRZ = -0.12;
      elRX = -0.68;
    } else if (pose === 'dry-hands') {
      const pat = Math.sin(actionPhase * 3.4) * 0.09;
      torsoX = 0.06;
      torsoY = 0.14;
      headX = 0.1;
      headY = 0.14;
      shLX = -0.62;
      elLX = -0.82;
      shRX = -0.95 + pat;
      shRZ = 0.18;
      elRX = -0.52 - pat * 0.5;
    } else if (pose === 'fill-water') {
      torsoX = 0.12;
      headX = 0.15;
      shLX = -0.98;
      shLZ = 0.06;
      elLX = -0.38;
      shRX = -0.95;
      shRZ = -0.06;
      elRX = -0.42;
    } else if (pose === 'drink-water') {
      const sip = (Math.sin(actionPhase * 1.4) + 1) * 0.5;
      torsoX = 0.02;
      headX = -0.1 * sip;
      shLX = -0.08;
      elLX = -0.2;
      shRX = -0.98 - sip * 0.36;
      elRX = -1.16 - sip * 0.34;
    } else if (pose === 'position-press' || pose === 'remove-press') {
      const reach = Math.sin(actionPhase * 1.7) * 0.11;
      torsoX = 0.11;
      headX = 0.14;
      shLX = -0.68 + reach;
      shLZ = -0.12;
      elLX = -0.62;
      shRX = -0.68 - reach;
      shRZ = 0.12;
      elRX = -0.62;
      if (isPressWorker && actors.heatPressUpperArm) {
        actors.heatPressUpperArm.rotation.x = THREE.MathUtils.lerp(
          actors.heatPressUpperArm.rotation.x,
          -0.52,
          damp
        );
      }
    } else if (pose === 'work-press') {
      torsoX = 0.15;
      headX = 0.14;
      shRX = -0.96;
      elRX = -0.44;
      shLX = -0.44;
      elLX = -0.68;
      if (isPressWorker && actors.heatPressUpperArm) {
        actors.heatPressUpperArm.rotation.x = THREE.MathUtils.lerp(
          actors.heatPressUpperArm.rotation.x,
          -0.04,
          damp
        );
      }
    } else if (pose === 'work-button') {
      // Cyclical button-maker workflow: place shell/art with left hand, pull press lever down with right arm
      const cyc = (Math.sin(actionPhase * 1.6) + 1) * 0.5; // 0 = placing materials, 1 = pressing lever
      torsoX = 0.1 + cyc * 0.06;
      torsoY = -0.08 + cyc * 0.08;
      headX = 0.16;
      shLX = -0.66 + cyc * 0.14;
      shLZ = -0.1;
      elLX = -0.68;
      shRX = -0.82 - cyc * 0.26;
      shRZ = 0.06;
      elRX = -0.58 + cyc * 0.24;
      if (isPressWorker && actors.buttonPressLever) {
        const targetLever = -0.35 + cyc * 0.68; // -0.35 open -> +0.33 pressed
        actors.buttonPressLever.rotation.x = THREE.MathUtils.lerp(
          actors.buttonPressLever.rotation.x,
          targetLever,
          damp
        );
      }
    } else if (pose === 'pack-boxes') {
      const fold = Math.sin(actionPhase * 2.0) * 0.14;
      torsoX = 0.12;
      torsoY = Math.sin(actionPhase * 0.75) * 0.08;
      headX = 0.16;
      shLX = -0.68 + fold;
      shLZ = 0.08;
      elLX = -0.64 - Math.abs(fold) * 0.5;
      shRX = -0.68 - fold;
      shRZ = -0.08;
      elRX = -0.64 - Math.abs(fold) * 0.5;
    } else if (pose === 'inspect-cargo') {
      torsoX = 0.06;
      headX = 0.1 + Math.sin(actionPhase * 1.0) * 0.07;
      headY = Math.sin(actionPhase * 0.65) * 0.16;
      shLX = -0.58;
      elLX = -0.88;
      shRX = -0.48 + Math.sin(actionPhase * 1.7) * 0.12;
      elRX = -0.78;
    } else if (pose === 'prep-prints' || pose === 'organize-bench' || pose === 'organize-shelf') {
      const reach = Math.sin(actionPhase * 1.4) * 0.12;
      torsoX = 0.08;
      torsoY = Math.sin(actionPhase * 0.65) * 0.08;
      headX = 0.1;
      if (rig.carriedBox.visible || rig.carriedEcobag.visible) {
        shLX = -0.64;
        elLX = -0.84;
        shRX = -0.64;
        elRX = -0.84;
      } else {
        shLX = -0.62 + reach;
        shLZ = -0.12;
        elLX = -0.7;
        shRX = -0.62 - reach;
        shRZ = 0.12;
        elRX = -0.7;
      }
    } else if (pose === 'talk') {
      const gesture = Math.sin(actionPhase * 1.65) * 0.13;
      torsoY = Math.sin(actionPhase * 0.55) * 0.07;
      headX = Math.sin(actionPhase * 1.2) * 0.07;
      headY = Math.cos(actionPhase * 0.65) * 0.11;
      shLX = rig.clipboard.visible ? -0.54 : -0.35 + gesture * 0.6;
      shLZ = -0.12;
      elLX = rig.clipboard.visible ? -0.86 : -0.75;
      shRX = -0.48 - gesture;
      shRZ = 0.14;
      elRX = -0.85 + gesture * 0.5;
    } else {
      // Natural breathing standing idle
      const breath = Math.sin(actionPhase * 0.9);
      torsoX = 0.02 + breath * 0.01;
      headY = Math.sin(actionPhase * 0.35) * 0.12;
      shLX = -0.05;
      shLZ = -0.06;
      elLX = -0.18;
      shRX = -0.05;
      shRZ = 0.06;
      elRX = -0.18;
    }

    rig.pelvisPivot.position.y = THREE.MathUtils.lerp(rig.pelvisPivot.position.y, targetHipY, damp);
    rig.pelvisPivot.position.x = THREE.MathUtils.lerp(rig.pelvisPivot.position.x, pelvisX, damp);
    rig.pelvisPivot.rotation.y = THREE.MathUtils.lerp(rig.pelvisPivot.rotation.y, pelvisRotY, damp);
    rig.torsoGroup.rotation.x = THREE.MathUtils.lerp(rig.torsoGroup.rotation.x, torsoX, damp);
    rig.torsoGroup.rotation.y = THREE.MathUtils.lerp(rig.torsoGroup.rotation.y, torsoY, damp);
    rig.torsoGroup.rotation.z = THREE.MathUtils.lerp(rig.torsoGroup.rotation.z, torsoZ, damp);
    rig.headPivot.rotation.x = THREE.MathUtils.lerp(rig.headPivot.rotation.x, headX, damp);
    rig.headPivot.rotation.y = THREE.MathUtils.lerp(rig.headPivot.rotation.y, headY, damp);

    rig.armL.shoulder.rotation.x = THREE.MathUtils.lerp(rig.armL.shoulder.rotation.x, shLX, damp);
    rig.armL.shoulder.rotation.z = THREE.MathUtils.lerp(rig.armL.shoulder.rotation.z, shLZ, damp);
    rig.armL.elbow.rotation.x = THREE.MathUtils.lerp(rig.armL.elbow.rotation.x, elLX, damp);
    rig.armL.hand.rotation.x = THREE.MathUtils.lerp(rig.armL.hand.rotation.x, handLX, damp);

    rig.armR.shoulder.rotation.x = THREE.MathUtils.lerp(rig.armR.shoulder.rotation.x, shRX, damp);
    rig.armR.shoulder.rotation.z = THREE.MathUtils.lerp(rig.armR.shoulder.rotation.z, shRZ, damp);
    rig.armR.elbow.rotation.x = THREE.MathUtils.lerp(rig.armR.elbow.rotation.x, elRX, damp);
    rig.armR.hand.rotation.x = THREE.MathUtils.lerp(rig.armR.hand.rotation.x, handRX, damp);

    rig.legL.hip.rotation.x = THREE.MathUtils.lerp(rig.legL.hip.rotation.x, hipLX, damp);
    rig.legL.knee.rotation.x = THREE.MathUtils.lerp(rig.legL.knee.rotation.x, kneeLX, damp);
    rig.legL.ankle.rotation.x = THREE.MathUtils.lerp(rig.legL.ankle.rotation.x, ankleLX, damp);
    rig.legR.hip.rotation.x = THREE.MathUtils.lerp(rig.legR.hip.rotation.x, hipRX, damp);
    rig.legR.knee.rotation.x = THREE.MathUtils.lerp(rig.legR.knee.rotation.x, kneeRX, damp);
    rig.legR.ankle.rotation.x = THREE.MathUtils.lerp(rig.legR.ankle.rotation.x, ankleRX, damp);
  };

  const advanceStep = (w: WorkerState) => {
    if (w.queue.length === 0) {
      scheduleNextTask(w);
    }
    const step = w.queue.shift();
    if (!step) return;

    if (step.type === 'signal') {
      const s = step.signalName;
      if (s === 'unload-truck-0' || s === 'unload-truck-1' || s === 'unload-truck-2' || s === 'unload-truck-3') {
        const idx = Number(s.slice(-1));
        if (actors.truck.cargoItems[idx]) actors.truck.cargoItems[idx].visible = false;
        if (actors.stagingBoxes[idx]) actors.stagingBoxes[idx].visible = true;
      } else if (s === 'pick-staging-0' || s === 'pick-staging-1' || s === 'pick-staging-2' || s === 'pick-staging-3') {
        const idx = Number(s.slice(-1));
        if (actors.stagingBoxes[idx]) actors.stagingBoxes[idx].visible = false;
      } else if (s === 'show-cart-box-0' || s === 'show-cart-box-1' || s === 'show-cart-box-2' || s === 'show-cart-box-3') {
        const idx = Number(s.slice(-1));
        if (actors.cartBoxes[idx]) actors.cartBoxes[idx].visible = true;
      } else if (s === 'hide-cart-box-3') {
        if (actors.cartBoxes[3]) actors.cartBoxes[3].visible = false;
      } else if (s === 'hide-cart-box-2') {
        if (actors.cartBoxes[2]) actors.cartBoxes[2].visible = false;
      } else if (s === 'hide-cart-box-1') {
        if (actors.cartBoxes[1]) actors.cartBoxes[1].visible = false;
      } else if (s === 'hide-cart-box-0' || s === 'hide-cart-all') {
        setCartBoxesCount(0);
      } else if (s === 'show-cart-all') {
        setCartBoxesCount(4);
      } else if (s === 'driver-dismiss') {
        driverState = 'returning';
        if (truckState === 'waiting-unload') {
          truckState = 'closing-doors';
        }
      } else if (s === 'delivery-complete') {
        deliveryPending = false;
        deliveryClaimed = false;
      } else if (s === 'went-offsite') {
        w.rig.root.visible = false;
        w.activeKind = w.activeKind === 'leaving-lunch' ? 'at-lunch' : 'offsite';
      }
      advanceStep(w);
      return;
    }

    if (step.type === 'stall-door' && step.stallId && step.stallAngle !== undefined) {
      stallTargets[step.stallId] = step.stallAngle;
      if (step.stallAngle < 0.1) {
        w.insideStall = step.stallId;
      } else if (step.stallAngle > 0.3) {
        w.insideStall = null;
      }
      w.pose = 'standing-idle';
      w.stepTimer = step.duration ?? 0.35;
      return;
    }

    if (step.type === 'release-lock') {
      if (
        (step.lockName === 'b1s1' ||
          step.lockName === 'b1s2' ||
          step.lockName === 'b2s1' ||
          step.lockName === 'b2s2') &&
        stallOwners[step.lockName] === w.id
      ) {
        stallOwners[step.lockName] = null;
        stallTargets[step.lockName] = 0.42;
        w.heldStallLock = null;
        w.insideStall = null;
      } else if (step.lockName === 'cooler' && coolerOwner === w.id) {
        coolerOwner = null;
        w.heldCoolerLock = false;
      } else if (step.lockName === 'cart' && cartOwner === w.id) {
        cartOwner = null;
        w.holdingCartLock = false;
      } else if (step.lockName === 'costura_pickup' && costuraPickupOwner === w.id) {
        costuraPickupOwner = null;
        w.holdingPickupLock = false;
      } else if (step.lockName === 'break' && w.holdingBreakLock) {
        breakCount = Math.max(0, breakCount - 1);
        w.holdingBreakLock = false;
      }
      advanceStep(w);
      return;
    }

    if (step.type === 'walk' && step.targetNode) {
      if (step.carryBox !== undefined) w.rig.carriedBox.visible = step.carryBox;
      if (step.carryEcobag !== undefined) w.rig.carriedEcobag.visible = step.carryEcobag;
      w.rig.drinkingCup.visible = false;
      if (step.clipboard !== undefined) w.rig.clipboard.visible = step.clipboard;
      w.rig.cleaningMop.visible = false;
      w.isSeated = false;

      const penalty = new Map<NodeId, number>();
      workers.forEach((other) => {
        if (other.id === w.id || !other.rig.root.visible) return;
        const ox = other.rig.root.position.x;
        const oz = other.rig.root.position.z;
        (Object.keys(NODES) as NodeId[]).forEach((nid) => {
          const n = NODES[nid];
          if (Math.hypot(n.x - ox, n.z - oz) < 1.15) {
            penalty.set(nid, (penalty.get(nid) ?? 0) + 3.5);
          }
        });
        for (let k = other.walkIndex; k < other.walkPath.length; k++) {
          const nid = other.walkPath[k];
          penalty.set(nid, (penalty.get(nid) ?? 0) + 1.4);
        }
      });
      if (!w.holdingCartLock) {
        const cx = actors.activeCart.position.x;
        const cz = actors.activeCart.position.z;
        (Object.keys(NODES) as NodeId[]).forEach((nid) => {
          const n = NODES[nid];
          if (Math.hypot(n.x - cx, n.z - cz) < 0.95) {
            penalty.set(nid, (penalty.get(nid) ?? 0) + 6.0);
          }
        });
      }

      // Keep unauthorized workers out of Almoxarifado racks & keep seamstresses out of other sector work zones
      if (w.id !== 'stock-worker') {
        const almoxInternal: NodeId[] = [
          'almox_n_west',
          'almox_n_mid',
          'almox_a1_a4',
          'almox_a2_a5',
          'almox_a6_work',
          'almox_a7_a8',
          'almox_a8_a9',
          'almox_south_l',
          'almox_south_r',
          'almox_cart_approach',
        ];
        almoxInternal.forEach((nid) => penalty.set(nid, (penalty.get(nid) ?? 0) + 60));
      }
      if (w.id === 'seamstress-1' || w.id === 'seamstress-2') {
        const forbiddenSeam: NodeId[] = [
          'pers_entry',
          'pers_behind_chair',
          'pers_printer',
          'pers_press',
          'pers_button',
          'office_door',
          'office_inside',
          'office_cabinet',
          'office_chair_approach',
          'office_seat',
          'picking_north',
          'picking_ne',
          'picking_east',
          'embalagem_north',
          'embalagem_ne',
          'embalagem_east',
          'waste_station',
        ];
        forbiddenSeam.forEach((nid) => penalty.set(nid, (penalty.get(nid) ?? 0) + 60));
      }

      w.walkPath = findPath(w.currentNode, step.targetNode, penalty);
      w.walkIndex = w.walkPath.length > 1 ? 1 : 0;
      w.pose = 'walking';
      return;
    }

    if (step.type === 'cart-grab') {
      if (cartOwner !== null && cartOwner !== w.id) {
        w.queue = [];
        advanceStep(w);
        return;
      }
      cartOwner = w.id;
      w.holdingCartLock = true;
      w.rig.carriedBox.visible = false;
      w.rig.carriedEcobag.visible = false;
      w.rig.clipboard.visible = false;
      w.rig.cleaningMop.visible = false;
      w.pose = 'push-cart';
      w.stepTimer = step.duration ?? 0.25;
      return;
    }

    if ((step.type === 'cart-push' || step.type === 'cart-return') && step.cartRoute) {
      w.rig.carriedBox.visible = false;
      w.rig.carriedEcobag.visible = false;
      w.rig.drinkingCup.visible = false;
      w.rig.clipboard.visible = false;
      w.rig.cleaningMop.visible = false;
      w.isSeated = false;
      w.activeCartRoute = step.cartRoute;
      w.cartIdx = 1;
      w.cartReturning = step.type === 'cart-return';
      w.pose = 'push-cart';
      return;
    }

    if (step.type === 'cart-park-align') {
      w.pose = 'standing-idle';
      w.stepTimer = step.duration ?? 0.4;
      return;
    }

    if (step.type === 'act') {
      w.pose = step.pose ?? 'standing-idle';
      w.isSeated =
        w.pose === 'seated-sewing' ||
        w.pose === 'position-fabric' ||
        w.pose === 'remove-piece' ||
        w.pose === 'seated-office' ||
        w.pose === 'seated-stall';
      w.stepTimer = step.duration ?? 4;
      if (step.faceAngle !== undefined) w.targetRotY = step.faceAngle;
      if (step.carryBox !== undefined) w.rig.carriedBox.visible = step.carryBox;
      if (step.carryEcobag !== undefined) w.rig.carriedEcobag.visible = step.carryEcobag;
      if (step.clipboard !== undefined) w.rig.clipboard.visible = step.clipboard;
      w.rig.cleaningMop.visible = false;
      w.rig.drinkingCup.visible = Boolean(step.drinkCup);
    }
  };

  const updateTruckAndDriver = (delta: number) => {
    const tGroup = actors.truck.group;
    const driveSpeed = 3.6;

    if (truckState === 'away') {
      const canMorning =
        !morningDeliveryDone &&
        shiftPhase === 'morning-shift' &&
        simMinutes >= 7 * 60 + 38 &&
        simMinutes <= 8 * 60 + 30;
      const canAfternoon =
        !afternoonDeliveryDone &&
        shiftPhase === 'afternoon-shift' &&
        simMinutes >= 13 * 60 + 2 &&
        simMinutes <= 14 * 60 + 5;

      if (canMorning || canAfternoon) {
        if (canMorning) morningDeliveryDone = true;
        else afternoonDeliveryDone = true;
        resetTruckAndStaging();
        truckDoorAngle = 0;
        actors.truck.rearDoorL.rotation.y = 0;
        actors.truck.rearDoorR.rotation.y = 0;
        tGroup.position.set(TRUCK_X, ROAD_Y, TRUCK_START_Z);
        tGroup.visible = true;
        truckState = 'arriving';
      }
      return;
    }

    if (truckState === 'arriving') {
      const dz = TRUCK_PARK_Z - tGroup.position.z;
      const step = Math.min(Math.abs(dz), driveSpeed * delta);
      tGroup.position.z -= step;
      actors.truck.wheels.forEach((wh) => {
        wh.rotation.x -= step / 0.36;
      });
      if (Math.abs(tGroup.position.z - TRUCK_PARK_Z) < 0.04) {
        tGroup.position.z = TRUCK_PARK_Z;
        truckState = 'opening-doors';
      }
      return;
    }

    if (truckState === 'opening-doors') {
      truckDoorAngle = Math.min(1.88, truckDoorAngle + delta * 2.1);
      actors.truck.rearDoorL.rotation.y = -truckDoorAngle;
      actors.truck.rearDoorR.rotation.y = truckDoorAngle;
      if (truckDoorAngle >= 1.87) {
        truckState = 'waiting-unload';
        deliveryPending = true;
        deliveryClaimed = false;
        driverState = 'standing';
        actors.deliveryDriver.root.position.set(13.15, ROAD_Y, 2.95);
        actors.deliveryDriver.root.rotation.y = -Math.PI * 0.55;
        actors.deliveryDriver.root.visible = true;
        actors.deliveryDriver.clipboard.visible = true;

        const sw = byId.get('stock-worker');
        if (
          sw &&
          sw.activeKind !== 'truck-delivery' &&
          shiftPhase !== 'lunch-exit' &&
          shiftPhase !== 'closing-prep' &&
          shiftPhase !== 'closing-exit'
        ) {
          dispatchStockWorkerToTruck(sw);
        }
      }
      return;
    }

    if (truckState === 'waiting-unload') {
      if (driverState === 'standing') {
        driverActionPhase += delta * 2.8;
        const stockW = byId.get('stock-worker');
        const stockOutside =
          stockW &&
          stockW.rig.root.position.x > 9.5 &&
          stockW.activeKind === 'truck-delivery';
        const dPose: PoseMode = stockOutside ? 'talk' : 'inspect-cargo';
        applyRigPose(actors.deliveryDriver, dPose, 0, driverActionPhase, delta, 0, false);
      }
      return;
    }

    if (truckState === 'closing-doors') {
      if (driverState === 'returning') {
        actors.deliveryDriver.root.visible = false;
        driverState = 'hidden';
      }
      truckDoorAngle = Math.max(0, truckDoorAngle - delta * 1.45);
      actors.truck.rearDoorL.rotation.y = -truckDoorAngle;
      actors.truck.rearDoorR.rotation.y = truckDoorAngle;
      if (truckDoorAngle <= 0.01) {
        truckState = 'departing';
      }
      return;
    }

    if (truckState === 'departing') {
      const step = driveSpeed * delta;
      tGroup.position.z -= step;
      actors.truck.wheels.forEach((wh) => {
        wh.rotation.x -= step / 0.36;
      });
      if (tGroup.position.z <= TRUCK_END_Z) {
        tGroup.visible = false;
        truckState = 'away';
      }
    }
  };

  const syncWorkdaySchedule = () => {
    if (shiftPhase === 'pre-open' && simMinutes >= 7 * 60) {
      shiftPhase = 'arrival';
      workers.forEach((w) => enqueueEntryToWorkstation(w, w.index * 0.9));
      return;
    }

    if (shiftPhase === 'arrival') {
      const allInside = workers.every(
        (w) => w.activeKind !== 'arriving' || w.currentNode === w.homeNode
      );
      if (allInside || simMinutes >= 7 * 60 + 25) {
        shiftPhase = 'morning-shift';
      }
      return;
    }

    if (shiftPhase === 'morning-shift' && simMinutes >= 11 * 60) {
      shiftPhase = 'lunch-exit';
      dismissTruckIfInterrupted();
      workers.forEach((w) => enqueueExitOutside(w, 'leaving-lunch', w.index * 0.85));
      return;
    }

    if ((shiftPhase === 'lunch-break' || shiftPhase === 'lunch-exit') && simMinutes >= 12 * 60) {
      shiftPhase = 'lunch-return';
      workers.forEach((w) => enqueueEntryToWorkstation(w, w.index * 0.9));
      if (
        cartOwner === null &&
        Math.hypot(actors.activeCart.position.x - CART_NODES.c_park.x, actors.activeCart.position.z - CART_NODES.c_park.z) > 0.35
      ) {
        actors.activeCart.position.set(CART_NODES.c_park.x, FLOOR_Y, CART_NODES.c_park.z);
        actors.activeCart.rotation.y = 0;
        setCartBoxesCount(0);
      }
      return;
    }

    if (shiftPhase === 'lunch-exit') {
      const allGone = workers.every((w) => !w.rig.root.visible);
      if (allGone) {
        shiftPhase = 'lunch-break';
      }
      return;
    }

    if (shiftPhase === 'lunch-return') {
      const allBack = workers.every(
        (w) => w.activeKind !== 'arriving' || w.currentNode === w.homeNode
      );
      if (allBack || simMinutes >= 12 * 60 + 25) {
        shiftPhase = 'afternoon-shift';
      }
      return;
    }

    if (shiftPhase === 'afternoon-shift' && simMinutes >= 15 * 60 + 52) {
      shiftPhase = 'closing-prep';
      dismissTruckIfInterrupted();
      workers.forEach((w) => enqueueClosingPrep(w));
      return;
    }

    if (shiftPhase === 'closing-prep' && simMinutes >= 16 * 60) {
      shiftPhase = 'closing-exit';
      dismissTruckIfInterrupted();
      workers.forEach((w) => enqueueExitOutside(w, 'leaving-home', w.index * 0.85));
      return;
    }

    if (shiftPhase === 'closing-exit') {
      const allGone = workers.every((w) => !w.rig.root.visible);
      if (allGone) {
        shiftPhase = 'closed';
      }
      return;
    }

    if (shiftPhase === 'closed' && simMinutes >= 16 * 60 + 55) {
      simMinutes = 6 * 60 + 58;
      shiftPhase = 'pre-open';
      morningDeliveryDone = false;
      afternoonDeliveryDone = false;
      setCartBoxesCount(0);
      resetTruckAndStaging();
      workers.forEach((w) => {
        const sn = NODES[w.offsiteNode];
        w.currentNode = w.offsiteNode;
        w.rig.root.position.set(sn.x, groundHeightAt(sn.x, sn.z), sn.z);
        w.rig.root.rotation.y = Math.PI;
        w.rig.root.visible = true;
        w.activeKind = 'offsite';
        w.resumableKind = null;
        w.queue = [
          { type: 'act', duration: 0.4 + w.index * 0.9, pose: 'standing-idle', faceAngle: Math.PI },
        ];
        w.stepTimer = 0.4 + w.index * 0.9;
      });
    }
  };

  const getNavPriority = (w: WorkerState): number => {
    let p = 10 - w.index;
    if (w.holdingCartLock) p += 40;
    if (
      w.activeKind === 'leaving-lunch' ||
      w.activeKind === 'leaving-home' ||
      w.activeKind === 'truck-delivery'
    ) {
      p += 20;
    }
    if (w.insideStall !== null || w.rig.root.position.z < -2.1) p += 15;
    return p;
  };

  // Enforces strict 0.60m personal space across ALL visible workers (walking AND seated!)
  const enforceWorkerSeparation = () => {
    const MIN_SEP = 0.6;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < workers.length; i++) {
        const a = workers[i];
        if (!a.rig.root.visible) continue;
        for (let j = i + 1; j < workers.length; j++) {
          const b = workers[j];
          if (!b.rig.root.visible) continue;
          if (a.isSeated && b.isSeated) continue;
          if ((a.insideStall !== null) !== (b.insideStall !== null)) continue;

          const dx = b.rig.root.position.x - a.rig.root.position.x;
          const dz = b.rig.root.position.z - a.rig.root.position.z;
          const d = Math.hypot(dx, dz);
          if (d >= MIN_SEP) continue;

          const overlap = MIN_SEP - d;
          const nx = d > 0.001 ? dx / d : 1;
          const nz = d > 0.001 ? dz / d : 0;

          if (a.isSeated || (a.holdingCartLock && !b.holdingCartLock && !b.isSeated)) {
            const [sx, sz] = resolveObstacleCollision(
              b,
              b.rig.root.position.x + nx * overlap,
              b.rig.root.position.z + nz * overlap
            );
            b.rig.root.position.x = sx;
            b.rig.root.position.z = sz;
            b.rig.root.position.y = groundHeightAt(sx, sz);
          } else if (b.isSeated || (b.holdingCartLock && !a.holdingCartLock)) {
            const [sx, sz] = resolveObstacleCollision(
              a,
              a.rig.root.position.x - nx * overlap,
              a.rig.root.position.z - nz * overlap
            );
            a.rig.root.position.x = sx;
            a.rig.root.position.z = sz;
            a.rig.root.position.y = groundHeightAt(sx, sz);
          } else {
            const push = overlap * 0.5;
            const [ax, az] = resolveObstacleCollision(
              a,
              a.rig.root.position.x - nx * push,
              a.rig.root.position.z - nz * push
            );
            a.rig.root.position.x = ax;
            a.rig.root.position.z = az;
            a.rig.root.position.y = groundHeightAt(ax, az);

            const [bx, bz] = resolveObstacleCollision(
              b,
              b.rig.root.position.x + nx * push,
              b.rig.root.position.z + nz * push
            );
            b.rig.root.position.x = bx;
            b.rig.root.position.z = bz;
            b.rig.root.position.y = groundHeightAt(bx, bz);
          }
        }
      }
    }
  };

  const update = (rawDelta: number) => {
    const delta = Math.min(rawDelta, 0.08);
    chatCooldown = Math.max(0, chatCooldown - delta);

    simMinutes += delta * SIM_MINUTES_PER_SEC;
    syncWorkdaySchedule();
    updateTruckAndDriver(delta);

    const doorDamp = 1 - Math.exp(-8.5 * delta);
    (['b1s1', 'b1s2', 'b2s1', 'b2s2'] as StallId[]).forEach((sid) => {
      const ctrl =
        sid === 'b1s1'
          ? actors.stallDoors.bath1S1
          : sid === 'b1s2'
            ? actors.stallDoors.bath1S2
            : sid === 'b2s1'
              ? actors.stallDoors.bath2S1
              : actors.stallDoors.bath2S2;
      ctrl.setAngle(THREE.MathUtils.lerp(ctrl.getAngle(), stallTargets[sid], doorDamp));
    });

    const seamIds: WorkerId[] = ['seamstress-1', 'seamstress-2'];
    seamIds.forEach((sid, idx) => {
      const wheel = actors.sewingWheels[idx];
      const sw = byId.get(sid);
      if (wheel && sw && sw.pose === 'seated-sewing') {
        wheel.rotation.x += delta * 9.5;
      }
    });

    const pressWorker = byId.get('press-worker');
    if (actors.heatPressUpperArm && pressWorker && pressWorker.pose !== 'work-press') {
      actors.heatPressUpperArm.rotation.x = THREE.MathUtils.lerp(
        actors.heatPressUpperArm.rotation.x,
        -0.52,
        1 - Math.exp(-6 * delta)
      );
    }
    if (actors.buttonPressLever && pressWorker && pressWorker.pose !== 'work-button') {
      actors.buttonPressLever.rotation.x = THREE.MathUtils.lerp(
        actors.buttonPressLever.rotation.x,
        -0.35,
        1 - Math.exp(-6 * delta)
      );
    }

    for (let i = 0; i < workers.length; i++) {
      const w = workers[i];
      if (!w.rig.root.visible) continue;
      let targetSpeedNorm = 0;
      w.actionPhase += delta * 3.0;

      if (w.activeCartRoute.length > 0 && w.cartIdx < w.activeCartRoute.length) {
        const dest = CART_NODES[w.activeCartRoute[w.cartIdx]];
        const cartPos = actors.activeCart.position;
        const dx = dest.x - cartPos.x;
        const dz = dest.z - cartPos.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.05) {
          cartPos.x = dest.x;
          cartPos.z = dest.z;
          cartPos.y = groundHeightAt(cartPos.x, cartPos.z);
          w.cartIdx++;
          if (w.cartIdx >= w.activeCartRoute.length) {
            w.activeCartRoute = [];
            if (w.cartReturning) {
              w.currentNode = 'almox_cart_approach';
            } else {
              if (Math.abs(dest.x - -1.35) < 0.2) w.currentNode = 'picking_north';
              else if (Math.abs(dest.x - 0.9) < 0.2) w.currentNode = 'prod_c2';
              else if (Math.abs(dest.z - 2.25) < 0.2) w.currentNode = 'embalagem_south';
              else if (dest.x > 10.5) w.currentNode = 'ext_cart_load_spot';
              else w.currentNode = 'prod_pers';
            }
            advanceStep(w);
          }
        } else {
          targetSpeedNorm = 0.85;
          w.walkPhase += delta * 6.8;
          const speed = w.activeKind === 'truck-delivery' ? 1.62 : 1.34;
          const dirX = dx / dist;
          const dirZ = dz / dist;

          const targetCartRot = Math.atan2(dirZ, -dirX);
          actors.activeCart.rotation.y = lerpAngle(
            actors.activeCart.rotation.y,
            targetCartRot,
            1 - Math.exp(-7.5 * delta)
          );
          let rotDiff = ((targetCartRot - actors.activeCart.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
          if (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
          const turnScale = Math.abs(rotDiff) > 0.4 ? 0.25 : 1.0;

          const step = Math.min(dist, speed * turnScale * delta);
          cartPos.x += dirX * step;
          cartPos.z += dirZ * step;
          cartPos.y = groundHeightAt(cartPos.x, cartPos.z);

          // Follow the physical push handle smoothly at natural walking speed without teleporting across corners
          const cartRot = actors.activeCart.rotation.y;
          const wx = cartPos.x + Math.cos(cartRot) * 0.78;
          const wz = cartPos.z - Math.sin(cartRot) * 0.78;
          const wdx = wx - w.rig.root.position.x;
          const wdz = wz - w.rig.root.position.z;
          const wDist = Math.hypot(wdx, wdz);
          if (wDist > 0.001) {
            const maxWStep = Math.min(wDist, 2.0 * delta);
            w.rig.root.position.x += (wdx / wDist) * maxWStep;
            w.rig.root.position.z += (wdz / wDist) * maxWStep;
          }
          w.rig.root.position.y = groundHeightAt(w.rig.root.position.x, w.rig.root.position.z);
          w.targetRotY = Math.atan2(cartPos.x - w.rig.root.position.x, cartPos.z - w.rig.root.position.z);
        }
      } else if (w.walkPath.length > 0 && w.walkIndex < w.walkPath.length) {
        const nodeId = w.walkPath[w.walkIndex];
        const dest = NODES[nodeId];
        const pos = w.rig.root.position;
        const dx = dest.x - pos.x;
        const dz = dest.z - pos.z;
        const dist = Math.hypot(dx, dz);

        let blocked = false;
        let speedScale = 1.0;
        let steerX = 0;
        let steerZ = 0;
        const dirX = dist > 0.001 ? dx / dist : 0;
        const dirZ = dist > 0.001 ? dz / dist : 0;
        const myPrio = getNavPriority(w);

        for (let j = 0; j < workers.length; j++) {
          if (i === j) continue;
          const other = workers[j];
          if (!other.rig.root.visible) continue;
          if ((w.insideStall !== null) !== (other.insideStall !== null)) continue;

          const odx = other.rig.root.position.x - pos.x;
          const odz = other.rig.root.position.z - pos.z;
          const oDist = Math.hypot(odx, odz);
          if (oDist < 1.38 && dist > 0.06) {
            const dot = (odx * dirX + odz * dirZ) / (oDist + 0.0001);
            if (dot > 0.1) {
              const cross = dirX * odz - dirZ * odx;
              const sideSign = cross >= 0 ? -1 : 1;
              const latX = -dirZ * sideSign;
              const latZ = dirX * sideSign;
              const [probeX, probeZ] = resolveObstacleCollision(
                w,
                pos.x + latX * 0.38,
                pos.z + latZ * 0.38
              );
              const lateralClearance = Math.hypot(probeX - pos.x, probeZ - pos.z);

              if (oDist < 0.85 && dot > 0.35) {
                const otherPrio = getNavPriority(other);
                if (other.holdingCartLock || other.walkPath.length === 0 || myPrio < otherPrio) {
                  blocked = true;
                  break;
                }
              }

              if (lateralClearance > 0.18) {
                const strength = (1.38 - oDist) / 1.38;
                steerX += latX * strength * 0.95;
                steerZ += latZ * strength * 0.95;
                speedScale = Math.min(speedScale, Math.max(0.55, oDist / 1.1));
              }

              if (oDist < 0.72 && dot > 0.4 && other.holdingCartLock) {
                blocked = true;
                break;
              }
            }
          }
        }

        if (blocked) {
          w.yieldTimer += delta;
          w.pose = 'standing-idle';
          if (w.yieldTimer > 1.8) {
            w.yieldTimer = 0;
            const goalNode = w.walkPath[w.walkPath.length - 1];
            const nearNode = findNearestNode(pos.x, pos.z);
            const penalty = new Map<NodeId, number>();
            workers.forEach((other) => {
              if (other.id === w.id || !other.rig.root.visible) return;
              (Object.keys(NODES) as NodeId[]).forEach((nid) => {
                const n = NODES[nid];
                if (Math.hypot(n.x - other.rig.root.position.x, n.z - other.rig.root.position.z) < 1.35) {
                  penalty.set(nid, (penalty.get(nid) ?? 0) + 8.0);
                }
              });
            });
            w.walkPath = findPath(nearNode, goalNode, penalty);
            w.walkIndex = w.walkPath.length > 1 ? 1 : 0;
          }
        } else {
          w.yieldTimer = 0;
          w.pose = 'walking';
        }

        const isIntermediate = w.walkIndex < w.walkPath.length - 1;
        const isWideNode =
          nodeId === 'gate_in' ||
          nodeId === 'gate_out' ||
          nodeId === 'ext_plaza' ||
          nodeId === 'ext_lane_1' ||
          nodeId === 'ext_lane_2' ||
          nodeId.startsWith('prod_') ||
          nodeId.startsWith('embalagem_');
        const arriveRadius = isIntermediate ? (isWideNode ? 0.22 : 0.12) : 0.06;

        if (dist < arriveRadius) {
          if (!isIntermediate) {
            pos.x = dest.x;
            pos.z = dest.z;
            pos.y = groundHeightAt(pos.x, pos.z);
          }
          w.currentNode = nodeId;
          w.walkIndex++;
          if (w.walkIndex >= w.walkPath.length) {
            w.walkPath = [];
            advanceStep(w);
          }
        } else if (!blocked) {
          const rush =
            shiftPhase === 'lunch-exit' ||
            shiftPhase === 'lunch-return' ||
            shiftPhase === 'arrival' ||
            shiftPhase === 'closing-exit' ||
            w.activeKind === 'truck-delivery';
          const baseSpeed = rush ? 1.66 : 1.38;
          // Natural smooth deceleration into final waypoint
          const decel = !isIntermediate && dist < 0.35 ? Math.max(0.45, dist / 0.35) : 1.0;
          targetSpeedNorm = speedScale * decel;

          w.walkPhase += delta * (7.2 * Math.max(0.55, w.moveSpeedNorm));
          const step = Math.min(dist, baseSpeed * targetSpeedNorm * delta);
          let moveX = dirX + steerX;
          let moveZ = dirZ + steerZ;
          const mLen = Math.hypot(moveX, moveZ) || 1;
          moveX /= mLen;
          moveZ /= mLen;

          const rawX = pos.x + moveX * step;
          const rawZ = pos.z + moveZ * step;
          const [safeX, safeZ] = resolveObstacleCollision(w, rawX, rawZ);
          pos.x = safeX;
          pos.z = safeZ;
          pos.y = groundHeightAt(pos.x, pos.z);
          w.targetRotY = Math.atan2(dirX, dirZ);
        }
      } else {
        if (w.queue.length === 0 && w.stepTimer <= 0) {
          advanceStep(w);
        } else {
          if (w.holdingCartLock && w.activeCartRoute.length === 0 && w.pose === 'standing-idle') {
            actors.activeCart.rotation.y = lerpAngle(
              actors.activeCart.rotation.y,
              0,
              1 - Math.exp(-9 * delta)
            );
          }
          w.stepTimer -= delta;
          if (w.stepTimer <= 0) {
            advanceStep(w);
          }
        }
      }

      w.moveSpeedNorm = THREE.MathUtils.lerp(
        w.moveSpeedNorm,
        targetSpeedNorm,
        1 - Math.exp(-10 * delta)
      );

      w.rig.root.rotation.y = lerpAngle(
        w.rig.root.rotation.y,
        w.targetRotY,
        1 - Math.exp(-9 * delta)
      );
      applyRigPose(
        w.rig,
        w.pose,
        w.walkPhase,
        w.actionPhase,
        delta,
        w.moveSpeedNorm,
        w.id === 'press-worker'
      );
    }

    enforceWorkerSeparation();
  };

  const getTimeLabel = (): string => {
    const capped = Math.min(simMinutes, 16 * 60 + 55);
    const h = Math.floor(capped / 60);
    const m = Math.floor(capped % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const getPhaseLabel = (): string => {
    if (truckState !== 'away') return 'Entrega de fornecedor';
    switch (shiftPhase) {
      case 'pre-open':
      case 'arrival':
        return 'Entrada (07:00)';
      case 'morning-shift':
        return 'Expediente · Manhã';
      case 'lunch-exit':
        return 'Saída para almoço';
      case 'lunch-break':
        return 'Almoço (11:00–12:00)';
      case 'lunch-return':
        return 'Retorno do almoço';
      case 'afternoon-shift':
        return 'Expediente · Tarde';
      case 'closing-prep':
        return 'Organização final';
      case 'closing-exit':
        return 'Saída do expediente';
      case 'closed':
        return 'Expediente encerrado';
    }
  };

  const isDeliveryActive = (): boolean => truckState !== 'away';

  return {
    update,
    getTimeLabel,
    getPhaseLabel,
    isDeliveryActive,
  };
}
