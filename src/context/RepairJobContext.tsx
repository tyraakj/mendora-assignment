import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { createInitialState } from '../data/sampleJob.ts';
import type {
  RepairAppState,
  RoleMode,
  SupplierId,
  TechScreen,
} from '../types/repair.ts';
import { repairReducer, type RepairAction } from './repairReducer.ts';

const LEGACY_STORAGE_KEY = 'mendora_tv_repair_demo_v1';
const STORAGE_KEY = 'mendora_tv_repair_demo_v2';

interface RepairJobContextValue {
  state: RepairAppState;
  dispatch: Dispatch<RepairAction>;
  resetVersion: number;
}

const RepairJobContext = createContext<RepairJobContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidRole(value: unknown): value is RoleMode {
  return value === 'technician' || value === 'supplier';
}

function isValidTechScreen(value: unknown): value is TechScreen {
  return value === 'capture' || value === 'offers' || value === 'inspector';
}

function isValidSupplierId(value: unknown): value is SupplierId {
  return value === 'metro' || value === 'lakshmi';
}

function isValidSupplierShape(value: unknown): boolean {
  return (
    isRecord(value) &&
    isValidSupplierId(value.id) &&
    typeof value.name === 'string' &&
    typeof value.priceInr === 'number' &&
    Array.isArray(value.checkPings)
  );
}

function isValidStoredState(value: unknown): value is RepairAppState {
  if (!isRecord(value)) {
    return false;
  }

  if (
    !isValidRole(value.role) ||
    !isValidTechScreen(value.techScreen) ||
    !isValidSupplierId(value.activeSupplierTab) ||
    !isValidSupplierId(value.selectedOfferId) ||
    typeof value.requestSubmitted !== 'boolean'
  ) {
    return false;
  }

  if (
    !isRecord(value.capture) ||
    typeof value.capture.tvBrandModel !== 'string' ||
    typeof value.capture.panelCode !== 'string' ||
    !isRecord(value.capture.circleMarker) ||
    !Array.isArray(value.capture.selectedSymptoms) ||
    !Array.isArray(value.capture.selectedConnectorClues)
  ) {
    return false;
  }

  if (
    !isRecord(value.offers) ||
    !isValidSupplierShape(value.offers.metro) ||
    !isValidSupplierShape(value.offers.lakshmi)
  ) {
    return false;
  }

  if (value.holdOrder !== null && !isRecord(value.holdOrder)) {
    return false;
  }

  return true;
}

function clearCorruptedStorageKey(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (cleanupError) {
    console.warn(
      'Unable to clear corrupted BoardCheck demo state from localStorage:',
      cleanupError,
    );
  }
}

function loadInitialState(): RepairAppState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }

  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidStoredState(parsed)) {
      clearCorruptedStorageKey();
      return createInitialState();
    }

    return parsed;
  } catch (error) {
    console.warn(
      'Malformed BoardCheck demo state in localStorage; resetting to defaults:',
      error,
    );
    clearCorruptedStorageKey();
    return createInitialState();
  }
}

export function RepairJobProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(
    repairReducer,
    undefined,
    loadInitialState,
  );
  const [resetVersion, setResetVersion] = useState(0);

  const dispatch = useCallback<Dispatch<RepairAction>>((action) => {
    rawDispatch(action);
    if (action.type === 'RESET_DEMO') {
      setResetVersion((version) => version + 1);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Unable to persist BoardCheck demo state:', error);
    }
  }, [state]);

  const contextValue = useMemo(
    () => ({ state, dispatch, resetVersion }),
    [state, dispatch, resetVersion],
  );

  return (
    <RepairJobContext.Provider value={contextValue}>
      {children}
    </RepairJobContext.Provider>
  );
}

export function useRepairJob(): RepairJobContextValue {
  const context = useContext(RepairJobContext);
  if (!context) {
    throw new Error('useRepairJob must be used within a RepairJobProvider');
  }
  return context;
}
