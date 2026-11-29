import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { SupplierOffer } from '../../types/repair';

export interface CustomerQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  offer: SupplierOffer;
  alternativeOffer?: SupplierOffer;
  tvBrandModel: string;
  panelCode: string;
}

type CopyStatus = 'idle' | 'copied' | 'error';

export function CustomerQuoteModal({
  isOpen,
  onClose,
  offer,
  alternativeOffer,
  tvBrandModel,
  panelCode,
}: CustomerQuoteModalProps) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCopyStatus('idle');
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, [isOpen, offer.id]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const formattedPrice = offer.priceInr.toLocaleString('en-IN');
  const isProtectedTestedBoard = offer.benchTested && offer.hasFitGuarantee;
  const altPriceFormatted = alternativeOffer
    ? alternativeOffer.priceInr.toLocaleString('en-IN')
    : '2,150';
  const altLabel = alternativeOffer?.name ?? 'untested scrap board';

  const isAltVerifiedProtected = Boolean(
    alternativeOffer?.benchTested && alternativeOffer?.hasFitGuarantee,
  );

  const comparisonSummaryLine = isProtectedTestedBoard
    ? isAltVerifiedProtected && alternativeOffer
      ? `Selected ${offer.name} (₹${formattedPrice}): Bench-tested with ${offer.fitReturnPolicy}, avoiding wrong-panel display or repeat tear-downs.`
      : `Why ₹${formattedPrice} tested vs ₹${altPriceFormatted} ${alternativeOffer?.benchTested ? 'alternative' : 'untested'}: A verified, bench-tested board with fit protection prevents wrong-panel display or dead HDMI and avoids a repeat TV tear-down.`
    : `Risk note on ₹${formattedPrice} (${offer.name}): Missing bench test proof or 48-hr return protection — ${alternativeOffer ? `compare with ${altLabel} (₹${altPriceFormatted})` : 'verify panel match before paying'}.`;

  const customerSummaryText = [
    `TV Repair Estimate — ${tvBrandModel} (${panelCode})`,
    `Selected Board: ${offer.name} — ₹${formattedPrice} (${offer.etaLabel})`,
    offer.donorPanelConfirmed
      ? `Panel Match: Confirmed ${offer.donorPanelConfirmed}`
      : 'Panel Match: Pending supplier confirmation',
    offer.benchTested
      ? `Testing: ${offer.benchTestDetails}`
      : 'Testing: Untested scrap pull',
    `Fit Protection: ${offer.fitReturnPolicy}`,
    comparisonSummaryLine,
  ].join('\n');

  async function handleCopySummary() {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== 'function'
    ) {
      setCopyStatus('error');
      return;
    }

    try {
      await navigator.clipboard.writeText(customerSummaryText);
      setCopyStatus('copied');
      resetTimerRef.current = window.setTimeout(() => {
        setCopyStatus('idle');
        resetTimerRef.current = null;
      }, 2500);
    } catch (error) {
      console.warn('Unable to write customer quote summary to clipboard:', error);
      setCopyStatus('error');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-quote-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 p-3"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[366px] max-h-[88dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Show Customer / Send on WhatsApp
            </p>
            <h2
              id="customer-quote-modal-title"
              className="mt-0.5 text-sm font-extrabold text-slate-900"
            >
              Customer Repair Estimate
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer quote"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          {/* TV & Selected Part Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Customer TV &amp; Panel
              </p>
              <p className="mt-0.5 text-xs font-bold text-slate-900 break-words">
                {tvBrandModel}{' '}
                <span className="font-mono font-semibold text-slate-700">
                  ({panelCode})
                </span>
              </p>
            </div>

            <div className="border-t border-slate-200/80 pt-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Selected Part
              </p>
              <div className="mt-0.5 flex items-baseline justify-between gap-2">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  {offer.name}
                </p>
                <p className="shrink-0 font-mono text-sm font-extrabold text-slate-900">
                  ₹{formattedPrice}
                </p>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                {offer.boardPcbCode} · {offer.etaLabel}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {offer.benchTested ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                  <span>Bench-Tested</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-900">
                  <ShieldAlert className="h-3 w-3 shrink-0" />
                  <span>Untested Part</span>
                </span>
              )}

              {offer.hasFitGuarantee ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  <ShieldCheck className="h-3 w-3 shrink-0" />
                  <span>{offer.fitReturnPolicy}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-900">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  <span>{offer.fitReturnPolicy}</span>
                </span>
              )}
            </div>
          </div>

          {/* Dynamic Value / Risk Explanation */}
          {isProtectedTestedBoard ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1.5">
              <p className="text-xs font-extrabold text-emerald-950">
                {isAltVerifiedProtected
                  ? `Protected & tested ₹${formattedPrice} board`
                  : `Why a tested ₹${formattedPrice} board saves money${
                      alternativeOffer && !alternativeOffer.benchTested
                        ? ` vs ₹${altPriceFormatted} untested`
                        : ''
                    }`}
              </p>
              <p className="text-xs leading-relaxed text-emerald-950">
                A verified, bench-tested board with {offer.fitReturnPolicy} (₹
                {formattedPrice}) prevents upside-down display or dead HDMI and
                saves a repeat TV tear-down
                {alternativeOffer && !isAltVerifiedProtected
                  ? ` compared to ${altLabel} (₹${altPriceFormatted})`
                  : ''}
                .
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-1.5">
              <p className="text-xs font-extrabold text-amber-950">
                Risk warning on ₹{formattedPrice} ({offer.name})
              </p>
              <p className="text-xs leading-relaxed text-amber-950">
                This option is missing full bench testing or 48-hr return
                protection.{' '}
                {alternativeOffer
                  ? alternativeOffer.hasFitGuarantee
                    ? `${alternativeOffer.name} (₹${altPriceFormatted}) offers ${alternativeOffer.fitReturnPolicy.toLowerCase()}.`
                    : `${alternativeOffer.name} (₹${altPriceFormatted}) also lacks return protection.`
                  : 'Verify panel match and return guarantee before paying.'}
              </p>
            </div>
          )}

          {/* WhatsApp-ready Summary Preview */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-slate-700">
              WhatsApp Summary Preview
            </p>
            <pre className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-sans text-[11px] leading-relaxed text-slate-800 select-all">
              {customerSummaryText}
            </pre>
          </div>

          {/* Clipboard Failure Visible Fallback */}
          {copyStatus === 'error' && (
            <div
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-2.5 space-y-1.5"
            >
              <p className="text-xs font-bold text-amber-950">
                Copy manually — clipboard access is blocked on this browser
              </p>
              <textarea
                readOnly
                rows={4}
                value={customerSummaryText}
                aria-label="Customer quote text for manual copy"
                onFocus={(event) => event.currentTarget.select()}
                className="w-full rounded-lg border border-amber-300 bg-white p-2 text-[11px] leading-relaxed text-slate-900 focus:outline-none"
              />
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopySummary}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold shadow-xs transition cursor-pointer ${
                copyStatus === 'copied'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Customer Summary</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
