import AppRouter from './routers/AppRouter';
import { AppProvider } from './context/AppContext';

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
