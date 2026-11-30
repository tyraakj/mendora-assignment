import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CameraOff,
  CheckCircle2,
  Clock,
  Eye,
  MessageSquarePlus,
  Pencil,
  ShieldCheck,
  ShieldAlert,
  TicketCheck,
  XCircle,
} from 'lucide-react';
import { useRepairJob } from '../../context/RepairJobContext';
import type { SupplierId, SupplierOffer } from '../../types/repair';
import {
  getAwaitingCheckCount,
  isOfferFullyVerified,
} from '../../utils/offerStatus';

function OfferEvidencePreview({
  offer,
  tvSizeDisplay,
}: {
  offer: SupplierOffer;
  tvSizeDisplay: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
      {offer.hasBoardPhoto && offer.boardPhotoUrl ? (
        <img
          src={offer.boardPhotoUrl}
          alt={`${offer.name} replacement mainboard photo`}
          className="h-16 w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-900 object-cover"
        />
      ) : (
        <div className="flex h-16 w-20 shrink-0 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 px-1 text-center text-red-700">
          <CameraOff className="h-4 w-4" />
          <span className="mt-1 text-[9px] font-bold leading-tight">
            No Photo
          </span>
        </div>
      )}

      <dl className="min-w-0 flex-1 space-y-1.5 text-[11px]">
        <div className="flex items-start gap-1.5">
          {offer.hasBoardPhoto ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
          ) : (
            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700" />
          )}
          <div className="min-w-0">
            <dt className="font-bold text-slate-900 leading-tight">
              Board Photo &amp; Code
            </dt>
            <dd
              className={`truncate font-mono font-semibold ${offer.hasBoardPhoto ? 'text-emerald-800' : 'text-red-800'
                }`}
            >
              {offer.hasBoardPhoto
                ? `${offer.boardPcbCode} · ${offer.assemblyCode}`
                : 'Board photo missing'}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-1.5">
          {offer.benchTested ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
          ) : (
            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700" />
          )}
          <div className="min-w-0">
            <dt className="font-bold text-slate-900 leading-tight">
              Bench Tested
            </dt>
            <dd
              className={`font-semibold leading-tight ${offer.benchTested ? 'text-emerald-800' : 'text-red-800'
                }`}
            >
              {offer.benchTestDetails}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-1.5">
          {offer.donorPanelConfirmed && offer.bootProofPhotoUrl ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
          ) : (
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
          )}
          <div className="min-w-0">
            <dt className="font-bold text-slate-900 leading-tight">
              Donor {tvSizeDisplay} Panel
            </dt>
            <dd
              className={`font-semibold leading-tight ${offer.donorPanelConfirmed && offer.bootProofPhotoUrl
                ? 'text-emerald-800'
                : 'text-amber-900'
                }`}
            >
              {offer.donorPanelConfirmed && offer.bootProofPhotoUrl
                ? `${offer.donorPanelConfirmed} Confirmed`
                : offer.donorPanelConfirmed
                  ? `${offer.donorPanelConfirmed} (Lit screen proof pending)`
                  : 'Needs confirmation'}
            </dd>
          </div>
        </div>
      </dl>
    </div>
  );
}

export function OffersScreen() {
  const { state, dispatch } = useRepairJob();
  const { capture, offers, holdOrder } = state;
  const metro = offers.metro;
  const lakshmi = offers.lakshmi;

  const metroAwaitingCount = getAwaitingCheckCount(metro);
  const lakshmiAwaitingCount = getAwaitingCheckCount(lakshmi);
  const totalPendingCount = metroAwaitingCount + lakshmiAwaitingCount;

  const firstAwaitingSupplier: SupplierId =
    metroAwaitingCount > 0 ? 'metro' : 'lakshmi';

  const isMetroVerified = isOfferFullyVerified(metro);
  const isLakshmiVerified = isOfferFullyVerified(lakshmi);
  const hasLakshmiAnyProof = Boolean(
    lakshmi.hasBoardPhoto ||
    lakshmi.benchTested ||
    lakshmi.hasFitGuarantee ||
    lakshmi.donorPanelConfirmed ||
    lakshmi.bootProofPhotoUrl,
  );
  const isLakshmiAwaitingCheck = lakshmiAwaitingCount > 0;
  const tvSizeDisplay = capture.tvSizeInches.trim() || '43"';

  const priceDifferenceInr = Math.max(0, metro.priceInr - lakshmi.priceInr);

  function jumpToSupplierPortal(supplierId: SupplierId) {
    dispatch({ type: 'SET_ACTIVE_SUPPLIER_TAB', supplierId });
    dispatch({ type: 'SET_ROLE', role: 'supplier' });
  }

  return (
    <div className="space-y-3 sm:space-y-4 w-full px-3.5 sm:px-6 lg:px-8 pt-3.5 sm:pt-5 pb-8">
      {/* Active Hold Ticket Banner */}
      {holdOrder && (
        <section
          aria-label="Active hold ticket"
          className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <TicketCheck className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-extrabold leading-snug text-emerald-950">
                Hold Locked: Ticket #{holdOrder.ticketCode} with{' '}
                {holdOrder.supplierName} (₹
                {holdOrder.priceInr.toLocaleString('en-IN')})
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-emerald-800">
                Board reserved pending fit verification
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type: 'OPEN_INSPECTOR',
                supplierId: holdOrder.supplierId,
              })
            }
            className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 cursor-pointer"
          >
            <span>View Hold Ticket</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      )}

      {/* Job Summary Reference Strip */}
      <section
        aria-label="Active repair job summary"
        className="rounded-2xl bg-slate-900 px-3.5 sm:px-4 py-2.5 sm:py-3 text-white shadow-xs"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Request
            </p>
            <p className="mt-0.5 truncate text-xs font-bold text-white">
              {capture.tvBrandModel}
              <span className="text-slate-400"> · </span>
              <span className="font-mono text-amber-300">
                Panel {capture.panelCode}
              </span>
            </p>
            <p className="truncate font-mono text-[11px] text-slate-300">
              Partial {capture.partialBoardCode || 'BN41-0275?'}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              dispatch({ type: 'SET_TECH_SCREEN', screen: 'capture' })
            }
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20 cursor-pointer"
          >
            <Pencil className="h-3 w-3" />
            <span>Edit Request</span>
          </button>
        </div>
      </section>

      {/* Live Supplier Verification Alert Banner */}
      {totalPendingCount > 0 && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-3 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4"
        >
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <BellRing className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 text-amber-800 animate-pulse" />
            <p className="text-xs sm:text-sm font-bold leading-snug text-amber-950">
              Waiting for supplier reply on {totalPendingCount} compatibility
              check(s)
            </p>
          </div>

          <button
            type="button"
            onClick={() => jumpToSupplierPortal(firstAwaitingSupplier)}
            className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-100 px-4 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-200 cursor-pointer"
          >
            <span>Reply in Supplier View →</span>
          </button>
        </section>
      )}

      {/* Section Header */}
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
            2 Supplier Quotes
          </h1>
          <p className="text-[11px] sm:text-xs font-medium text-slate-600">
            Verify board photo, bench test &amp; {tvSizeDisplay} panel fit
            before ordering
          </p>
        </div>
      </div>

      {/* Competing Offer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 items-stretch">
      {/* Offer Card 1 — Metro TV Parts */}
      <article
        aria-label={metro.name}
        className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs"
      >
        <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-slate-900 truncate">
              {metro.name}
            </h2>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600">
              {metro.city} · {metro.responseTime}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-mono text-base font-extrabold leading-tight text-slate-900">
              ₹{metro.priceInr.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Clock className="h-3 w-3 text-slate-400" />
              <span>{metro.etaLabel}</span>
            </p>
          </div>
        </div>

        {/* Dynamic Status Pill */}
        <div className="flex flex-wrap items-center gap-1.5">
          {isMetroVerified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Verified Fit · Ready to Hold</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                {metro.hasBoardPhoto && metro.benchTested
                  ? 'Photo + Tested · 1 Check Needed'
                  : 'Needs Verification Before Hold'}
              </span>
            </span>
          )}

          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-700">
            {metro.fitReturnPolicy}
          </span>
        </div>

        {/* Board Thumbnail + 3 Plain-Language Compatibility Rows */}
        <OfferEvidencePreview offer={metro} tvSizeDisplay={tvSizeDisplay} />
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'OPEN_INSPECTOR', supplierId: 'metro' })
          }
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.99] cursor-pointer mt-auto"
        >
          <span>Compare Board &amp; Verify Fit</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </article>

      {/* Offer Card 2 — Lakshmi Spares */}
      <article
        aria-label={lakshmi.name}
        className={`flex flex-col justify-between gap-3 rounded-2xl border bg-white p-3.5 sm:p-4 shadow-xs ${isLakshmiVerified
          ? 'border-emerald-300'
          : hasLakshmiAnyProof
            ? 'border-amber-300'
            : 'border-red-200'
          }`}
      >
        <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-slate-900 truncate">
              {lakshmi.name}
            </h2>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600">
              {lakshmi.city} · {lakshmi.responseTime}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <div className="flex items-center justify-end gap-1.5">
              {priceDifferenceInr > 0 && (
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  ₹{priceDifferenceInr.toLocaleString('en-IN')} cheaper
                </span>
              )}
              <p className="font-mono text-base font-extrabold leading-tight text-slate-900">
                ₹{lakshmi.priceInr.toLocaleString('en-IN')}
              </p>
            </div>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Clock className="h-3 w-3 text-slate-400" />
              <span>{lakshmi.etaLabel}</span>
            </p>
          </div>
        </div>

        {hasLakshmiAnyProof ? (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {isLakshmiVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>Verified Fit · Ready to Hold</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Partial Proof · Checks Needed</span>
                </span>
              )}
              <span
                className={`inline-flex items-center rounded-full border px-2 py-1 text-[10px] font-bold ${lakshmi.hasFitGuarantee
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-900'
                  }`}
              >
                {lakshmi.fitReturnPolicy}
              </span>
            </div>

            <OfferEvidencePreview
              offer={lakshmi}
              tvSizeDisplay={tvSizeDisplay}
            />
          </>
        ) : (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-red-900">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-700" />
              <p className="text-xs font-extrabold leading-snug">
                High Risk — No Board Photo · Untested · No Returns
              </p>
            </div>
            <p className="text-xs leading-relaxed text-red-950">
              Board could be from a 50&quot; TV or have dead HDMI. Don&apos;t
              risk ₹{lakshmi.priceInr.toLocaleString('en-IN')} blind.
            </p>
          </div>
        )}
        </div>

        {hasLakshmiAnyProof ? (
          <div className="space-y-2 mt-auto">
            {!isLakshmiVerified && (
              <div>
                {isLakshmiAwaitingCheck ? (
                  <button
                    type="button"
                    onClick={() => jumpToSupplierPortal('lakshmi')}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-200 cursor-pointer"
                  >
                    <BellRing className="h-3.5 w-3.5 shrink-0" />
                    <span>Check Requested · Reply in Supplier View →</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'ASK_SUPPLIER_CHECK',
                        supplierId: 'lakshmi',
                        checkType: lakshmi.hasBoardPhoto
                          ? 'panel_and_boot'
                          : 'photo_and_test',
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-100 cursor-pointer"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5 shrink-0 text-amber-800" />
                    <span>Ask for Missing Proof</span>
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                dispatch({ type: 'OPEN_INSPECTOR', supplierId: 'lakshmi' })
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.99] cursor-pointer"
            >
              <span>Compare Board &amp; Verify Fit</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-2 mt-auto">
            {isLakshmiAwaitingCheck ? (
              <button
                type="button"
                onClick={() => jumpToSupplierPortal('lakshmi')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-100 px-3.5 py-2.5 text-xs font-bold text-amber-950 transition hover:bg-amber-200 cursor-pointer"
              >
                <BellRing className="h-3.5 w-3.5 shrink-0" />
                <span>Photo Requested · Reply in Supplier View →</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'ASK_SUPPLIER_CHECK',
                    supplierId: 'lakshmi',
                    checkType: 'photo_and_test',
                  })
                }
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-950 transition hover:bg-amber-100 active:scale-[0.99] cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 shrink-0 text-amber-800" />
                <span>Ask for Board Photo &amp; Test Proof</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                dispatch({ type: 'OPEN_INSPECTOR', supplierId: 'lakshmi' })
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span>Inspect Risk Details</span>
            </button>
          </div>
        )}
      </article>
      </div>
    </div>
  );
}
