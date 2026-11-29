import type { ReactNode } from 'react';
import { Check, ChevronRight, RotateCcw, Store, Wrench } from 'lucide-react';
import { useRepairJob } from '../context/RepairJobContext';
import type { TechScreen } from '../types/repair';

interface MobileShellProps {
  children: ReactNode;
}

interface StepItem {
  id: TechScreen;
  stepNum: number;
  label: string;
}

const TECH_STEPS: StepItem[] = [
  { id: 'capture', stepNum: 1, label: 'Capture' },
  { id: 'offers', stepNum: 2, label: 'Offers' },
  { id: 'inspector', stepNum: 3, label: 'Verify' },
];

export function MobileShell({ children }: MobileShellProps) {
  const { state, dispatch } = useRepairJob();

  const awaitingCheckCount = Object.values(state.offers).reduce(
    (count, offer) =>
      count +
      offer.checkPings.filter((ping) => ping.status === 'awaiting_supplier')
        .length,
    0,
  );

  const isTechnician = state.role === 'technician';
  const offerCount = Object.keys(state.offers).length;

  return (
    <div className="min-h-dvh w-full bg-[#F6F7F9] sm:bg-slate-950 sm:flex sm:flex-col sm:items-center sm:justify-center sm:px-4 sm:py-4">
      <div className="h-dvh w-full bg-[#F6F7F9] text-slate-900 flex flex-col overflow-x-clip sm:min-h-0 sm:w-full sm:max-w-[390px] sm:h-[844px] sm:max-h-[92dvh] sm:rounded-[36px] sm:border-[8px] sm:border-slate-800 sm:shadow-2xl sm:overflow-hidden">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3.5 pt-3 pb-2.5 shrink-0">
          {/* Row 1: Brand mark + role subtitle + Reset Demo */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
                <span className="font-mono text-xs font-semibold tracking-tighter">
                  BC
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold tracking-tight text-slate-900 truncate">
                    BoardCheck
                  </span>
                  <span
                    className={`inline-block h-2 w-2 shrink-0 rounded-full ${awaitingCheckCount > 0
                        ? 'bg-amber-500 animate-pulse'
                        : 'bg-emerald-500'
                      }`}
                    title={
                      awaitingCheckCount > 0
                        ? 'Awaiting supplier check'
                        : 'PCB bench link active'
                    }
                  />
                </div>
                <p className="text-[11px] font-medium text-slate-500 leading-tight truncate">
                  {isTechnician ? 'Ramesh Electronics' : 'Supplier Portal'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'RESET_DEMO' })}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 hover:border-slate-300 active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3 text-slate-500" />
              <span>Reset Demo</span>
            </button>
          </div>

          {/* Row 2: Role Switcher Segmented Control */}
          <div
            role="group"
            aria-label="Workspace role"
            className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200/70"
          >
            <button
              type="button"
              aria-pressed={isTechnician}
              onClick={() =>
                dispatch({ type: 'SET_ROLE', role: 'technician' })
              }
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${isTechnician
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span>Technician</span>
            </button>

            <button
              type="button"
              aria-pressed={!isTechnician}
              onClick={() => dispatch({ type: 'SET_ROLE', role: 'supplier' })}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${!isTechnician
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <Store className="h-3.5 w-3.5 shrink-0" />
              <span>Supplier</span>
              {awaitingCheckCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold leading-none text-amber-800 border border-amber-300 animate-pulse">
                  {awaitingCheckCount}{' '}
                  {awaitingCheckCount === 1 ? 'check' : 'checks'}
                </span>
              )}
            </button>
          </div>

          {/* Row 3: Technician Walkthrough Step Strip */}
          {isTechnician && (
            <nav
              aria-label="Technician walkthrough steps"
              className="mt-2 flex items-center gap-1"
            >
              {TECH_STEPS.map((step, index) => {
                const isActive = state.techScreen === step.id;
                const isOffersReady =
                  step.id === 'offers' && state.requestSubmitted;
                const isHoldPlaced =
                  step.id === 'inspector' && state.holdOrder !== null;

                return (
                  <div
                    key={step.id}
                    className="flex flex-1 items-center gap-1 min-w-0"
                  >
                    <button
                      type="button"
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() =>
                        dispatch({ type: 'SET_TECH_SCREEN', screen: step.id })
                      }
                      className={`flex w-full items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition cursor-pointer truncate ${isActive
                          ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                          : isHoldPlaced
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : isOffersReady
                              ? 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                    >
                      <span className="truncate">
                        {step.stepNum}. {step.label}
                      </span>

                      {step.id === 'offers' && (
                        <span
                          className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none ${isActive
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-200 text-slate-700'
                            }`}
                        >
                          {offerCount}
                        </span>
                      )}

                      {isHoldPlaced && (
                        <span
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${isActive
                              ? 'bg-emerald-500 text-white'
                              : 'bg-emerald-600 text-white'
                            }`}
                        >
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>

                    {index < TECH_STEPS.length - 1 && (
                      <ChevronRight className="h-3 w-3 shrink-0 text-slate-300" />
                    )}
                  </div>
                );
              })}
            </nav>
          )}
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
          {children}
        </main>
      </div>

      <p className="hidden sm:block mt-2.5 text-[11px] font-medium tracking-wide text-slate-500 select-none">
        BoardCheck · Mobile Technician Prototype
      </p>
    </div>
  );
}
