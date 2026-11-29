export type RoleMode = 'technician' | 'supplier';
export type TechScreen = 'capture' | 'offers' | 'inspector';
export type SupplierId = 'metro' | 'lakshmi';
export type CheckRequestType = 'panel_and_boot' | 'photo_and_test' | 'lvds_pinout';
export type TrustStatus = 'verified' | 'pending' | 'missing';

export interface CircleMarker {
  xPercent: number;
  yPercent: number;
  note: string;
}

export interface BoardHotspot {
  id: 'sticker' | 'lvds' | 'psu' | 'ports';
  label: string;
  shortLabel: string;
  oldBoardPos: { x: number; y: number };
  supplierBoardPos: { x: number; y: number };
  oldBoardDetail: string;
  supplierBoardDetail: string;
  matchStatus: 'match' | 'check' | 'resolved';
  resolvedDetail: string;
  techTip: string;
}

export interface PinoutSpecItem {
  id: string;
  label: string;
  oldValue: string;
  supplierValue: string;
  verifiedValue: string;
  requiresCheck?: boolean;
}

export interface CheckPing {
  id: string;
  type: CheckRequestType;
  label: string;
  sentAt: string;
  status: 'awaiting_supplier' | 'answered';
  supplierReplyNote?: string;
  attachedProofImage?: string;
}

export interface SupplierOffer {
  id: SupplierId;
  name: string;
  city: string;
  responseTime: string;
  priceInr: number;
  etaLabel: string;
  boardPcbCode: string;
  assemblyCode: string;
  donorPanelConfirmed: string | null;
  hasBoardPhoto: boolean;
  boardPhotoUrl: string | null;
  benchTested: boolean;
  benchTestDetails: string;
  bootProofPhotoUrl: string | null;
  lvdsCloseupUrl: string | null;
  fitReturnPolicy: string;
  hasFitGuarantee: boolean;
  supplierNote: string;
  checkPings: CheckPing[];
}

export interface TechCaptureData {
  tvBrandModel: string;
  panelCode: string;
  tvSizeInches: string;
  partialBoardCode: string;
  stickerCaptured: boolean;
  customStickerDataUrl: string | null;
  boardPhotoCaptured: boolean;
  circleMarker: CircleMarker;
  voiceNotePlayed: boolean;
  voiceRecordedCustom: boolean;
  voiceDurationSec: number;
  voiceTranscript: string;
  selectedSymptoms: string[];
  selectedConnectorClues: string[];
  showPinoutClues: boolean;
}

export interface HoldOrder {
  supplierId: SupplierId;
  supplierName: string;
  priceInr: number;
  mode: 'fit_hold' | 'direct_request';
  ticketCode: string;
  createdAt: string;
}

export interface RepairAppState {
  role: RoleMode;
  techScreen: TechScreen;
  activeSupplierTab: SupplierId;
  selectedOfferId: SupplierId;
  requestSubmitted: boolean;
  capture: TechCaptureData;
  offers: Record<SupplierId, SupplierOffer>;
  holdOrder: HoldOrder | null;
}
