import {
  Building2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Layers,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Tag,
} from 'lucide-react';
import {
  SECTORS,
  SectorId,
  SectorInfo,
  ViewMode,
  WallMode,
} from '../data/factorySpec';

export type SimulationStatus = 'idle' | 'running' | 'paused';

interface ControlOverlayProps {
  dockOpen: boolean;
  onToggleDock: () => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  roofVisible: boolean;
  onToggleRoof: () => void;
  wallMode: WallMode;
  onChangeWallMode: (mode: WallMode) => void;
  labelsVisible: boolean;
  onToggleLabels: () => void;
  selectedSector: SectorId | null;
  onSelectSector: (sectorId: SectorId) => void;
  onResetView: () => void;
  simStatus: SimulationStatus;
  simTimeLabel: string;
  simPhaseLabel: string;
  deliveryActive: boolean;
  onStartOrResumeSim: () => void;
  onPauseSim: () => void;
}

export function ControlOverlay({
  dockOpen,
  onToggleDock,
  viewMode,
  onChangeViewMode,
  roofVisible,
  onToggleRoof,
  wallMode,
  onChangeWallMode,
  labelsVisible,
  onToggleLabels,
  selectedSector,
  onSelectSector,
  onResetView,
  simStatus,
  simTimeLabel,
  simPhaseLabel,
  deliveryActive,
  onStartOrResumeSim,
  onPauseSim,
}: ControlOverlayProps) {
  const activeSectorInfo: SectorInfo | undefined = SECTORS.find(
    (s) => s.id === selectedSector
  );

  const cycleWallMode = () => {
    const order: WallMode[] = ['full', 'cutaway', 'hidden'];
    const next = order[(order.indexOf(wallMode) + 1) % order.length];
    onChangeWallMode(next);
  };

  const wallModeLabel =
    wallMode === 'full'
      ? 'Paredes: Completas'
      : wallMode === 'cutaway'
        ? 'Paredes: Recorte'
        : 'Paredes: Ocultas';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-5">
      {/* Top-Left Brand Header & Workday Digital Clock */}
      <div className="flex items-start justify-between">
        <div className="pointer-events-auto rounded-xl border border-slate-300/80 bg-[#F8FAFC]/95 px-4 py-2.5 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#789BAE] text-white">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
                  Inside Ecobag
                </h1>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
                  <span>8 Setores</span>
                  <span aria-hidden="true">·</span>
                  <span>5 Funcionários</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-l border-slate-200/90 pl-3.5">
              <Clock className="h-4 w-4 shrink-0 text-[#527386]" />
              <div className="leading-tight">
                <div className="font-mono text-base sm:text-lg font-bold tracking-tight tabular-nums text-slate-900 whitespace-nowrap">
                  {simTimeLabel}
                </div>
                <div className="text-[11px] font-medium text-slate-600 whitespace-nowrap">
                  {simStatus === 'paused'
                    ? 'Simulação pausada'
                    : deliveryActive
                      ? 'Entrega no portão'
                      : simPhaseLabel}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-Center Collapsible Unified Control Dock */}
      <div className="mx-auto flex w-full max-w-[960px] flex-col items-center">
        <button
          type="button"
          onClick={onToggleDock}
          aria-expanded={dockOpen}
          title="Alternar painel de controles (Tecla H)"
          className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-lg border border-slate-300/90 bg-[#F8FAFC]/95 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-white hover:text-slate-900 whitespace-nowrap shrink-0"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-[#527386]" />
              <span>Ocultar Controles</span>
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-[#527386]" />
              <span>Mostrar Controles</span>
            </>
          )}
        </button>

        {dockOpen && (
          <div className="pointer-events-auto w-full rounded-2xl border border-slate-300/85 bg-[#F8FAFC]/95 p-3 shadow-md">
            {activeSectorInfo && (
              <div className="mb-2.5 border-b border-slate-200/90 pb-2.5 px-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {activeSectorInfo.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    {activeSectorInfo.equipment.map((item, idx) => (
                      <span key={item} className="inline-flex items-center gap-2">
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {activeSectorInfo.summary}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex items-center gap-1 rounded-lg bg-slate-200/75 p-1"
                role="group"
                aria-label="Modo de visualização"
              >
                {(
                  [
                    { id: 'external', label: 'Externa' },
                    { id: 'internal', label: 'Interna' },
                    { id: 'top', label: 'Superior' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeViewMode(m.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      viewMode === m.id
                        ? 'bg-[#789BAE] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div
                  className="flex items-center gap-1 rounded-lg bg-slate-200/75 p-1"
                  role="group"
                  aria-label="Controles da simulação"
                >
                  <button
                    type="button"
                    onClick={onStartOrResumeSim}
                    disabled={simStatus === 'running'}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      simStatus === 'running'
                        ? 'bg-[#789BAE] text-white shadow-xs'
                        : 'bg-[#789BAE] text-white hover:bg-[#5F8296] shadow-xs'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{simStatus === 'paused' ? 'Retomar' : 'Iniciar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onPauseSim}
                    disabled={simStatus !== 'running'}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      simStatus === 'paused'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : simStatus === 'running'
                          ? 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                          : 'text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pausar</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleRoof}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    roofVisible
                      ? 'border-[#789BAE] bg-[#789BAE]/12 text-[#3B596A]'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {roofVisible ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  <span>{roofVisible ? 'Teto: Visível' : 'Teto: Oculto'}</span>
                </button>

                <button
                  type="button"
                  onClick={cycleWallMode}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    wallMode !== 'full'
                      ? 'border-[#789BAE] bg-[#789BAE]/12 text-[#3B596A]'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{wallModeLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleLabels}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    labelsVisible
                      ? 'border-[#789BAE] bg-[#789BAE]/12 text-[#3B596A]'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                  <span>Placas</span>
                </button>

                <button
                  type="button"
                  onClick={onResetView}
                  title="Resetar câmera para visão inicial"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Resetar</span>
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-slate-200/80">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 pr-1 whitespace-nowrap shrink-0">
                <MapPin className="h-3.5 w-3.5 text-[#789BAE]" />
                Setores:
              </span>
              {SECTORS.map((sec) => {
                const isSelected = selectedSector === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSelectSector(sec.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                  >
                    {sec.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
