import { useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/Login';
import { GarcomPage } from './pages/Garcom';
import { CozinhaPage } from './pages/Cozinha';
import { CaixaPage } from './pages/Caixa';
import { BarPage } from './pages/Bar';
import { GerentePage } from './pages/Gerente';
import { AdminPage } from './pages/Admin';
import { EstoquePage } from './pages/Estoque';
import { SuportePage } from './pages/Suporte';
import { MuralPage } from './pages/Shared/MuralPage';
import { Toast } from './components/Toast';

const PERFIL_PAGES: Record<string, React.FC> = {
  Garcom:        GarcomPage,
  Cozinheira:    CozinhaPage,
  AuxCozinha:    CozinhaPage,
  Caixa:         CaixaPage,
  Bar:           BarPage,
  Gerente:       GerentePage,
  Admin:         () => <AdminPage />,
  Master:        () => <AdminPage isMaster />,
  Estoque:       EstoquePage,
  Suporte:       SuportePage,
  Churrasqueiro: () => <MuralPage title="Churrasqueiro" perfilKey="Churrasqueiro" destFilter="Churrasqueira" />,
  Cumim:         () => <MuralPage title="Cumim" perfilKey="Cumim" destFilter="Cumim" />,
  Seguranca:     () => <MuralPage title="Segurança" perfilKey="Seguranca" destFilter="Segurança" />,
  Faxineira:     () => <MuralPage title="Faxineira" perfilKey="Faxineira" destFilter="Limpeza" />,
};

export function App() {
  const { usuario, perfilAtivo } = useAuth();

  if (!usuario || !perfilAtivo) {
    return (
      <>
        <LoginPage />
        <Toast />
      </>
    );
  }

  const PageComponent = PERFIL_PAGES[perfilAtivo] ?? (() => (
    <MuralPage title={perfilAtivo} perfilKey={perfilAtivo} />
  ));

  return (
    <>
      <PageComponent />
      <Toast />
    </>
  );
}

export default App;
