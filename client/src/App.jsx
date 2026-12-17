import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.jsx';
import { Today } from './pages/Today.jsx';
import { All } from './pages/All.jsx';
import { ToastProvider, ToastViewport } from './components/ui/Toast.jsx';

export function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Today />} />
          <Route path="/semua" element={<All />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <ToastViewport />
    </ToastProvider>
  );
}
