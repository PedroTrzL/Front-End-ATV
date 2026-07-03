import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ActivityLogProvider } from './context/ActivityLogContext';
import { ToastProvider } from './context/ToastContext';
import { CategoriasPage } from './pages/CategoriasPage';
import { CursosPage } from './pages/CursosPage';
import { DashboardPage } from './pages/DashboardPage';
import { UsuariosPage } from './pages/UsuariosPage';

function App() {
  return (
    <ActivityLogProvider>
      <ToastProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="usuarios" element={<UsuariosPage />} />
            <Route path="categorias" element={<CategoriasPage />} />
            <Route path="cursos" element={<CursosPage />} />
          </Route>
        </Routes>
      </ToastProvider>
    </ActivityLogProvider>
  );
}

export default App;
