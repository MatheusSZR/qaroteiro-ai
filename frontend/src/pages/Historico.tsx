import { useEffect, useMemo, useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import api from '../services/api';
import { History, FileText, Trash2, ArrowRight, Loader2, ShieldCheck, ShieldAlert, ShieldX, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HistoricoItem {
  id: number; identificacao_alm: string; nome_historia: string;
  criado_em: string; quantidade_cts: number; score: number;
}
function scoreBadge(score: number) {
  if (score >= 80) return { cor: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 ring-emerald-200 dark:ring-emerald-500/30', icone: ShieldCheck };
  if (score >= 50) return { cor: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 ring-amber-200 dark:ring-amber-500/30', icone: ShieldAlert };
  return { cor: 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 ring-red-200 dark:ring-red-500/30', icone: ShieldX };
}
function formatarData(iso: string) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return iso; }
}

export function Historico() {
  const [itens, setItens] = useState<HistoricoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState<number | null>(null);
  const [busca, setBusca] = useState('');
  const [scoreMin, setScoreMin] = useState('todos');
  const [confirmar, setConfirmar] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState('');
  const navigate = useNavigate();

  const carregar = () => {
    setLoading(true); setErro(null);
    api.get<HistoricoItem[]>('/api/v1/historico').then((r) => setItens(r.data))
      .catch(() => setErro('Erro ao carregar o histórico.'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { carregar(); }, []);

  const filtrados = useMemo(() => itens.filter((item) => {
    const q = busca.trim().toLowerCase();
    const corresponde = !q || [item.nome_historia, item.identificacao_alm].some((v) => (v || '').toLowerCase().includes(q));
    const score = scoreMin === 'todos' || (scoreMin === '80' ? item.score >= 80 : scoreMin === '50' ? item.score >= 50 && item.score < 80 : item.score < 50);
    return corresponde && score;
  }), [itens, busca, scoreMin]);

  const excluir = async () => {
    if (confirmar === null) return;
    const id = confirmar; setExcluindo(id); setMensagem('');
    try {
      await api.delete('/api/v1/historico/' + id);
      setItens((prev) => prev.filter((i) => i.id !== id));
      setConfirmar(null);
    } catch { setMensagem('Não foi possível excluir o roteiro. Tente novamente.'); }
    finally { setExcluindo(null); }
  };

  return (
    <>
      <TopBar title="Histórico" subtitle="Roteiros gerados anteriormente" />
      <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
            <div><h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{filtrados.length} {filtrados.length === 1 ? 'roteiro' : 'roteiros'}</h2><p className="text-xs text-slate-500 mt-0.5">Pesquise pelo nome da HU ou identificação ALM.</p></div>
            <button onClick={carregar} className="self-start px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg">Atualizar</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_190px] gap-3 mb-5">
            <label className="flex items-center gap-2 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900"><Search className="w-4 h-4 text-slate-400" /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome da HU ou ALM..." className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-slate-100" /></label>
            <select value={scoreMin} onChange={(e) => setScoreMin(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"><option value="todos">Todas as pontuações</option><option value="80">80% ou mais</option><option value="50">50% a 79%</option><option value="0">Abaixo de 50%</option></select>
          </div>
          {erro && <div role="alert" className="p-4 bg-red-50 dark:bg-red-500/10 rounded-xl mb-5 text-sm text-red-700 dark:text-red-400">{erro}</div>}
          {mensagem && <p role="alert" className="mb-4 text-sm text-red-600">{mensagem}</p>}
          {loading && <div className="p-16 text-center bg-white dark:bg-slate-900 rounded-xl"><Loader2 className="w-6 h-6 text-brand-600 mx-auto animate-spin mb-3" />Carregando histórico...</div>}
          {!loading && !erro && filtrados.length === 0 && <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800"><History className="w-7 h-7 mx-auto text-slate-400 mb-3" /><p className="text-sm text-slate-700 dark:text-slate-300">{itens.length ? 'Nenhum roteiro corresponde aos filtros.' : 'Nenhum roteiro gerado ainda.'}</p></div>}
          {!loading && filtrados.length > 0 && <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
            {filtrados.map((item) => {
              const { cor, icone: Icone } = scoreBadge(item.score);
              return <div key={item.id} className="flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <button onClick={() => navigate('/historico/' + item.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                  <span className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center shrink-0"><FileText className="w-5 h-5 text-brand-600 dark:text-brand-400" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{item.nome_historia || item.identificacao_alm || '(sem nome)'}</span><span className="block text-xs text-slate-500 mt-1">{formatarData(item.criado_em)} · {item.quantidade_cts} CT(s) · {item.identificacao_alm}</span></span>
                  <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold ring-1 ${cor}`}><Icone className="w-3 h-3" />{item.score}%</span>
                </button>
                <button onClick={() => setConfirmar(item.id)} disabled={excluindo === item.id} aria-label={'Excluir roteiro ' + item.identificacao_alm} title="Excluir" className="shrink-0 p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>;
            })}
          </div>}
        </div>
      </main>
      {confirmar !== null && <div className="fixed inset-0 z-50 bg-slate-950/60 p-4 flex items-center justify-center"><section role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-xl p-5 space-y-4"><h2 id="confirm-title" className="font-semibold text-slate-900 dark:text-slate-100">Excluir roteiro?</h2><p className="text-sm text-slate-500">Essa ação não poderá ser desfeita.</p><div className="flex justify-end gap-2"><button onClick={() => setConfirmar(null)} className="px-3 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-800">Cancelar</button><button onClick={() => void excluir()} disabled={excluindo !== null} className="px-3 py-2 text-sm rounded-lg bg-red-600 text-white disabled:opacity-50">{excluindo !== null ? 'Excluindo...' : 'Excluir'}</button></div></section></div>}
    </>
  );
}
