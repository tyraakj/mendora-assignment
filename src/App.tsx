import { MobileShell } from './components/MobileShell';
import { SupplierScreen } from './components/supplier/SupplierScreen';
import { CaptureScreen } from './components/technician/CaptureScreen';
import { InspectorScreen } from './components/technician/InspectorScreen';
import { OffersScreen } from './components/technician/OffersScreen';
import { RepairJobProvider, useRepairJob } from './context/RepairJobContext';

function ActiveBoardCheckScreen() {
  const { state, resetVersion } = useRepairJob();

  if (state.role === 'supplier') {
    return <SupplierScreen key={resetVersion} />;
  }

  switch (state.techScreen) {
    case 'capture':
      return <CaptureScreen key={resetVersion} />;
    case 'offers':
      return <OffersScreen key={resetVersion} />;
    case 'inspector':
      return <InspectorScreen key={resetVersion} />;
  }
}

export function App() {
  return (
    <RepairJobProvider>
      <MobileShell>
        <ActiveBoardCheckScreen />
      </MobileShell>
    </RepairJobProvider>
  );
}
