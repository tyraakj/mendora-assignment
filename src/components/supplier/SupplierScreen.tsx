import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  ShieldAlert,
  ShieldCheck,
  Store,
  Upload,
  Volume2,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useRepairJob } from '../../context/RepairJobContext';
import type {
  SupplierId,
  SupplierOffer,
  TechCaptureData,
} from '../../types/repair';
import {
  formatDuration,
  getAwaitingCheckCount,
  getMarkerBadgeClasses,
  isOfferFullyVerified,
  WAVEFORM_BARS,
} from '../../utils/offerStatus';

type IdentificationPhotoTab = 'board' | 'sticker';

const SUPPLIER_TABS: readonly SupplierId[] = ['metro', 'lakshmi'];
const SAMPLE_OLD_BOARD_URL = '/assets/old-board-burnt.png';
const SAMPLE_STICKER_URL = '/assets/tv-sticker.png';

interface ProofToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

/** Accessible binary switch row for live supplier proof flags. */
function ProofToggleRow({
  id,
  label,
  description,
  checked,
  onToggle,
}: ProofToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p id={`${id}-label`} className="text-xs font-bold text-slate-900">
          {label}
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-slate-600">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${checked
          ? 'border-emerald-700 bg-emerald-600'
          : 'border-slate-300 bg-slate-300'
          }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${checked ? 'translate-x-5.5' : 'translate-x-1'
            }`}
        />
      </button>
    </div>
  );
}

interface SupplierPersonaBarProps {
  offers: Record<SupplierId, SupplierOffer>;
  activeSupplierTab: SupplierId;
  activeOffer: SupplierOffer;
  awaitingCount: number;
  onSelectTab: (supplierId: SupplierId) => void;
}

/** Top switcher between Metro TV Parts and Lakshmi Spares with live ping badges. */
function SupplierPersonaBar({
  offers,
  activeSupplierTab,
  activeOffer,
  awaitingCount,
  onSelectTab,
}: SupplierPersonaBarProps) {
  return (
    <section
      aria-label="Supplier persona switcher"
      className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 md:items-stretch"
    >
      <div
        role="tablist"
        aria-label="Supplier account view"
        className="md:col-span-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs"
      >
        {SUPPLIER_TABS.map((supplierId) => {
          const offerItem = offers[supplierId];
          const isSelected = activeSupplierTab === supplierId;
          const pendingCount = getAwaitingCheckCount(offerItem);

          return (
            <button
              key={supplierId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectTab(supplierId)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition cursor-pointer min-w-0 ${isSelected
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <span className="truncate">{offerItem.name}</span>
              {pendingCount > 0 && (
                <span
                  aria-label={`${pendingCount} awaiting check`}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${isSelected
                    ? 'bg-amber-400 text-slate-950'
                    : 'border border-amber-300 bg-amber-100 text-amber-900'
                    }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-600 animate-pulse" />
                  <span>{pendingCount}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="md:col-span-6 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Store className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-slate-900">
              Acting as {activeOffer.name}
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500">
              {activeOffer.city} · Quoted ₹
              {activeOffer.priceInr.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700">
          {awaitingCount > 0
            ? `${awaitingCount} check pending`
            : activeOffer.responseTime}
        </span>
      </div>
    </section>
  );
}

interface BoardIdentificationCardProps {
  capture: TechCaptureData;
  requestSubmitted: boolean;
}

/** Structured job intake card displaying the clues a supplier needs to match a board. */
function BoardIdentificationCard({
  capture,
  requestSubmitted,
}: BoardIdentificationCardProps) {
  const [activePhotoTab, setActivePhotoTab] =
    useState<IdentificationPhotoTab>('board');
  const [isPhotoZoomed, setIsPhotoZoomed] = useState(false);
  const [playback, setPlayback] = useState({
    isPlaying: false,
    elapsedSec: 0,
  });

  const durationSec = Math.max(1, capture.voiceDurationSec);

  useEffect(() => {
    if (!playback.isPlaying) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setPlayback((prev) => {
        if (!prev.isPlaying) {
          return prev;
        }
        const nextElapsed = Number((prev.elapsedSec + 0.2).toFixed(1));
        if (nextElapsed >= durationSec) {
          return { isPlaying: false, elapsedSec: 0 };
        }
        return { isPlaying: true, elapsedSec: nextElapsed };
      });
    }, 200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [playback.isPlaying, durationSec]);

  function handleTogglePlayback() {
    if (playback.isPlaying) {
      setPlayback((prev) => ({ ...prev, isPlaying: false }));
      return;
    }

    setPlayback((prev) => ({
      isPlaying: true,
      elapsedSec: prev.elapsedSec >= durationSec ? 0 : prev.elapsedSec,
    }));
  }

  const displayedElapsed = Math.min(playback.elapsedSec, durationSec);
  const progressRatio = durationSec > 0 ? displayedElapsed / durationSec : 0;

  const { horizontal: horizontalBadgePos, vertical: verticalBadgePos } =
    getMarkerBadgeClasses(capture.circleMarker);

  const partialBoardDisplay = capture.partialBoardCode.trim() || 'BN41-0275?';
  const tvSizeDisplay = capture.tvSizeInches.trim() || '43"';
  const panelFwLabel = `Needs ${tvSizeDisplay} panel FW`;
  const activeStickerSrc = capture.customStickerDataUrl ?? SAMPLE_STICKER_URL;

  return (
    <section
      aria-label="Board identification card"
      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Board Identification Card
          </p>
          <h1 className="mt-0.5 text-sm font-extrabold leading-snug text-slate-900">
            Incoming Repair Request — Ramesh Electronics
          </h1>
        </div>

        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
          {requestSubmitted ? 'Live Job' : 'Job Preview'}
        </span>
      </div>

      {/* Key Identification Clues */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              TV Model
            </p>
            <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 break-words">
              {capture.tvBrandModel}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Partial Board Code
            </p>
            <p className="mt-0.5 font-mono text-xs font-bold text-red-700">
              {partialBoardDisplay}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
              Panel Sticker (Critical for FW)
            </span>
            <span className="inline-flex items-center rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
              {panelFwLabel}
            </span>
          </div>
          <p className="font-mono text-xs font-extrabold text-amber-950">
            {capture.panelCode} ({tvSizeDisplay})
          </p>
        </div>
      </div>

      {/* Interactive Photo Preview */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Tech reference photo selector"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5"
          >
            <button
              type="button"
              aria-pressed={activePhotoTab === 'board'}
              onClick={() => setActivePhotoTab('board')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${activePhotoTab === 'board'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Marked Old Board
            </button>
            <button
              type="button"
              aria-pressed={activePhotoTab === 'sticker'}
              onClick={() => setActivePhotoTab('sticker')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${activePhotoTab === 'sticker'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              TV Sticker
            </button>
          </div>

          <button
            type="button"
            aria-pressed={isPhotoZoomed}
            onClick={() => setIsPhotoZoomed((prev) => !prev)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${isPhotoZoomed
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
          >
            {isPhotoZoomed ? (
              <ZoomOut className="h-3 w-3" />
            ) : (
              <ZoomIn className="h-3 w-3" />
            )}
            <span>{isPhotoZoomed ? 'Reset Zoom' : 'Zoom 1.5x'}</span>
          </button>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
          {activePhotoTab === 'board' ? (
            <div
              style={{
                transform: isPhotoZoomed ? 'scale(1.5)' : 'scale(1)',
                transformOrigin: `${capture.circleMarker.xPercent}% ${capture.circleMarker.yPercent}%`,
              }}
              className="relative w-full transition-transform duration-200 ease-out"
            >
              <img
                src={SAMPLE_OLD_BOARD_URL}
                alt="Technician's old motherboard showing burnt HDMI IC and circled partial code"
                draggable={false}
                className="block aspect-[4/3] w-full object-cover select-none"
              />

              <div
                style={{
                  left: `${capture.circleMarker.xPercent}%`,
                  top: `${capture.circleMarker.yPercent}%`,
                }}
                className="pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-red-500 bg-red-500/15 shadow-[0_0_0_2px_rgba(255,255,255,0.75)]"
              >
                <span
                  className={`absolute ${horizontalBadgePos} ${verticalBadgePos} whitespace-nowrap rounded-full bg-red-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-sm`}
                >
                  {partialBoardDisplay}
                </span>
              </div>
            </div>
          ) : capture.stickerCaptured ? (
            <div
              style={{
                transform: isPhotoZoomed ? 'scale(1.5)' : 'scale(1)',
                transformOrigin: '50% 50%',
              }}
              className="relative w-full transition-transform duration-200 ease-out"
            >
              <img
                src={activeStickerSrc}
                alt={`Rear TV model and ${capture.panelCode} panel sticker`}
                draggable={false}
                className="block aspect-[4/3] w-full object-cover select-none"
              />
            </div>
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-slate-900 px-4 text-center text-slate-200">
              <p className="text-xs font-bold">TV Sticker Photo Not Attached Yet</p>
              <p className="mt-1 font-mono text-[11px] text-amber-300">
                Model {capture.tvBrandModel} · Panel {capture.panelCode}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={activePhotoTab === 'board'}
            onClick={() => setActivePhotoTab('board')}
            className={`flex items-center gap-2 rounded-lg border p-1.5 text-left transition cursor-pointer min-w-0 ${activePhotoTab === 'board'
              ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/15'
              : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
          >
            <img
              src={SAMPLE_OLD_BOARD_URL}
              alt="Old board thumbnail"
              className="h-9 w-11 shrink-0 rounded-md bg-slate-900 object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-slate-900">
                Old Board
              </p>
              <p className="truncate font-mono text-[10px] text-red-700">
                {partialBoardDisplay}
              </p>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={activePhotoTab === 'sticker'}
            onClick={() => setActivePhotoTab('sticker')}
            className={`flex items-center gap-2 rounded-lg border p-1.5 text-left transition cursor-pointer min-w-0 ${activePhotoTab === 'sticker'
              ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/15'
              : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
          >
            {capture.stickerCaptured ? (
              <img
                src={activeStickerSrc}
                alt="TV sticker thumbnail"
                className="h-9 w-11 shrink-0 rounded-md bg-slate-900 object-cover"
              />
            ) : (
              <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md bg-slate-800 text-[9px] font-bold text-amber-300">
                None
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-slate-900">
                TV Sticker
              </p>
              <p className="truncate font-mono text-[10px] text-slate-600">
                {capture.panelCode}
              </p>
            </div>
          </button>
        </div>

        <p className="rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-[11px] font-medium text-red-950">
          <span className="font-bold">Tech marker note: </span>
          <span>{capture.circleMarker.note}</span>
        </p>
      </div>

      {/* Playable Tech Voice Note + Transcript */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <Volume2 className="h-3 w-3 text-emerald-700" />
            <span>Tech Voice Note</span>
          </span>
          <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-600">
            {formatDuration(displayedElapsed)} / {formatDuration(durationSec)}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTogglePlayback}
            aria-label={
              playback.isPlaying
                ? 'Pause technician voice note'
                : 'Play technician voice note'
            }
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-xs transition cursor-pointer ${playback.isPlaying
              ? 'bg-amber-600 hover:bg-amber-700'
              : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
          >
            {playback.isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current translate-x-[1px]" />
            )}
          </button>

          <div
            className="flex h-7 flex-1 items-center gap-[3px]"
            aria-hidden="true"
          >
            {WAVEFORM_BARS.map((heightPercent, idx) => {
              const barRatio = (idx + 1) / WAVEFORM_BARS.length;
              const isFilled = barRatio <= progressRatio;
              const pulseOffset = playback.isPlaying
                ? ((idx + Math.floor(displayedElapsed * 5)) % 3) * 8
                : 0;
              const effectiveHeight = Math.min(
                100,
                Math.max(22, heightPercent - pulseOffset),
              );

              return (
                <span
                  key={idx}
                  style={{ height: `${effectiveHeight}%` }}
                  className={`flex-1 rounded-full transition-all duration-150 ${isFilled
                    ? playback.isPlaying
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                    : 'bg-slate-300'
                    }`}
                />
              );
            })}
          </div>
        </div>

        <p className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs leading-relaxed text-slate-800">
          &ldquo;{capture.voiceTranscript}&rdquo;
        </p>
      </div>

      {/* Symptom Chips & Connector Clues */}
      <div className="space-y-2">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-slate-700">
            Reported Symptoms
          </p>
          <div className="flex flex-wrap gap-1.5">
            {capture.selectedSymptoms.length > 0 ? (
              capture.selectedSymptoms.map((symptom) => (
                <span
                  key={symptom}
                  className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800"
                >
                  {symptom}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-slate-500">
                No symptom chips selected
              </span>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-bold text-slate-700">Connector Clues</p>
          <div className="flex flex-wrap gap-1.5">
            {capture.selectedConnectorClues.length > 0 ? (
              capture.selectedConnectorClues.map((clue) => (
                <span
                  key={clue}
                  className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900"
                >
                  {clue}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-slate-500">
                No optional connector clues added
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface VerificationReplyCardProps {
  activeOffer: SupplierOffer;
  onConfirmMetro: () => void;
  onUploadLakshmi: () => void;
  onSwitchToTech: () => void;
}

/** Shows incoming technician check pings and 1-tap proof/return actions. */
function VerificationReplyCard({
  activeOffer,
  onConfirmMetro,
  onUploadLakshmi,
  onSwitchToTech,
}: VerificationReplyCardProps) {
  const awaitingPings = activeOffer.checkPings.filter(
    (ping) => ping.status === 'awaiting_supplier',
  );
  const answeredPings = activeOffer.checkPings.filter(
    (ping) => ping.status === 'answered',
  );

  const isMetro = activeOffer.id === 'metro';
  const isMetroProofAttached = Boolean(
    activeOffer.donorPanelConfirmed &&
    activeOffer.bootProofPhotoUrl &&
    activeOffer.lvdsCloseupUrl &&
    awaitingPings.length === 0,
  );
  const isLakshmiUpgraded =
    isOfferFullyVerified(activeOffer) && awaitingPings.length === 0;

  const shouldGlowTechReturnCta = isMetro
    ? Boolean(
      activeOffer.bootProofPhotoUrl &&
      activeOffer.donorPanelConfirmed &&
      awaitingPings.length === 0,
    )
    : isLakshmiUpgraded ||
    (answeredPings.length > 0 && awaitingPings.length === 0);

  const lakshmiRiskFlags: string[] = [];
  if (!activeOffer.hasBoardPhoto) {
    lakshmiRiskFlags.push('No board photo');
  }
  if (!activeOffer.benchTested) {
    lakshmiRiskFlags.push('Untested');
  }
  if (!activeOffer.hasFitGuarantee) {
    lakshmiRiskFlags.push('No return');
  }
  if (!activeOffer.donorPanelConfirmed) {
    lakshmiRiskFlags.push('Panel FW unconfirmed');
  }
  if (!activeOffer.bootProofPhotoUrl) {
    lakshmiRiskFlags.push('No lit-screen proof');
  }

  return (
    <section
      aria-label="Incoming verification pings and fast reply"
      className={`rounded-2xl border bg-white p-3.5 shadow-xs space-y-3 ${awaitingPings.length > 0
        ? 'border-amber-300'
        : answeredPings.length > 0
          ? 'border-emerald-300'
          : 'border-slate-200'
        }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {awaitingPings.length > 0 ? (
            <BellRing className="h-4 w-4 shrink-0 text-amber-700 animate-pulse" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <h2 className="truncate text-sm font-extrabold text-slate-900">
            {awaitingPings.length > 0
              ? 'Technician Verification Ping'
              : 'Fast Verification & Proof Reply'}
          </h2>
        </div>

        {awaitingPings.length > 0 && (
          <span className="shrink-0 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
            {awaitingPings.length} awaiting
          </span>
        )}
      </div>

      {activeOffer.checkPings.length > 0 ? (
        <div className="space-y-2">
          {activeOffer.checkPings.map((ping) => {
            const isAwaiting = ping.status === 'awaiting_supplier';
            return (
              <div
                key={ping.id}
                className={`rounded-xl border p-2.5 space-y-2 ${isAwaiting
                  ? 'border-amber-300 bg-amber-50'
                  : 'border-emerald-300 bg-emerald-50/80'
                  }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`text-xs font-bold leading-snug ${isAwaiting ? 'text-amber-950' : 'text-emerald-950'
                      }`}
                  >
                    {ping.label}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${isAwaiting
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-emerald-700 text-white'
                      }`}
                  >
                    {isAwaiting ? 'Awaiting' : 'Answered'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                  <Clock className="h-3 w-3 shrink-0" />
                  <span>Sent at {ping.sentAt}</span>
                </div>

                {!isAwaiting && ping.supplierReplyNote && (
                  <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-white p-2">
                    {ping.attachedProofImage && (
                      <img
                        src={ping.attachedProofImage}
                        alt="Attached verification proof"
                        className="h-12 w-14 shrink-0 rounded-md border border-emerald-200 bg-slate-900 object-cover"
                      />
                    )}
                    <p className="min-w-0 flex-1 text-[11px] font-semibold leading-snug text-emerald-950">
                      {ping.supplierReplyNote}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
          No live check ping yet — use the 1-tap reply below to pre-verify this
          board for the technician.
        </p>
      )}

      {isMetro ? (
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onConfirmMetro}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-3 text-xs font-extrabold shadow-xs transition active:scale-[0.99] cursor-pointer ${isMetroProofAttached
              ? 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
          >
            {isMetroProofAttached ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <Upload className="h-4 w-4 shrink-0" />
            )}
            <span className="text-center">Confirm 43&quot; Panel &amp; Attach Live Screen Proof</span>
          </button>

          {(activeOffer.bootProofPhotoUrl || activeOffer.lvdsCloseupUrl) && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 space-y-2">
              <p className="text-[11px] font-extrabold text-emerald-950">
                Attached Proof Ready for Technician
              </p>
              <div className="grid grid-cols-2 gap-2">
                {activeOffer.bootProofPhotoUrl && (
                  <div className="overflow-hidden rounded-lg border border-emerald-200 bg-white">
                    <img
                      src={activeOffer.bootProofPhotoUrl}
                      alt="Live 43-inch TV boot test with HDMI input"
                      className="block aspect-[4/3] w-full bg-slate-900 object-cover"
                    />
                    <p className="truncate px-2 py-1 text-[10px] font-bold text-slate-800">
                      Lit 43&quot; Screen Proof
                    </p>
                  </div>
                )}

                {activeOffer.lvdsCloseupUrl && (
                  <div className="overflow-hidden rounded-lg border border-emerald-200 bg-white">
                    <img
                      src={activeOffer.lvdsCloseupUrl}
                      alt="51-pin LVDS Pin-1 close-up photo"
                      className="block aspect-[4/3] w-full bg-slate-900 object-cover"
                    />
                    <p className="truncate px-2 py-1 text-[10px] font-bold text-slate-800">
                      51-Pin LVDS Close-Up
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {lakshmiRiskFlags.length > 0 ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-red-900">
                <ShieldAlert className="h-4 w-4 shrink-0 text-red-700" />
                <p className="text-xs font-extrabold">
                  Currently Flagged Risky in Technician View
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {lakshmiRiskFlags.map((flag) => (
                  <span
                    key={flag}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-2 py-0.5 text-[10px] font-bold text-red-900"
                  >
                    <XCircle className="h-3 w-3 text-red-600" />
                    <span>{flag}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-900">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                <p className="text-xs font-extrabold">
                  Offer Upgraded — Photo, Test &amp; 48h Return Active
                </p>
              </div>
              {activeOffer.boardPhotoUrl && (
                <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-white p-2">
                  <img
                    src={activeOffer.boardPhotoUrl}
                    alt="Lakshmi Spares uploaded replacement board photo"
                    className="h-12 w-16 shrink-0 rounded-md bg-slate-900 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[11px] font-bold text-slate-900">
                      {activeOffer.boardPcbCode} · {activeOffer.assemblyCode}
                    </p>
                    <p className="truncate text-[11px] font-medium text-emerald-800">
                      {activeOffer.fitReturnPolicy}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onUploadLakshmi}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-3 text-xs font-extrabold shadow-xs transition active:scale-[0.99] cursor-pointer ${isLakshmiUpgraded
              ? 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
          >
            {isLakshmiUpgraded ? (
              <Check className="h-4 w-4 shrink-0 text-emerald-700 stroke-[2.5]" />
            ) : (
              <Upload className="h-4 w-4 shrink-0" />
            )}
            <span>Upload Board Photo &amp; Add 48h Return</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={onSwitchToTech}
        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-3 text-xs font-extrabold transition active:scale-[0.99] cursor-pointer ${shouldGlowTechReturnCta
          ? 'bg-emerald-600 text-white ring-2 ring-emerald-400/60 shadow-[0_0_20px_rgba(5,150,105,0.45)] hover:bg-emerald-700'
          : 'border border-slate-300 bg-slate-900 text-white hover:bg-slate-800'
          }`}
      >
        <span>Switch Back to Technician View</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
      </button>
    </section>
  );
}

interface LiveQuoteEditorCardProps {
  activeOffer: SupplierOffer;
  capture: TechCaptureData;
  onUpdateOffer: (patch: Partial<SupplierOffer>) => void;
}

/** Live quote inputs and proof toggles synchronized immediately with Technician View. */
function LiveQuoteEditorCard({
  activeOffer,
  capture,
  onUpdateOffer,
}: LiveQuoteEditorCardProps) {
  const [priceInput, setPriceInput] = useState<string>(() =>
    String(activeOffer.priceInr),
  );
  const activeOfferIdRef = useRef<SupplierId>(activeOffer.id);
  const editingEmptyPriceOnRef = useRef<SupplierId | null>(null);

  useEffect(() => {
    const isSwitchingSupplier = activeOfferIdRef.current !== activeOffer.id;
    activeOfferIdRef.current = activeOffer.id;

    if (isSwitchingSupplier) {
      editingEmptyPriceOnRef.current = null;
      setPriceInput(String(activeOffer.priceInr));
      return;
    }

    setPriceInput((prev) => {
      if (prev === '' && editingEmptyPriceOnRef.current === activeOffer.id) {
        return prev;
      }
      const parsed = Number(prev);
      if (
        prev !== '' &&
        Number.isFinite(parsed) &&
        Math.round(parsed) === activeOffer.priceInr
      ) {
        return prev;
      }
      return String(activeOffer.priceInr);
    });
  }, [activeOffer.id, activeOffer.priceInr]);

  function handlePriceChange(rawValue: string) {
    setPriceInput(rawValue);
    const trimmed = rawValue.trim();

    if (trimmed === '') {
      editingEmptyPriceOnRef.current = activeOffer.id;
      return;
    }

    editingEmptyPriceOnRef.current = null;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return;
    }

    onUpdateOffer({ priceInr: Math.round(parsed) });
  }

  function handlePriceBlur() {
    editingEmptyPriceOnRef.current = null;
    const trimmed = priceInput.trim();
    const parsed = Number(trimmed);

    if (trimmed === '' || !Number.isFinite(parsed) || parsed < 0) {
      setPriceInput(String(activeOffer.priceInr));
      return;
    }

    setPriceInput(String(Math.round(parsed)));
  }

  const isMetro = activeOffer.id === 'metro';
  const tvSizeDisplay = capture.tvSizeInches.trim() || '43"';

  return (
    <section
      aria-label="Live quote and proof editor"
      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3"
    >
      <div className="space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-slate-900">
            Live Quote &amp; Proof Editor
          </h2>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
            Instant Sync
          </span>
        </div>
        <p className="text-[11px] font-medium text-slate-600">
          Changes update the Technician&apos;s screen immediately
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <label className="block space-y-1 min-w-0">
          <span className="text-[11px] font-bold text-slate-700">
            Price (₹ INR)
          </span>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 font-mono text-xs font-bold text-slate-500">
              ₹
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              value={priceInput}
              onChange={(e) => handlePriceChange(e.target.value)}
              onBlur={handlePriceBlur}
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-2.5 pl-6 font-mono text-xs font-bold text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </label>

        <label className="block space-y-1 min-w-0">
          <span className="text-[11px] font-bold text-slate-700">
            Delivery ETA
          </span>
          <input
            type="text"
            value={activeOffer.etaLabel}
            onChange={(e) => onUpdateOffer({ etaLabel: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1">
        <span className="text-[11px] font-bold text-slate-700">
          Assembly Sticker Code (BN94)
        </span>
        <input
          type="text"
          value={activeOffer.assemblyCode}
          onChange={(e) => onUpdateOffer({ assemblyCode: e.target.value })}
          placeholder="BN94-15759A"
          className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </label>

      <div className="space-y-2 pt-0.5">
        <ProofToggleRow
          id={`${activeOffer.id}-board-photo`}
          label="Board Photo Attached"
          description="Shows clear replacement PCB photo in Tech Compare"
          checked={activeOffer.hasBoardPhoto}
          onToggle={() => {
            const next = !activeOffer.hasBoardPhoto;
            onUpdateOffer({
              hasBoardPhoto: next,
              boardPhotoUrl: next
                ? (activeOffer.boardPhotoUrl ?? '/assets/supplier-b-board.png')
                : null,
            });
          }}
        />

        <ProofToggleRow
          id={`${activeOffer.id}-bench-tested`}
          label="Bench Tested"
          description="Standby LED, 12V rail & HDMI ports tested on bench"
          checked={activeOffer.benchTested}
          onToggle={() => {
            const next = !activeOffer.benchTested;
            onUpdateOffer({
              benchTested: next,
              bootProofPhotoUrl: next ? activeOffer.bootProofPhotoUrl : null,
              benchTestDetails: next
                ? isMetro
                  ? 'Standby LED, 12V rail & HDMI 1-3 EDID tested on bench'
                  : 'Bench tested: standby, 12V rail & HDMI ports OK'
                : 'Not bench tested',
            });
          }}
        />

        <ProofToggleRow
          id={`${activeOffer.id}-fit-guarantee`}
          label="48-hr Fit Return Guarantee"
          description="Unlocks Safe Fit-Check Hold for the technician"
          checked={activeOffer.hasFitGuarantee}
          onToggle={() => {
            const next = !activeOffer.hasFitGuarantee;
            onUpdateOffer({
              hasFitGuarantee: next,
              fitReturnPolicy: next
                ? '48-hr plug & boot guarantee'
                : 'No returns on electrical boards',
            });
          }}
        />

        <ProofToggleRow
          id={`${activeOffer.id}-donor-panel`}
          label={`Donor ${tvSizeDisplay} Panel Confirmed`}
          description={`Matches ${tvSizeDisplay} ${capture.panelCode.trim() || 'CY-BT043HGPV1H'} firmware`}
          checked={Boolean(activeOffer.donorPanelConfirmed)}
          onToggle={() => {
            const next = !activeOffer.donorPanelConfirmed;
            const panelDisplay =
              capture.panelCode.trim() || 'CY-BT043HGPV1H';
            onUpdateOffer({
              donorPanelConfirmed: next
                ? `${tvSizeDisplay} ${panelDisplay}`
                : null,
            });
          }}
        />
      </div>

      <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>
          Switch back to Technician View anytime to inspect live updates.
        </span>
      </div>
    </section>
  );
}

/** Supplier portal showing the Board Identification Card, verification replies, and live quote editor. */
export function SupplierScreen() {
  const { state, dispatch } = useRepairJob();
  const { capture, offers, activeSupplierTab, requestSubmitted } = state;
  const activeOffer = offers[activeSupplierTab];
  const awaitingCount = getAwaitingCheckCount(activeOffer);

  return (
    <div className="space-y-3 sm:space-y-4 w-full px-3.5 sm:px-6 lg:px-8 pt-3.5 sm:pt-5 pb-8">
      <SupplierPersonaBar
        offers={offers}
        activeSupplierTab={activeSupplierTab}
        activeOffer={activeOffer}
        awaitingCount={awaitingCount}
        onSelectTab={(supplierId) =>
          dispatch({ type: 'SET_ACTIVE_SUPPLIER_TAB', supplierId })
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
        <div className="lg:col-span-6">
          <BoardIdentificationCard
            capture={capture}
            requestSubmitted={requestSubmitted}
          />
        </div>

        <div className="lg:col-span-6 space-y-3 sm:space-y-4">
          <VerificationReplyCard
            activeOffer={activeOffer}
            onConfirmMetro={() =>
              dispatch({
                type: 'SUPPLIER_CONFIRM_PANEL_AND_BOOT',
                supplierId: 'metro',
              })
            }
            onUploadLakshmi={() =>
              dispatch({
                type: 'SUPPLIER_UPLOAD_LAKSHMI_PROOF',
                supplierId: 'lakshmi',
              })
            }
            onSwitchToTech={() => {
              dispatch({ type: 'OPEN_INSPECTOR', supplierId: activeOffer.id });
              dispatch({ type: 'SET_ROLE', role: 'technician' });
            }}
          />

          <LiveQuoteEditorCard
            activeOffer={activeOffer}
            capture={capture}
            onUpdateOffer={(patch) =>
              dispatch({
                type: 'SUPPLIER_UPDATE_OFFER',
                supplierId: activeOffer.id,
                patch,
              })
            }
          />
        </div>
      </div>
    </div>
  );
}
