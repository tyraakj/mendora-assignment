import { createInitialState } from '../data/sampleJob.ts';
import type {
  CheckPing,
  CheckRequestType,
  RepairAppState,
  RoleMode,
  SupplierId,
  SupplierOffer,
  TechCaptureData,
  TechScreen,
} from '../types/repair.ts';

export type RepairAction =
  | { type: 'SET_ROLE'; role: RoleMode }
  | { type: 'SET_TECH_SCREEN'; screen: TechScreen }
  | { type: 'SET_ACTIVE_SUPPLIER_TAB'; supplierId: SupplierId }
  | { type: 'OPEN_INSPECTOR'; supplierId: SupplierId }
  | { type: 'UPDATE_CAPTURE'; patch: Partial<TechCaptureData> }
  | { type: 'TOGGLE_SYMPTOM'; symptom: string }
  | { type: 'TOGGLE_CONNECTOR_CLUE'; clue: string }
  | { type: 'SUBMIT_REQUEST' }
  | {
      type: 'ASK_SUPPLIER_CHECK';
      supplierId: SupplierId;
      checkType: CheckRequestType;
    }
  | { type: 'SUPPLIER_CONFIRM_PANEL_AND_BOOT'; supplierId: SupplierId }
  | { type: 'SUPPLIER_UPLOAD_LAKSHMI_PROOF'; supplierId: SupplierId }
  | {
      type: 'SUPPLIER_UPDATE_OFFER';
      supplierId: SupplierId;
      patch: Partial<SupplierOffer>;
    }
  | {
      type: 'PLACE_FIT_HOLD';
      supplierId: SupplierId;
      mode: 'fit_hold' | 'direct_request';
    }
  | { type: 'RESET_DEMO' };

const CHECK_LABELS: Record<CheckRequestType, string> = {
  panel_and_boot:
    'Confirm 43" CY-BT043 donor panel & send live screen boot proof',
  photo_and_test: 'Send board photo & bench test proof',
  lvds_pinout: 'Send close-up of 51-pin LVDS Pin-1 & sticker rev',
};

function formatTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function toggleListItem(items: string[], item: string): string[] {
  return items.includes(item)
    ? items.filter((entry) => entry !== item)
    : [...items, item];
}

function updateSupplierOffer(
  state: RepairAppState,
  supplierId: SupplierId,
  updater: (offer: SupplierOffer) => SupplierOffer,
): RepairAppState {
  return {
    ...state,
    offers: {
      ...state.offers,
      [supplierId]: updater(state.offers[supplierId]),
    },
  };
}

function answerAwaitingPings(
  pings: CheckPing[],
  replyNote: string,
  proofImage: string,
): CheckPing[] {
  return pings.map((ping) =>
    ping.status === 'awaiting_supplier'
      ? {
          ...ping,
          status: 'answered',
          supplierReplyNote: replyNote,
          attachedProofImage: proofImage,
        }
      : ping,
  );
}

function buildDonorPanelLabel(state: RepairAppState): string {
  const size = state.capture.tvSizeInches.trim() || '43"';
  const panel = state.capture.panelCode.trim() || 'CY-BT043HGPV1H';
  return `${size} ${panel}`;
}

export function repairReducer(
  state: RepairAppState,
  action: RepairAction,
): RepairAppState {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.role };

    case 'SET_TECH_SCREEN':
      return { ...state, techScreen: action.screen };

    case 'SET_ACTIVE_SUPPLIER_TAB':
      return { ...state, activeSupplierTab: action.supplierId };

    case 'OPEN_INSPECTOR':
      return {
        ...state,
        selectedOfferId: action.supplierId,
        techScreen: 'inspector',
      };

    case 'UPDATE_CAPTURE':
      return {
        ...state,
        capture: {
          ...state.capture,
          ...action.patch,
        },
      };

    case 'TOGGLE_SYMPTOM':
      return {
        ...state,
        capture: {
          ...state.capture,
          selectedSymptoms: toggleListItem(
            state.capture.selectedSymptoms,
            action.symptom,
          ),
        },
      };

    case 'TOGGLE_CONNECTOR_CLUE':
      return {
        ...state,
        capture: {
          ...state.capture,
          selectedConnectorClues: toggleListItem(
            state.capture.selectedConnectorClues,
            action.clue,
          ),
        },
      };

    case 'SUBMIT_REQUEST':
      return {
        ...state,
        requestSubmitted: true,
        techScreen: 'offers',
      };

    case 'ASK_SUPPLIER_CHECK': {
      const currentOffer = state.offers[action.supplierId];
      const hasAwaitingSameType = currentOffer.checkPings.some(
        (ping) =>
          ping.type === action.checkType && ping.status === 'awaiting_supplier',
      );

      if (hasAwaitingSameType) {
        return {
          ...state,
          activeSupplierTab: action.supplierId,
        };
      }

      const nextPing: CheckPing = {
        id: `${action.supplierId}-${action.checkType}-${currentOffer.checkPings.length + 1}`,
        type: action.checkType,
        label: CHECK_LABELS[action.checkType],
        sentAt: formatTimeLabel(),
        status: 'awaiting_supplier',
      };

      const nextState = updateSupplierOffer(
        state,
        action.supplierId,
        (offer) => ({
          ...offer,
          checkPings: [...offer.checkPings, nextPing],
        }),
      );

      return {
        ...nextState,
        activeSupplierTab: action.supplierId,
      };
    }

    case 'SUPPLIER_CONFIRM_PANEL_AND_BOOT': {
      const donorLabel = buildDonorPanelLabel(state);
      return updateSupplierOffer(state, action.supplierId, (offer) => ({
        ...offer,
        donorPanelConfirmed: donorLabel,
        bootProofPhotoUrl: '/assets/boot-test-proof.png',
        lvdsCloseupUrl: '/assets/lvds-closeup.png',
        benchTested: true,
        hasBoardPhoto: true,
        boardPhotoUrl: '/assets/supplier-b-board.png',
        benchTestDetails:
          'Confirmed 43" CY-BT043 donor + live HDMI boot photo attached',
        checkPings: answerAwaitingPings(
          offer.checkPings,
          `Confirmed ${donorLabel} donor & attached live HDMI boot + 51-pin LVDS photos.`,
          '/assets/boot-test-proof.png',
        ),
      }));
    }

    case 'SUPPLIER_UPLOAD_LAKSHMI_PROOF': {
      const donorLabel = buildDonorPanelLabel(state);
      return updateSupplierOffer(state, action.supplierId, (offer) => ({
        ...offer,
        hasBoardPhoto: true,
        boardPhotoUrl: '/assets/supplier-b-board.png',
        benchTested: true,
        bootProofPhotoUrl: '/assets/boot-test-proof.png',
        lvdsCloseupUrl: '/assets/lvds-closeup.png',
        hasFitGuarantee: true,
        fitReturnPolicy: '48-hr plug & boot guarantee',
        donorPanelConfirmed: donorLabel,
        boardPcbCode: 'BN41-02756B',
        assemblyCode: 'BN94-15759A',
        benchTestDetails: 'Photo & bench test uploaded',
        checkPings: answerAwaitingPings(
          offer.checkPings,
          `Uploaded board photo, verified BN41-02756B / BN94-15759A (${donorLabel}) & added 48-hr guarantee.`,
          '/assets/boot-test-proof.png',
        ),
      }));
    }

    case 'SUPPLIER_UPDATE_OFFER':
      return updateSupplierOffer(state, action.supplierId, (offer) => ({
        ...offer,
        ...action.patch,
        id: offer.id,
      }));

    case 'PLACE_FIT_HOLD': {
      const offer = state.offers[action.supplierId];
      return {
        ...state,
        holdOrder: {
          supplierId: action.supplierId,
          supplierName: offer.name,
          priceInr: offer.priceInr,
          mode: action.mode,
          ticketCode: 'MND-4821',
          createdAt: formatTimeLabel(),
        },
      };
    }

    case 'RESET_DEMO':
      return createInitialState();
  }
}
