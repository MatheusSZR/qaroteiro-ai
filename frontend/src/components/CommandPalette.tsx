import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import api from '../services/api';

interface ItemHistorico { id: number; nome_historia: string; identificacao_alm: string }
interface CommandItem { id: string; label: string; group: string; keywords?: string[] }

export function CommandPalette() {
  const navigate = useNavigate();
  const [aberta, setAberta] = useState(false);
  const [termo, setTermo] = useState('');
  const [itens, setItens] = useState<CommandItem[]>([]);

  const carregarHistorico = async () => {
    try {
      const r = await api.get<ItemHistorico[]>('/api/v1/historico');
      setItens(r.data.slice(0, 30).map((h) => ({
        id: 'hist-' + h.id,
        label: h.nome_historia || h.identificacao_alm || 'Roteiro sem nome',
        group: 'Histórico',
        keywords: [h.identificacao_alm, h.nome_historia].filter(Boolean),
      })));
    } catch { setItens([]); }
  };

  const abrir = () => { setAberta(true); setTermo(''); void carregarHistorico(); };

  useEffect(() => {
    const onOpen = () => abrir();
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setAberta((atual) => {
          if (!atual) { setTermo(''); void carregarHistorico(); }
          return !atual;
        });
      }
      if (event.key === 'Escape') setAberta(false);
    };
    window.addEventListener('qaroteiro:open-search', onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('qaroteiro:open-search', onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const comandos: CommandItem[] = [
    { id: 'nav-dash', label: 'Dashboard', group: 'Navegação' },
    { id: 'nav-novo', label: 'Novo roteiro', group: 'Navegação' },
    { id: 'nav-hist', label: 'Histórico', group: 'Navegação' },
    { id: 'nav-tpl', label: 'Templates', group: 'Navegação' },
    { id: 'nav-cfg', label: 'Configurações', group: 'Navegação' },
    ...itens,
  ];
  const filtrados = useMemo(() => {
    const q = termo.trim().toLowerCase();
    return q ? comandos.filter((item) => [item.label, ...(item.keywords || [])].some((v) => v.toLowerCase().includes(q))) : comandos;
  }, [termo, itens]);

  const selecionar = (id: string) => {
    setAberta(false);
    if (id.startsWith('hist-')) { navigate('/historico/' + id.slice(5)); return; }
    const rotas: Record<string, string> = {
      'nav-dash': '/', 'nav-novo': '/novo', 'nav-hist': '/historico',
      'nav-tpl': '/templates', 'nav-cfg': '/configuracoes',
    };
    if (rotas[id]) navigate(rotas[id]);
  };

  if (!aberta) return null;
  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/60 p-4 flex items-start justify-center pt-[12vh]" onMouseDown={(e) => { if (e.target === e.currentTarget) setAberta(false); }}>
      <section role="dialog" aria-modal="true" aria-label="Buscar no QARoteiro" className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input autoFocus value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Buscar páginas ou roteiros pelo nome/ALM..." className="flex-1 bg-transparent outline-none text-sm text-slate-900 dark:text-slate-100" />
          <button onClick={() => setAberta(false)} aria-label="Fechar"><X className="w-4 h-4" /></button>
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtrados.length ? filtrados.map((item) => (
            <button key={item.id} onClick={() => selecionar(item.id)} className="w-full flex items-center justify-between text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
              <span><span className="block text-sm text-slate-800 dark:text-slate-100">{item.label}</span><span className="text-[10px] text-slate-400">{item.group}</span></span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          )) : <p className="p-6 text-center text-sm text-slate-500">Nenhum resultado encontrado.</p>}
        </div>
        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400">Esc para fechar · Ctrl K para abrir</div>
      </section>
    </div>
  );
}
