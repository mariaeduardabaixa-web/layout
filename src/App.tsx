/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ControlOverlay, SimulationStatus } from './components/ControlOverlay';
import { FactoryViewport } from './components/FactoryViewport';
import {
  CameraPreset,
  SECTORS,
  SectorId,
  VIEW_PRESETS,
  ViewMode,
  WallMode,
} from './data/factorySpec';

export default function App() {
  const [dockOpen, setDockOpen] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('external');
  const [roofVisible, setRoofVisible] = useState(true);
  const [wallMode, setWallMode] = useState<WallMode>('full');
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [selectedSector, setSelectedSector] = useState<SectorId | null>('fachada');
  const [cameraTarget, setCameraTarget] = useState<CameraPreset>(VIEW_PRESETS.external);
  const [cameraRequestTick, setCameraRequestTick] = useState(0);
  const [simStatus, setSimStatus] = useState<SimulationStatus>('running');
  const [simTimeLabel, setSimTimeLabel] = useState('06:58');
  const [simPhaseLabel, setSimPhaseLabel] = useState('Entrada (07:00)');
  const [deliveryActive, setDeliveryActive] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        if (
          document.activeElement?.tagName === 'INPUT' ||
          document.activeElement?.tagName === 'TEXTAREA'
        ) {
          return;
        }
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const flyTo = useCallback((preset: CameraPreset) => {
    setCameraTarget(preset);
    setCameraRequestTick((t) => t + 1);
  }, []);

  const handleChangeViewMode = useCallback(
    (mode: ViewMode) => {
      setViewMode(mode);
      if (mode === 'external') {
        setRoofVisible(true);
        setWallMode('full');
        setSelectedSector('fachada');
        flyTo(VIEW_PRESETS.external);
      } else if (mode === 'internal') {
        setRoofVisible(false);
        setWallMode((prev) => (prev === 'full' ? 'cutaway' : prev));
        setSelectedSector(null);
        flyTo(VIEW_PRESETS.internal);
      } else {
        setRoofVisible(false);
        setWallMode((prev) => (prev === 'full' ? 'cutaway' : prev));
        setSelectedSector(null);
        flyTo(VIEW_PRESETS.top);
      }
    },
    [flyTo]
  );

  const handleSelectSector = useCallback(
    (sectorId: SectorId) => {
      const sector = SECTORS.find((s) => s.id === sectorId);
      if (!sector) return;

      setSelectedSector(sectorId);
      if (sectorId === 'fachada') {
        setViewMode('external');
        setRoofVisible(true);
        setWallMode('full');
      } else {
        setViewMode('internal');
        setRoofVisible(false);
        setWallMode((prev) => (prev === 'full' ? 'cutaway' : prev));
      }
      flyTo(sector.camera);
    },
    [flyTo]
  );

  const handleResetView = useCallback(() => {
    handleChangeViewMode('external');
  }, [handleChangeViewMode]);

  const handleSimulationMeta = useCallback(
    (timeLabel: string, phaseLabel: string, isDelivery: boolean) => {
      setSimTimeLabel(timeLabel);
      setSimPhaseLabel(phaseLabel);
      setDeliveryActive(isDelivery);
    },
    []
  );

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#E5ECF1]">
      <FactoryViewport
        roofVisible={roofVisible}
        wallMode={wallMode}
        labelsVisible={labelsVisible}
        selectedSector={selectedSector}
        cameraTarget={cameraTarget}
        cameraRequestTick={cameraRequestTick}
        simulationRunning={simStatus === 'running'}
        onSelectSector={handleSelectSector}
        onSimulationMeta={handleSimulationMeta}
      />
      <ControlOverlay
        dockOpen={dockOpen}
        onToggleDock={() => setDockOpen((prev) => !prev)}
        viewMode={viewMode}
        onChangeViewMode={handleChangeViewMode}
        roofVisible={roofVisible}
        onToggleRoof={() =>
          setRoofVisible((prev) => {
            const next = !prev;
            if (!next && wallMode === 'full') setWallMode('cutaway');
            if (next && wallMode === 'cutaway') setWallMode('full');
            return next;
          })
        }
        wallMode={wallMode}
        onChangeWallMode={setWallMode}
        labelsVisible={labelsVisible}
        onToggleLabels={() => setLabelsVisible((prev) => !prev)}
        selectedSector={selectedSector}
        onSelectSector={handleSelectSector}
        onResetView={handleResetView}
        simStatus={simStatus}
        simTimeLabel={simTimeLabel}
        simPhaseLabel={simPhaseLabel}
        deliveryActive={deliveryActive}
        onStartOrResumeSim={() => setSimStatus('running')}
        onPauseSim={() => setSimStatus('paused')}
      />
    </main>
  );
}
