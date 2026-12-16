import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import api from '../services/api';
import { Sparkles, FileText, CheckCircle2, Clock, ArrowRight, Loader2 } from 'lucide-react';

interface Estatisticas { total_roteiros: number; total_cts: number; total_hus: number }
interface HistoricoItem { id: number; identificacao_alm: string; nome_historia: string; quantidade_cts: number; score: number }
export function Dashboard() {
  const [stats, setStats] = useState<Estatisticas>({ total_roteiros: 0, total_cts: 0, total_hus: 0 });
  const [recentes, setRecentes] = useState<HistoricoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    Promise.all([api.get<Estatisticas>('/api/v1/estatisticas'), api.get<HistoricoItem[]>('/api/v1/historico')])
      .then(([s, h]) => { setStats(s.data); setRecentes(h.data.slice(0, 5)); })
      .catch(() => setErro(true)).finally(() => setLoading(false));
  }, []);
  const cards = [
    { label: 'Roteiros gerados', value: loading ? '—' : String(stats.total_roteiros), icon: FileText, color: 'text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10' },
    { label: 'Casos de teste', value: loading ? '—' : String(stats.total_cts), icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'HUs analisadas', value: loading ? '—' : String(stats.total_hus), icon: Clock, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
  ];
  return (
    <>
      <TopBar title="Dashboard" subtitle="Visão geral dos seus roteiros de teste" />
      <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8"><div className="max-w-6xl mx-auto space-y-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 p-6 sm:p-8 text-white shadow-lg shadow-brand-600/20"><div className="relative z-10 max-w-2xl"><div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium mb-4"><Sparkles className="w-3 h-3" /> IA na nuvem · Groq</div><h2 className="text-2xl font-bold mb-2">Transforme HUs em roteiros de teste profissionais</h2><p className="text-brand-100 text-sm mb-6">Cole sua História de Usuário e gere casos de teste nos formatos Jira Wiki Markup e DokuWiki.</p><Link to="/novo" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-brand-700 font-medium text-sm rounded-lg hover:bg-brand-50">Gerar novo roteiro <ArrowRight className="w-4 h-4" /></Link></div></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{cards.map(({ label, value, icon: Icon, color }) => <div key={label} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"><div className="flex items-center justify-between mb-3"><span className="text-xs font-medium text-slate-500">{label}</span><span className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}><Icon className="w-4 h-4" /></span></div><p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p></div>)}</div>
        <section><div className="flex items-center justify-between mb-3"><h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Atividades recentes</h3><Link to="/historico" className="text-xs text-brand-600 dark:text-brand-400">Ver histórico</Link></div>{erro && <p role="alert" className="text-sm text-red-600">Não foi possível carregar as atividades recentes.</p>}{loading ? <div className="p-8 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto text-brand-600" /></div> : recentes.length ? <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">{recentes.map((item) => <Link key={item.id} to={'/historico/' + item.id} className="flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50"><FileText className="w-4 h-4 text-brand-600 shrink-0" /><span className="min-w-0 flex-1"><span className="block text-sm text-slate-900 dark:text-slate-100 truncate">{item.nome_historia || item.identificacao_alm || 'Roteiro sem nome'}</span><span className="text-xs text-slate-500">{item.identificacao_alm} · {item.quantidade_cts} CT(s)</span></span><ArrowRight className="w-4 h-4 text-slate-400" /></Link>)}</div> : <p className="text-sm text-slate-500 p-6 bg-white dark:bg-slate-900 rounded-xl">Nenhuma atividade recente.</p>}</section>
      </div></main>
    </>
  );
}
