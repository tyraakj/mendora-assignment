import type {
  BoardHotspot,
  PinoutSpecItem,
  RepairAppState,
} from '../types/repair.ts';

export const SYMPTOM_OPTIONS: string[] = [
  'No Display',
  '2x Red Blink',
  'Burnt HDMI IC',
  'Same 43" Panel FW',
  'Audio Dead',
];

export const CONNECTOR_CLUE_OPTIONS: string[] = [
  '51-pin LVDS',
  '12-pin PSU',
  'Single T-Con Ribbon',
  '3x HDMI + Optical',
];

export const BOARD_HOTSPOTS: BoardHotspot[] = [
  {
    id: 'sticker',
    label: 'Board Sticker & Rev',
    shortLabel: '1 Sticker',
    oldBoardPos: { x: 41, y: 46 },
    supplierBoardPos: { x: 37, y: 54 },
    oldBoardDetail:
      'PCB silkscreen BN41-0275? partially legible; white BN94 assembly sticker is heat-charred.',
    supplierBoardDetail:
      'PCB BN41-02756B with intact white assembly sticker BN94-15759A.',
    matchStatus: 'check',
    resolvedDetail:
      'Confirmed 43" CY-BT043HGPV1H donor firmware on BN94-15759A sticker.',
    techTip:
      'Same BN41 bare PCB can carry 43" or 50" firmware — the BN94 sticker and donor panel must match your TV.',
  },
  {
    id: 'lvds',
    label: 'Screen Ribbon Slot (LVDS)',
    shortLabel: '2 LVDS',
    oldBoardPos: { x: 51, y: 21 },
    supplierBoardPos: { x: 51, y: 20 },
    oldBoardDetail:
      '51-pin FI-RE51S single-ribbon LVDS socket at top edge (Pin-1 on left, 12V Vcc-Panel).',
    supplierBoardDetail:
      '51-pin FI-RE51S single-ribbon LVDS socket matching top-center orientation.',
    matchStatus: 'check',
    resolvedDetail:
      '51-pin FI-RE51S LVDS Pin-1 arrow & lock latch verified via close-up photo.',
    techTip:
      'Reversed Pin-1 or wrong panel rail voltage (12V vs 5V) can blow the T-Con fuse on first power-on.',
  },
  {
    id: 'psu',
    label: 'Power Plug (CNM803)',
    shortLabel: '3 Power',
    oldBoardPos: { x: 82, y: 34 },
    supplierBoardPos: { x: 82, y: 51 },
    oldBoardDetail:
      '12-pin white CNM803 power supply harness on right edge (A5V / 13V / PS-ON / BL-ON).',
    supplierBoardDetail:
      '12-pin white CNM803 socket in right-edge position with matching pin keyway.',
    matchStatus: 'match',
    resolvedDetail:
      '12-pin CNM803 PSU harness pinout and keyway match Samsung TU8000 power board.',
    techTip:
      'Verify the 12-pin latch orientation matches your PSU cable without forcing the plug.',
  },
  {
    id: 'ports',
    label: 'Side I/O Ports & HDMI',
    shortLabel: '4 HDMI',
    oldBoardPos: { x: 45, y: 83 },
    supplierBoardPos: { x: 50, y: 78 },
    oldBoardDetail:
      '3x HDMI, Optical out & RF tuner along bottom edge — visible burn above HDMI-1 IC.',
    supplierBoardDetail:
      '3x HDMI + Optical + RF tuner present with clean HDMI controller IC (note tuner left/right bracket side).',
    matchStatus: 'match',
    resolvedDetail:
      'All HDMI 1-3 EDID ports tested OK; check rear cabinet tuner cutout bracket on fit.',
    techTip:
      'Check HDMI and RF tuner cutout alignment against the TV back cover bracket before tightening screws.',
  },
];

export const PINOUT_SPEC_ROWS: PinoutSpecItem[] = [
  {
    id: 'bom-fw',
    label: 'PCB vs Assembly BOM/FW',
    oldValue: 'BN41-0275? (BN94 charred)',
    supplierValue: 'BN41-02756B / BN94-15759A',
    verifiedValue: 'BN94-15759A matched to 43" CY-BT043HGPV1H',
    requiresCheck: true,
  },
  {
    id: 'lvds-interface',
    label: 'Panel LVDS Interface',
    oldValue: '51-pin FI-RE51S · 12V Vcc-Panel · JEIDA',
    supplierValue: '51-pin FI-RE51S · Pin-1 photo pending',
    verifiedValue: '51-pin FI-RE51S · Pin-1 & 12V JEIDA confirmed',
    requiresCheck: true,
  },
  {
    id: 'psu-harness',
    label: 'PSU Harness (CNM803)',
    oldValue: '12-pin: A5V / 13V / PS-ON / BL-ON',
    supplierValue: '12-pin CNM803 · Identical Samsung keyway',
    verifiedValue: '12-pin CNM803 · Identical Samsung keyway',
    requiresCheck: false,
  },
  {
    id: 'bench-rails',
    label: 'Measured Bench Rails & Ports',
    oldValue: 'HDMI-1 IC shorted (2x blink fault)',
    supplierValue: '1.1V Core / 1.8V eMMC / 3.3V Stby · HDMI 1-3 EDID OK',
    verifiedValue: 'Rails OK + live HDMI lit-screen test verified',
    requiresCheck: false,
  },
];

export function createInitialState(): RepairAppState {
  return {
    role: 'technician',
    techScreen: 'capture',
    activeSupplierTab: 'metro',
    selectedOfferId: 'metro',
    requestSubmitted: false,
    holdOrder: null,
    capture: {
      tvBrandModel: 'Samsung UA43TU8000KXXL',
      panelCode: 'CY-BT043HGPV1H',
      tvSizeInches: '43"',
      partialBoardCode: 'BN41-0275?',
      stickerCaptured: true,
      customStickerDataUrl: null,
      boardPhotoCaptured: true,
      circleMarker: {
        xPercent: 42,
        yPercent: 52,
        note: 'Burnt HDMI IC + partial code BN41-0275?',
      },
      voiceNotePlayed: false,
      voiceRecordedCustom: false,
      voiceDurationSec: 9,
      voiceTranscript:
        'Red standby light blinks twice, IC near HDMI 1 burnt. Need replacement for 43-inch CY-BT043 panel with 51-pin ribbon.',
      selectedSymptoms: [
        'No Display',
        '2x Red Blink',
        'Burnt HDMI IC',
        'Same 43" Panel FW',
      ],
      selectedConnectorClues: ['51-pin LVDS', '12-pin PSU'],
      showPinoutClues: false,
    },
    offers: {
      metro: {
        id: 'metro',
        name: 'Metro TV Parts',
        city: 'Lamington Rd, Mumbai',
        responseTime: 'Replied in 8 min',
        priceInr: 2950,
        etaLabel: 'Tomorrow 10 AM',
        boardPcbCode: 'BN41-02756B',
        assemblyCode: 'BN94-15759A',
        donorPanelConfirmed: null,
        hasBoardPhoto: true,
        boardPhotoUrl: '/assets/supplier-b-board.png',
        benchTested: true,
        benchTestDetails:
          'Standby LED, 12V rail & HDMI 1-3 EDID tested on bench',
        bootProofPhotoUrl: null,
        lvdsCloseupUrl: null,
        fitReturnPolicy: '48-hr plug & boot guarantee',
        hasFitGuarantee: true,
        supplierNote:
          'Clean tested board BN41-02756B / BN94-15759A. Same 51-pin connector.',
        checkPings: [],
      },
      lakshmi: {
        id: 'lakshmi',
        name: 'Lakshmi Spares',
        city: 'SP Road, Bengaluru',
        responseTime: 'Replied in 4 min',
        priceInr: 2150,
        etaLabel: 'Same-day courier',
        boardPcbCode: 'TU8000 Main',
        assemblyCode: 'Not checked',
        donorPanelConfirmed: null,
        hasBoardPhoto: false,
        boardPhotoUrl: null,
        benchTested: false,
        benchTestDetails: 'Pulled from scrap unit — not bench tested',
        bootProofPhotoUrl: null,
        lvdsCloseupUrl: null,
        fitReturnPolicy: 'No returns on electrical boards',
        hasFitGuarantee: false,
        supplierNote:
          'TU8000 mainboard ready stock, lowest rate ₹2,150. Same look board.',
        checkPings: [],
      },
    },
  };
}
