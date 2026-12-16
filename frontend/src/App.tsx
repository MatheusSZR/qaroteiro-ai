import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { CommandPalette } from './components/CommandPalette';
import { Dashboard } from './pages/Dashboard';
import { NovoRoteiro } from './pages/NovoRoteiro';
import { Historico } from './pages/Historico';
import { HistoricoDetalhePage } from './pages/HistoricoDetalhe';
import { Templates } from './pages/Templates';
import { Configuracoes } from './pages/Configuracoes';

function NotFound() {
  return <main className="flex-1 grid place-items-center p-8"><div className="text-center"><p className="text-5xl font-bold text-slate-300">404</p><h1 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Página não encontrada</h1><p className="mt-1 text-sm text-slate-500">O endereço acessado não existe.</p><Link to="/" className="inline-flex mt-5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm">Voltar ao início</Link></div></main>;
}
function App() {
  return <BrowserRouter><CommandPalette /><Routes><Route element={<AppLayout />}>
    <Route path="/" element={<Dashboard />} /><Route path="/novo" element={<NovoRoteiro />} />
    <Route path="/historico" element={<Historico />} /><Route path="/historico/:id" element={<HistoricoDetalhePage />} />
    <Route path="/templates" element={<Templates />} /><Route path="/configuracoes" element={<Configuracoes />} />
    <Route path="*" element={<NotFound />} />
  </Route></Routes></BrowserRouter>;
}
export default App;
