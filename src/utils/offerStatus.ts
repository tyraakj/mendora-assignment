import type { CircleMarker, SupplierOffer } from '../types/repair.ts';

export const WAVEFORM_BARS: readonly number[] = [
  32, 58, 44, 78, 92, 64, 40, 86, 96, 52, 68, 84, 48, 90, 74, 38, 82, 60, 94,
  54, 72, 46, 62, 36,
];

/** Formats whole seconds into m:ss playback labels. */
export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/** Counts supplier check pings still awaiting a supplier reply. */
export function getAwaitingCheckCount(offer: SupplierOffer): number {
  return offer.checkPings.filter((ping) => ping.status === 'awaiting_supplier')
    .length;
}

/** Single source of truth for full board, firmware, live test, and fit protection readiness. */
export function isOfferFullyVerified(offer: SupplierOffer): boolean {
  return Boolean(
    offer.hasBoardPhoto &&
      offer.benchTested &&
      offer.hasFitGuarantee &&
      offer.donorPanelConfirmed &&
      offer.bootProofPhotoUrl,
  );
}

/** Keeps the floating partial-code marker badge inside the image frame near edges. */
export function getMarkerBadgeClasses(marker: CircleMarker): {
  horizontal: string;
  vertical: string;
} {
  const isNearTop = marker.yPercent < 28;
  const isNearLeft = marker.xPercent < 25;
  const isNearRight = marker.xPercent > 75;

  return {
    horizontal: isNearLeft
      ? 'left-0'
      : isNearRight
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2',
    vertical: isNearTop ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
  };
}

