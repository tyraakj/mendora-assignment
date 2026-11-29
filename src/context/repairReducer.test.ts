import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../data/sampleJob.ts';
import { repairReducer } from './repairReducer.ts';

test('submitting tech capture opens offers screen and marks requestSubmitted', () => {
  const initial = createInitialState();
  const next = repairReducer(initial, { type: 'SUBMIT_REQUEST' });

  assert.equal(next.requestSubmitted, true);
  assert.equal(next.techScreen, 'offers');
  assert.equal(initial.requestSubmitted, false);
});

test('technician sending panel_and_boot check creates awaiting ping on metro and sets active tab', () => {
  const initial = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  const next = repairReducer(initial, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'metro',
    checkType: 'panel_and_boot',
  });

  assert.equal(next.activeSupplierTab, 'metro');
  assert.equal(next.offers.metro.checkPings.length, 1);
  assert.equal(next.offers.metro.checkPings[0].type, 'panel_and_boot');
  assert.equal(next.offers.metro.checkPings[0].status, 'awaiting_supplier');
  assert.equal(
    next.offers.metro.checkPings[0].label,
    'Confirm 43" CY-BT043 donor panel & send live screen boot proof',
  );
  assert.ok(next.offers.metro.checkPings[0].id.length > 0);
  assert.ok(next.offers.metro.checkPings[0].sentAt.length > 0);
});

test('ASK_SUPPLIER_CHECK deduplicates identical awaiting check pings of the same type', () => {
  let state = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  state = repairReducer(state, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'metro',
    checkType: 'panel_and_boot',
  });
  const afterDuplicate = repairReducer(state, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'metro',
    checkType: 'panel_and_boot',
  });

  assert.equal(afterDuplicate.offers.metro.checkPings.length, 1);

  const afterDifferentCheck = repairReducer(afterDuplicate, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'metro',
    checkType: 'lvds_pinout',
  });
  assert.equal(afterDifferentCheck.offers.metro.checkPings.length, 2);
  assert.equal(
    afterDifferentCheck.offers.metro.checkPings[1].label,
    'Send close-up of 51-pin LVDS Pin-1 & sticker rev',
  );
});

test('supplier confirming panel and boot proof marks pings answered and attaches proof', () => {
  let state = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  state = repairReducer(state, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'metro',
    checkType: 'panel_and_boot',
  });
  state = repairReducer(state, {
    type: 'SUPPLIER_CONFIRM_PANEL_AND_BOOT',
    supplierId: 'metro',
  });

  assert.equal(state.offers.metro.donorPanelConfirmed, '43" CY-BT043HGPV1H');
  assert.equal(state.offers.metro.bootProofPhotoUrl, '/assets/boot-test-proof.png');
  assert.equal(state.offers.metro.lvdsCloseupUrl, '/assets/lvds-closeup.png');
  assert.equal(state.offers.metro.benchTested, true);
  assert.equal(state.offers.metro.hasBoardPhoto, true);
  assert.equal(state.offers.metro.boardPhotoUrl, '/assets/supplier-b-board.png');
  assert.equal(
    state.offers.metro.benchTestDetails,
    'Confirmed 43" CY-BT043 donor + live HDMI boot photo attached',
  );
  assert.equal(state.offers.metro.checkPings[0].status, 'answered');
  assert.equal(
    state.offers.metro.checkPings[0].attachedProofImage,
    '/assets/boot-test-proof.png',
  );
  assert.ok((state.offers.metro.checkPings[0].supplierReplyNote ?? '').length > 0);
});

test('SUPPLIER_UPLOAD_LAKSHMI_PROOF upgrades lakshmi offer with photo, guarantee, and answered pings', () => {
  let state = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  state = repairReducer(state, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'lakshmi',
    checkType: 'photo_and_test',
  });
  assert.equal(state.activeSupplierTab, 'lakshmi');
  assert.equal(
    state.offers.lakshmi.checkPings[0].label,
    'Send board photo & bench test proof',
  );

  state = repairReducer(state, {
    type: 'SUPPLIER_UPLOAD_LAKSHMI_PROOF',
    supplierId: 'lakshmi',
  });

  assert.equal(state.offers.lakshmi.hasBoardPhoto, true);
  assert.equal(state.offers.lakshmi.boardPhotoUrl, '/assets/supplier-b-board.png');
  assert.equal(state.offers.lakshmi.benchTested, true);
  assert.equal(state.offers.lakshmi.bootProofPhotoUrl, '/assets/boot-test-proof.png');
  assert.equal(state.offers.lakshmi.lvdsCloseupUrl, '/assets/lvds-closeup.png');
  assert.equal(state.offers.lakshmi.hasFitGuarantee, true);
  assert.equal(state.offers.lakshmi.fitReturnPolicy, '48-hr plug & boot guarantee');
  assert.equal(state.offers.lakshmi.donorPanelConfirmed, '43" CY-BT043HGPV1H');
  assert.equal(state.offers.lakshmi.boardPcbCode, 'BN41-02756B');
  assert.equal(state.offers.lakshmi.assemblyCode, 'BN94-15759A');
  assert.equal(state.offers.lakshmi.benchTestDetails, 'Photo & bench test uploaded');
  assert.equal(state.offers.lakshmi.checkPings[0].status, 'answered');
});

test('placing fit-check hold creates holdOrder ticket and reset restores initial state', () => {
  let state = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  state = repairReducer(state, {
    type: 'PLACE_FIT_HOLD',
    supplierId: 'metro',
    mode: 'fit_hold',
  });

  assert.equal(state.holdOrder?.supplierId, 'metro');
  assert.equal(state.holdOrder?.supplierName, 'Metro TV Parts');
  assert.equal(state.holdOrder?.priceInr, 2950);
  assert.equal(state.holdOrder?.mode, 'fit_hold');
  assert.equal(state.holdOrder?.ticketCode, 'MND-4821');
  assert.ok((state.holdOrder?.createdAt ?? '').length > 0);

  const reset = repairReducer(state, { type: 'RESET_DEMO' });
  assert.equal(reset.holdOrder, null);
  assert.equal(reset.techScreen, 'capture');
  assert.equal(reset.requestSubmitted, false);
  assert.equal(reset.offers.metro.donorPanelConfirmed, null);
  assert.equal(reset.offers.metro.checkPings.length, 0);
});

test('navigation, capture edits, symptom/clue toggles, and supplier offer patch work cleanly', () => {
  let state = createInitialState();

  state = repairReducer(state, { type: 'SET_ROLE', role: 'supplier' });
  assert.equal(state.role, 'supplier');

  state = repairReducer(state, { type: 'SET_ACTIVE_SUPPLIER_TAB', supplierId: 'lakshmi' });
  assert.equal(state.activeSupplierTab, 'lakshmi');

  state = repairReducer(state, { type: 'OPEN_INSPECTOR', supplierId: 'lakshmi' });
  assert.equal(state.selectedOfferId, 'lakshmi');
  assert.equal(state.techScreen, 'inspector');

  state = repairReducer(state, { type: 'SET_TECH_SCREEN', screen: 'capture' });
  assert.equal(state.techScreen, 'capture');

  state = repairReducer(state, {
    type: 'UPDATE_CAPTURE',
    patch: { voiceNotePlayed: true, showPinoutClues: true },
  });
  assert.equal(state.capture.voiceNotePlayed, true);
  assert.equal(state.capture.showPinoutClues, true);

  state = repairReducer(state, { type: 'TOGGLE_SYMPTOM', symptom: 'Audio Dead' });
  assert.equal(state.capture.selectedSymptoms.includes('Audio Dead'), true);
  state = repairReducer(state, { type: 'TOGGLE_SYMPTOM', symptom: 'Audio Dead' });
  assert.equal(state.capture.selectedSymptoms.includes('Audio Dead'), false);

  state = repairReducer(state, { type: 'TOGGLE_CONNECTOR_CLUE', clue: 'Single T-Con Ribbon' });
  assert.equal(state.capture.selectedConnectorClues.includes('Single T-Con Ribbon'), true);
  state = repairReducer(state, { type: 'TOGGLE_CONNECTOR_CLUE', clue: 'Single T-Con Ribbon' });
  assert.equal(state.capture.selectedConnectorClues.includes('Single T-Con Ribbon'), false);

  state = repairReducer(state, {
    type: 'SUPPLIER_UPDATE_OFFER',
    supplierId: 'lakshmi',
    patch: { priceInr: 2300, etaLabel: 'Tomorrow 12 PM' },
  });
  assert.equal(state.offers.lakshmi.priceInr, 2300);
  assert.equal(state.offers.lakshmi.etaLabel, 'Tomorrow 12 PM');

  state = repairReducer(state, {
    type: 'PLACE_FIT_HOLD',
    supplierId: 'lakshmi',
    mode: 'direct_request',
  });
  assert.equal(state.holdOrder?.priceInr, 2300);
  assert.equal(state.holdOrder?.mode, 'direct_request');
});

test('supplier confirmation derives donor panel label from capture tvSizeInches and panelCode', () => {
  let state = repairReducer(createInitialState(), {
    type: 'UPDATE_CAPTURE',
    patch: { tvSizeInches: '50"', panelCode: 'CY-BT050HGLV2H' },
  });
  state = repairReducer(state, {
    type: 'SUPPLIER_CONFIRM_PANEL_AND_BOOT',
    supplierId: 'metro',
  });
  assert.equal(state.offers.metro.donorPanelConfirmed, '50" CY-BT050HGLV2H');
});
