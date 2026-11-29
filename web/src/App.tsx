import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CommandCenterPage } from './pages/CommandCenterPage';
import { DataExplorerPage } from './pages/DataExplorerPage';
import { DengueTrendsPage } from './pages/DengueTrendsPage';
import { DistrictIntelligencePage } from './pages/DistrictIntelligencePage';
import { ForecastLabPage } from './pages/ForecastLabPage';
import { RainfallSignalsPage } from './pages/RainfallSignalsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<CommandCenterPage />} />
            <Route path="/trends" element={<DengueTrendsPage />} />
            <Route path="/districts" element={<DistrictIntelligencePage />} />
            <Route path="/rainfall" element={<RainfallSignalsPage />} />
            <Route path="/forecast" element={<ForecastLabPage />} />
            <Route path="/explorer" element={<DataExplorerPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
