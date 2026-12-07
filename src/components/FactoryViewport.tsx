import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CameraPreset,
  SectorId,
  WallMode,
} from '../data/factorySpec';
import { BuiltFactory, buildFactoryScene } from '../three/factoryBuilder';
import { createMaterialRegistry } from '../three/materials';

interface FactoryViewportProps {
  roofVisible: boolean;
  wallMode: WallMode;
  labelsVisible: boolean;
  selectedSector: SectorId | null;
  cameraTarget: CameraPreset;
  cameraRequestTick: number;
  simulationRunning: boolean;
  onSelectSector: (sectorId: SectorId) => void;
  onSimulationMeta?: (
    timeLabel: string,
    phaseLabel: string,
    deliveryActive: boolean
  ) => void;
}

const _goalPos = new THREE.Vector3();
const _goalLook = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function FactoryViewport({
  roofVisible,
  wallMode,
  labelsVisible,
  selectedSector,
  cameraTarget,
  cameraRequestTick,
  simulationRunning,
  onSelectSector,
  onSimulationMeta,
}: FactoryViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const factoryRef = useRef<BuiltFactory | null>(null);
  const onSelectSectorRef = useRef(onSelectSector);
  onSelectSectorRef.current = onSelectSector;
  const simulationRunningRef = useRef(simulationRunning);
  simulationRunningRef.current = simulationRunning;
  const onSimulationMetaRef = useRef(onSimulationMeta);
  onSimulationMetaRef.current = onSimulationMeta;

  const camTransitionRef = useRef<{
    active: boolean;
    position: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    position: cameraTarget.position,
    target: cameraTarget.target,
  });

  useEffect(() => {
    camTransitionRef.current = {
      active: true,
      position: cameraTarget.position,
      target: cameraTarget.target,
    };
  }, [cameraTarget, cameraRequestTick]);

  useEffect(() => {
    factoryRef.current?.setRoofVisible(roofVisible);
  }, [roofVisible]);

  useEffect(() => {
    factoryRef.current?.setWallMode(wallMode);
  }, [wallMode]);

  useEffect(() => {
    factoryRef.current?.setLabelsVisible(labelsVisible);
  }, [labelsVisible]);

  useEffect(() => {
    factoryRef.current?.highlightSector(selectedSector);
  }, [selectedSector]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const bgHex = 0xe5ecf1;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.0115);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.2,
      220
    );
    camera.position.set(...cameraTarget.position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...cameraTarget.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.6;
    controls.maxDistance = 48;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.screenSpacePanning = true;
    controls.update();

    const cancelFlight = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', cancelFlight);

    const hemiLight = new THREE.HemisphereLight(0xdcebf7, 0xb5afa3, 0.74);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight(0xfff3de, 1.65);
    sunKey.position.set(16, 25, 14);
    sunKey.castShadow = !isSoftwareGl;
    sunKey.shadow.mapSize.width = 2048;
    sunKey.shadow.mapSize.height = 2048;
    sunKey.shadow.camera.near = 2;
    sunKey.shadow.camera.far = 60;
    sunKey.shadow.camera.left = -14;
    sunKey.shadow.camera.right = 14;
    sunKey.shadow.camera.top = 14;
    sunKey.shadow.camera.bottom = -14;
    sunKey.shadow.bias = -0.00045;
    sunKey.shadow.normalBias = 0.018;
    sunKey.shadow.radius = 2.2;
    scene.add(sunKey);

    const rimFill = new THREE.DirectionalLight(0xc6dcee, 0.58);
    rimFill.position.set(-15, 14, -13);
    scene.add(rimFill);

    const interiorProdFill = new THREE.PointLight(0xfffaf0, 0.85, 22, 1.5);
    interiorProdFill.position.set(0.6, 3.05, 2.0);
    scene.add(interiorProdFill);

    const interiorNorthFill = new THREE.PointLight(0xf3f7fb, 0.65, 20, 1.5);
    interiorNorthFill.position.set(-0.6, 3.05, -3.2);
    scene.add(interiorNorthFill);

    const mats = createMaterialRegistry(renderer, isSoftwareGl);
    const factory = buildFactoryScene(mats);
    scene.add(factory.root);
    factoryRef.current = factory;

    factory.setRoofVisible(roofVisible);
    factory.setWallMode(wallMode);
    factory.setLabelsVisible(labelsVisible);
    factory.highlightSector(selectedSector);
    onSimulationMetaRef.current?.(
      factory.simulation.getTimeLabel(),
      factory.simulation.getPhaseLabel(),
      factory.simulation.isDeliveryActive()
    );

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownX = 0;
    let pointerDownY = 0;
    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dist > 6) return;
      const rect = canvas.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(factory.clickableHitboxes, false);
      if (hits.length > 0) {
        const secId = hits[0].object.userData.sectorId as SectorId | undefined;
        if (secId) {
          onSelectSectorRef.current(secId);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let frameId = 0;
    let disposed = false;
    let uiSyncAccum = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);

      if (simulationRunningRef.current) {
        factory.simulation.update(delta);
        uiSyncAccum += delta;
        if (uiSyncAccum >= 0.25) {
          uiSyncAccum = 0;
          onSimulationMetaRef.current?.(
            factory.simulation.getTimeLabel(),
            factory.simulation.getPhaseLabel(),
            factory.simulation.isDeliveryActive()
          );
        }
      }

      if (camTransitionRef.current.active) {
        _goalPos.set(...camTransitionRef.current.position);
        _goalLook.set(...camTransitionRef.current.target);

        if (isSoftwareGl) {
          camera.position.copy(_goalPos);
          controls.target.copy(_goalLook);
          camTransitionRef.current.active = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, 5.2, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, 5.2, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, 5.2, delta);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _goalLook.x, 5.2, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _goalLook.y, 5.2, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _goalLook.z, 5.2, delta);

          if (
            camera.position.distanceTo(_goalPos) < 0.04 &&
            controls.target.distanceTo(_goalLook) < 0.04
          ) {
            camera.position.copy(_goalPos);
            controls.target.copy(_goalLook);
            camTransitionRef.current.active = false;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', cancelFlight);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
      mats.dispose();
      envRT.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#EDF1F4] text-slate-800 p-6">
          <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Visualização 3D pausada
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              O contexto gráfico WebGL foi suspenso pelo navegador. Recarregue a página para restaurar a maquete interativa da Inside Ecobag.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
