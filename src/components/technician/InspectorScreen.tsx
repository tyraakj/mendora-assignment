import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CameraOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Expand,
  MessageSquarePlus,
  ShieldAlert,
  ShieldCheck,
  TicketCheck,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useRepairJob } from '../../context/RepairJobContext';
import { BOARD_HOTSPOTS, PINOUT_SPEC_ROWS } from '../../data/sampleJob';
import type { BoardHotspot, CheckRequestType } from '../../types/repair';
import { isOfferFullyVerified } from '../../utils/offerStatus';
import { CustomerQuoteModal } from './CustomerQuoteModal';

type CompareViewMode = 'side-by-side' | 'zoom';

interface ProofPhotoItem {
  id: 'boot' | 'lvds';
  url: string;
  label: string;
  caption: string;
}

export function InspectorScreen() {
  const { state, dispatch } = useRepairJob();
  const offer = state.offers[state.selectedOfferId];
  const { capture, holdOrder } = state;

  const [viewMode, setViewMode] = useState<CompareViewMode>('side-by-side');
  const [activeHotspotId, setActiveHotspotId] =
    useState<BoardHotspot['id']>('sticker');
  const [isPinoutOpen, setIsPinoutOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [expandedProofId, setExpandedProofId] = useState<'boot' | 'lvds' | null>(
    null,
  );

  const alternativeOffer =
    state.offers[offer.id === 'metro' ? 'lakshmi' : 'metro'];
  const tvSizeDisplay = capture.tvSizeInches.trim() || '43"';

  const isVerified = isOfferFullyVerified(offer);
  const isSpecsFullyVerified = isVerified;
  const isHoldActiveForThisOffer = holdOrder?.supplierId === offer.id;
  const hasAwaitingPing = offer.checkPings.some(
    (ping) => ping.status === 'awaiting_supplier',
  );
  const answeredPings = offer.checkPings.filter(
    (ping) => ping.status === 'answered',
  );
  const latestAnsweredPing =
    answeredPings.length > 0 ? answeredPings[answeredPings.length - 1] : null;

  const activeSpot =
    BOARD_HOTSPOTS.find((spot) => spot.id === activeHotspotId) ??
    BOARD_HOTSPOTS[0];

  const isZoomMode = viewMode === 'zoom';

  function hasAwaitingCheckType(checkType: CheckRequestType): boolean {
    return offer.checkPings.some(
      (ping) =>
        ping.type === checkType && ping.status === 'awaiting_supplier',
    );
  }

  function isHotspotResolved(spot: BoardHotspot): boolean {
    if (!isVerified) {
      return false;
    }
    if (spot.id === 'lvds') {
      return Boolean(offer.lvdsCloseupUrl || offer.bootProofPhotoUrl);
    }
    return true;
  }

  const proofPhotos: ProofPhotoItem[] = [];
  if (offer.bootProofPhotoUrl) {
    proofPhotos.push({
      id: 'boot',
      url: offer.bootProofPhotoUrl,
      label: 'Lit 43" Screen + HDMI 1',
      caption: 'Bench test live: 12.4V steady rail & 4K HDMI 1 color bars OK',
    });
  }
  if (offer.lvdsCloseupUrl) {
    proofPhotos.push({
      id: 'lvds',
      url: offer.lvdsCloseupUrl,
      label: '51-Pin LVDS Pin-1',
      caption: 'Macro check: 51-pin FI-RE51S Pin-1 arrow on left + latch intact',
    });
  }

  const activeExpandedProof =
    proofPhotos.find((photo) => photo.id === expandedProofId) ?? null;

  return (
    <div className="space-y-3 sm:space-y-4 w-full px-3.5 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-8">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'SET_TECH_SCREEN', screen: 'offers' })
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-50 cursor-pointer"
        >
          <span>← Back to Offers</span>
        </button>

        <span className="truncate rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-[10px] sm:text-xs font-semibold text-amber-300">
          {capture.tvSizeInches} {capture.panelCode}
        </span>
      </div>

      {/* Supplier Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-4">
        <div className="flex items-start justify-between gap-2 md:gap-6 flex-1 min-w-0">
          <div className="min-w-0">
            <h1 className="truncate text-base sm:text-lg font-extrabold text-slate-900">
              {offer.name}
            </h1>
            <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-slate-600">
              {offer.city} · {offer.responseTime}
            </p>
          </div>

          <div className="shrink-0 text-right md:text-left">
            <p className="font-mono text-base sm:text-lg font-extrabold leading-tight text-slate-900">
              ₹{offer.priceInr.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-600">
              <Clock className="h-3 w-3 text-slate-400" />
              <span>{offer.etaLabel}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {isVerified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Verified Fit</span>
            </span>
          ) : !offer.hasBoardPhoto ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-900">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              <span>High Risk — No Photo</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>1 Check Needed</span>
            </span>
          )}

          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[10px] sm:text-[11px] font-semibold text-slate-700">
            {offer.boardPcbCode} · {offer.assemblyCode}
          </span>
        </div>
      </section>

      {/* Fit-Check Hold Confirmed Ticket */}
      {isHoldActiveForThisOffer && holdOrder && (
        <section
          aria-label="Fit-check hold confirmed ticket"
          className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 sm:p-4 shadow-xs space-y-3"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
                <TicketCheck className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-extrabold text-emerald-950">
                  Ticket #{holdOrder.ticketCode} · Fit-Check Hold Active
                </p>
                <p className="mt-0.5 text-xs font-semibold leading-snug text-emerald-900">
                  ₹0 paid upfront — Pay ₹{offer.priceInr.toLocaleString('en-IN')}{' '}
                  only after 48-hr bench/TV boot check
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsQuoteModalOpen(true)}
              className="hidden md:inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800 cursor-pointer"
            >
              <span>Show Quote to Customer</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white/90 p-3 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Bench Check Checklist
            </p>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-1.5 md:gap-3 text-xs font-medium text-slate-800">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>
                  1. Verify{' '}
                  {offer.assemblyCode === 'Not checked'
                    ? 'BN94-15759A'
                    : offer.assemblyCode}{' '}
                  sticker on arrival
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>2. Connect 51-pin LVDS Pin-1 left</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>3. Confirm upright {tvSizeDisplay} picture + HDMI 1-3</span>
              </li>
            </ol>
          </div>

          <button
            type="button"
            onClick={() => setIsQuoteModalOpen(true)}
            className="inline-flex md:hidden w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800 cursor-pointer"
          >
            <span>Show Quote to Customer</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      )}

      {holdOrder && !isHoldActiveForThisOffer && (
        <section className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700 shadow-xs">
          Active hold is currently on{' '}
          <span className="font-bold text-slate-900">
            {holdOrder.supplierName}
          </span>{' '}
          (#{holdOrder.ticketCode}). Locking a hold here replaces it.
        </section>
      )}

      {/* Responsive Split Workspace: Visual Compare & Pinout (Left) + Beyond-the-Photo & Actions (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
        <div className="lg:col-span-7 space-y-3 sm:space-y-4">

      {/* Interactive Visual Board Compare */}
      <section className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-slate-900">
            Visual Board Compare
          </h2>

          <div
            role="group"
            aria-label="Board comparison view mode"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5"
          >
            <button
              type="button"
              aria-pressed={!isZoomMode}
              onClick={() => setViewMode('side-by-side')}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer ${!isZoomMode
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <ZoomOut className="h-3 w-3" />
              <span>Side-by-Side</span>
            </button>

            <button
              type="button"
              aria-pressed={isZoomMode}
              onClick={() => setViewMode('zoom')}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer ${isZoomMode
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <ZoomIn className="h-3 w-3" />
              <span>Zoom</span>
            </button>
          </div>
        </div>

        {/* 4 Hotspot Selector Pills */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Board inspection hotspots">
          {BOARD_HOTSPOTS.map((spot) => {
            const isSelected = spot.id === activeSpot.id;
            return (
              <button
                key={spot.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveHotspotId(spot.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${isSelected
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
              >
                {spot.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Side-by-Side Board Frames */}
        <div className="grid grid-cols-2 gap-2">
          {/* Left Frame: Your Old Board */}
          <div className="space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <p className="text-[11px] font-bold text-slate-800 truncate">
                Your Old Board
              </p>
              {isZoomMode && (
                <span className="shrink-0 font-mono text-[9px] font-bold text-amber-800">
                  1.5x
                </span>
              )}
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              <div
                style={{
                  transform: isZoomMode ? 'scale(1.5)' : 'scale(1)',
                  transformOrigin: `${activeSpot.oldBoardPos.x}% ${activeSpot.oldBoardPos.y}%`,
                }}
                className="relative h-full w-full transition-transform duration-200 ease-out"
              >
                <img
                  src="/assets/old-board-burnt.png"
                  alt="Your old burnt Samsung motherboard"
                  draggable={false}
                  className="block h-full w-full object-cover select-none"
                />

                {BOARD_HOTSPOTS.map((spot, index) => {
                  const isSpotActive = spot.id === activeSpot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      aria-label={`Old board hotspot ${spot.shortLabel}`}
                      onClick={() => setActiveHotspotId(spot.id)}
                      style={{
                        left: `${spot.oldBoardPos.x}%`,
                        top: `${spot.oldBoardPos.y}%`,
                      }}
                      className={`absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[10px] font-extrabold transition cursor-pointer ${isSpotActive
                        ? 'z-10 scale-110 bg-amber-400 text-slate-950 ring-2 ring-white shadow-md'
                        : 'bg-slate-900/85 text-white border border-white/80 hover:bg-slate-800'
                        }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Frame: Supplier Board */}
          <div className="space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <p className="text-[11px] font-bold text-slate-800 truncate">
                Supplier Board
              </p>
              {isZoomMode && offer.hasBoardPhoto && (
                <span className="shrink-0 font-mono text-[9px] font-bold text-amber-800">
                  1.5x
                </span>
              )}
            </div>

            {offer.hasBoardPhoto && offer.boardPhotoUrl ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                <div
                  style={{
                    transform: isZoomMode ? 'scale(1.5)' : 'scale(1)',
                    transformOrigin: `${activeSpot.supplierBoardPos.x}% ${activeSpot.supplierBoardPos.y}%`,
                  }}
                  className="relative h-full w-full transition-transform duration-200 ease-out"
                >
                  <img
                    src={offer.boardPhotoUrl}
                    alt={`${offer.name} replacement board`}
                    draggable={false}
                    className="block h-full w-full object-cover select-none"
                  />

                  {BOARD_HOTSPOTS.map((spot, index) => {
                    const isSpotActive = spot.id === activeSpot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        aria-label={`Supplier board hotspot ${spot.shortLabel}`}
                        onClick={() => setActiveHotspotId(spot.id)}
                        style={{
                          left: `${spot.supplierBoardPos.x}%`,
                          top: `${spot.supplierBoardPos.y}%`,
                        }}
                        className={`absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[10px] font-extrabold transition cursor-pointer ${isSpotActive
                          ? 'z-10 scale-110 bg-amber-400 text-slate-950 ring-2 ring-white shadow-md'
                          : 'bg-slate-900/85 text-white border border-white/80 hover:bg-slate-800'
                          }`}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-red-300 bg-red-50 p-2 text-center">
                <CameraOff className="h-5 w-5 shrink-0 text-red-600" />
                <p className="mt-1 text-[10px] font-extrabold leading-tight text-red-900">
                  No Board Photo Provided — High Mismatch Risk
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Active Hotspot Comparison Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold text-slate-900">
              {activeSpot.shortLabel} · {activeSpot.label}
            </h3>

            {!offer.hasBoardPhoto ? (
              <span className="shrink-0 rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-900">
                No Photo
              </span>
            ) : isHotspotResolved(activeSpot) ||
              activeSpot.matchStatus === 'match' ? (
              <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                {isHotspotResolved(activeSpot) ? 'Verified' : 'Match'}
              </span>
            ) : (
              <span className="shrink-0 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                Check Needed
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-slate-200 bg-white p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Your Old Board
              </p>
              <p className="mt-0.5 leading-relaxed text-slate-800">
                {activeSpot.oldBoardDetail}
              </p>
            </div>

            <div
              className={`rounded-lg border p-2.5 ${!offer.hasBoardPhoto
                ? 'border-red-200 bg-red-50/70'
                : isHotspotResolved(activeSpot)
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-slate-200 bg-white'
                }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Supplier Board ({offer.name})
              </p>
              <p className="mt-0.5 leading-relaxed text-slate-900">
                {!offer.hasBoardPhoto
                  ? `${offer.name} did not attach a board photo — ${activeSpot.label.toLowerCase()} cannot be checked visually.`
                  : isHotspotResolved(activeSpot)
                    ? activeSpot.resolvedDetail
                    : activeSpot.supplierBoardDetail}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-950">
            <span className="font-extrabold">Tech Tip: </span>
            <span>{activeSpot.techTip}</span>
          </div>
        </div>
      </section>

      {/* Expandable Accordion: Pinout & Board Specs (Power Users) */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <button
          type="button"
          aria-expanded={isPinoutOpen}
          onClick={() => setIsPinoutOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition hover:bg-slate-50 cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-slate-900">
              Pinout &amp; Board Specs (Power Users)
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              BN41 vs BN94 BOM, 51-pin LVDS, CNM803 &amp; bench rails
            </p>
          </div>
          {isPinoutOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>

        {isPinoutOpen && (
          <div className="border-t border-slate-200 px-3.5 py-3 space-y-2.5">
            {(!offer.hasBoardPhoto || !offer.benchTested) && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-950">
                Reference Samsung TU8000 values shown — supplier has not yet
                uploaded board photos or rail test measurements.
              </p>
            )}

            {PINOUT_SPEC_ROWS.map((row) => {
              const showVerifiedRow = isSpecsFullyVerified;
              const isRowCheckPending =
                !showVerifiedRow &&
                (row.requiresCheck ||
                  !offer.hasBoardPhoto ||
                  !offer.benchTested);

              const supplierSpecText = showVerifiedRow
                ? row.verifiedValue
                : !offer.hasBoardPhoto && row.id === 'bom-fw'
                  ? `${offer.boardPcbCode} / ${offer.assemblyCode} (Unverified)`
                  : !offer.benchTested && row.id === 'bench-rails'
                    ? 'Not measured on bench (untested)'
                    : row.supplierValue;

              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 text-xs font-extrabold text-slate-900">
                      {row.label}
                    </p>

                    {showVerifiedRow ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        <span>Verified</span>
                      </span>
                    ) : isRowCheckPending ? (
                      <span className="shrink-0 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        {row.id === 'bom-fw' && offer.donorPanelConfirmed
                          ? 'Panel OK'
                          : 'Needs Check'}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                        Spec Match
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-2">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Your Old Board
                      </p>
                      <p className="mt-0.5 break-words font-mono text-[11px] text-slate-800">
                        {row.oldValue}
                      </p>
                    </div>

                    <div
                      className={`min-w-0 rounded-lg border p-2 ${showVerifiedRow
                        ? 'border-emerald-200 bg-emerald-50/80'
                        : 'border-slate-200 bg-white'
                        }`}
                    >
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Supplier Spec
                      </p>
                      <p className="mt-0.5 break-words font-mono text-[11px] text-slate-900">
                        {supplierSpecText}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      </div>

      <div className="lg:col-span-5 space-y-3 sm:space-y-4">
      {/* "Beyond the Photo" 3 Plain Trust Checks */}
      <section className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-2.5">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900">
            Beyond the Photo (What Eyes Alone Miss)
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-600">
            Same PCB layout can still fail on firmware, dead HDMI IC, or no
            returns
          </p>
        </div>

        <div className="space-y-2">
          {/* Check 1: Donor TV / Panel Firmware */}
          <div
            className={`rounded-xl border p-2.5 ${offer.donorPanelConfirmed
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-amber-200 bg-amber-50/70'
              }`}
          >
            <div className="flex items-start gap-2">
              {offer.donorPanelConfirmed ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-slate-900">
                  1. Donor TV / Panel Firmware
                </p>
                {offer.donorPanelConfirmed ? (
                  <p className="mt-0.5 text-xs font-semibold text-emerald-900">
                    Confirmed: {offer.donorPanelConfirmed} (No
                    inverted/solarized screen risk)
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs font-medium text-amber-950">
                    Unconfirmed — Same PCB can carry 43&quot; or 50&quot;
                    firmware
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Check 2: Working Bench Test Proof */}
          <div
            className={`rounded-xl border p-2.5 space-y-2 ${offer.bootProofPhotoUrl
              ? 'border-emerald-200 bg-emerald-50/70'
              : offer.benchTested
                ? 'border-amber-200 bg-amber-50/70'
                : 'border-red-200 bg-red-50/70'
              }`}
          >
            <div className="flex items-start gap-2">
              {offer.bootProofPhotoUrl ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              ) : offer.benchTested ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-slate-900">
                  2. Working Bench Test Proof
                </p>
                {offer.bootProofPhotoUrl ? (
                  <p className="mt-0.5 text-xs font-semibold text-emerald-900">
                    Live TV Boot + HDMI Photo Attached
                  </p>
                ) : offer.benchTested ? (
                  <>
                    <p className="mt-0.5 text-xs font-medium text-amber-950">
                      Supplier claims bench-tested — no live lit-screen photo
                      yet
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-700">
                      {offer.benchTestDetails}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-0.5 text-xs font-bold text-red-900">
                      Untested — Scrap pull risk
                    </p>
                    <p className="mt-0.5 text-[11px] text-red-800">
                      {offer.benchTestDetails}
                    </p>
                  </>
                )}
              </div>
            </div>

            {proofPhotos.length > 0 && (
              <div className="space-y-2 pt-0.5">
                <div
                  className={`grid gap-2 ${proofPhotos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                    }`}
                >
                  {proofPhotos.map((photo) => {
                    const isExpanded = expandedProofId === photo.id;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedProofId(isExpanded ? null : photo.id)
                        }
                        className={`group overflow-hidden rounded-lg border bg-white text-left transition cursor-pointer ${isExpanded
                          ? 'border-emerald-700 ring-2 ring-emerald-500/30'
                          : 'border-emerald-200 hover:border-emerald-400'
                          }`}
                      >
                        <div className="relative aspect-[4/3] w-full bg-slate-900">
                          <img
                            src={photo.url}
                            alt={photo.label}
                            className="block h-full w-full object-cover"
                          />
                          <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            <Expand className="h-2.5 w-2.5" />
                            <span>{isExpanded ? 'Hide' : 'Inspect'}</span>
                          </span>
                        </div>
                        <p className="truncate px-2 py-1 text-[10px] font-bold text-slate-800">
                          {photo.label}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {activeExpandedProof && (
                  <div className="overflow-hidden rounded-xl border border-emerald-300 bg-white">
                    <div className="flex items-center justify-between gap-2 border-b border-emerald-100 bg-emerald-50/70 px-2.5 py-1.5">
                      <p className="truncate text-[11px] font-bold text-emerald-950">
                        {activeExpandedProof.label}
                      </p>
                      <button
                        type="button"
                        onClick={() => setExpandedProofId(null)}
                        aria-label="Close proof preview"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-600 hover:bg-emerald-100 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <img
                      src={activeExpandedProof.url}
                      alt={activeExpandedProof.caption}
                      className="block aspect-[4/3] w-full bg-slate-900 object-cover"
                    />
                    <p className="px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                      {activeExpandedProof.caption}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Check 3: Fit & Return Protection */}
          <div
            className={`rounded-xl border p-2.5 ${offer.hasFitGuarantee
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-red-200 bg-red-50/70'
              }`}
          >
            <div className="flex items-start gap-2">
              {offer.hasFitGuarantee ? (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-slate-900">
                  3. Fit &amp; Return Protection
                </p>
                <p
                  className={`mt-0.5 text-xs font-semibold ${offer.hasFitGuarantee ? 'text-emerald-900' : 'text-red-900'
                    }`}
                >
                  {offer.fitReturnPolicy}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Latest Answered Reply Note from Supplier */}
        {latestAnsweredPing?.supplierReplyNote && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-950">
            <span className="font-extrabold">Supplier Reply: </span>
            <span>{latestAnsweredPing.supplierReplyNote}</span>
          </div>
        )}
      </section>

      {/* Uncertainty Guardrail & Action Footer */}
      {isHoldActiveForThisOffer ? (
        <section className="rounded-2xl border border-emerald-200 bg-white p-3.5 shadow-xs flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-emerald-900">
              Hold Locked · #{holdOrder?.ticketCode}
            </p>
            <p className="text-[11px] text-slate-600">
              Share estimate or inspect checklist above
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsQuoteModalOpen(true)}
            className="shrink-0 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 cursor-pointer"
          >
            Show Quote
          </button>
        </section>
      ) : !isVerified ? (
        <section className="rounded-2xl border border-amber-300 bg-white p-3.5 shadow-xs space-y-3">
          {/* Amber Uncertainty Callout */}
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" />
            <p className="text-xs font-extrabold leading-snug text-amber-950">
              Compatibility still uncertain — verify before spending
              customer&apos;s money
            </p>
          </div>

          {/* 1-Tap Check Buttons (Zero Typing) */}
          <div className="space-y-2">
            {!offer.hasBoardPhoto ? (
              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'ASK_SUPPLIER_CHECK',
                    supplierId: offer.id,
                    checkType: 'photo_and_test',
                  })
                }
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-100 px-3.5 py-2.5 text-xs font-bold text-amber-950 shadow-xs transition hover:bg-amber-200 cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {hasAwaitingCheckType('photo_and_test')
                    ? 'Sent: Board Photo & Test Proof (Awaiting)'
                    : 'Ask: Send Board Photo & Test Proof'}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'ASK_SUPPLIER_CHECK',
                      supplierId: offer.id,
                      checkType: 'panel_and_boot',
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2.5 text-xs font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-400 cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {hasAwaitingCheckType('panel_and_boot')
                      ? `Sent: ${tvSizeDisplay} Panel & Lit Screen Proof`
                      : `Ask: Confirm ${tvSizeDisplay} Panel & Lit Screen Proof`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'ASK_SUPPLIER_CHECK',
                      supplierId: offer.id,
                      checkType: 'lvds_pinout',
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-100 cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {hasAwaitingCheckType('lvds_pinout')
                      ? 'Sent: Close-up of LVDS Pin-1'
                      : 'Ask: Close-up of LVDS Pin-1'}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Awaiting Ping Live Banner with Supplier View Shortcut */}
          {hasAwaitingPing && (
            <div
              aria-live="polite"
              className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2"
            >
              <div className="flex items-start gap-2">
                <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-amber-800 animate-pulse" />
                <p className="text-xs font-bold text-amber-950">
                  Check sent to {offer.name}! Reply live in Supplier View to
                  see Technician View update.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  dispatch({
                    type: 'SET_ACTIVE_SUPPLIER_TAB',
                    supplierId: offer.id,
                  });
                  dispatch({ type: 'SET_ROLE', role: 'supplier' });
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-white px-3 py-2 text-xs font-extrabold text-amber-950 transition hover:bg-amber-100 cursor-pointer"
              >
                <span>Switch to Supplier View →</span>
              </button>
            </div>
          )}

          {/* Conditional Protected Hold Action */}
          <div className="border-t border-slate-200 pt-2.5 space-y-2">
            {offer.hasFitGuarantee ? (
              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'PLACE_FIT_HOLD',
                    supplierId: offer.id,
                    mode: 'fit_hold',
                  })
                }
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                <span>Place Fit-Check Hold Anyway (Protected)</span>
              </button>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  disabled
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-400 cursor-not-allowed"
                >
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>Place Fit-Check Hold Anyway (Protected)</span>
                </button>
                <p className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-900">
                  Cannot safely hold without return guarantee — ask{' '}
                  {offer.name} for board photo, bench proof &amp; 48-hr fit
                  protection first.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsQuoteModalOpen(true)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <span>Show Quote to Customer</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-emerald-300 bg-white p-3.5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-emerald-900">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
            <p className="text-xs font-extrabold">
              All compatibility checks verified — safe to reserve
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type: 'PLACE_FIT_HOLD',
                supplierId: offer.id,
                mode: 'fit_hold',
              })
            }
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-3 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-800 active:scale-[0.99] cursor-pointer"
          >
            <TicketCheck className="h-4 w-4 shrink-0" />
            <span>Lock Fit-Check Hold (Pay After 48h Boot Check)</span>
          </button>

          <button
            type="button"
            onClick={() => setIsQuoteModalOpen(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 cursor-pointer"
          >
            <span>Show Quote to Customer</span>
          </button>
        </section>
      )}
        </div>
      </div>

      <CustomerQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        offer={offer}
        alternativeOffer={alternativeOffer}
        tvBrandModel={capture.tvBrandModel}
        panelCode={capture.panelCode}
      />
    </div>
  );
}
