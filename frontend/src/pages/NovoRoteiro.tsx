import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import api from '../services/api';
import { Sparkles, Copy, Download, Check, AlertTriangle, Loader2, ShieldCheck, ShieldAlert, ShieldX, Trash2, Plus, Save, Settings2, RotateCw } from 'lucide-react';

interface CasoTeste {
  id: string;
  fluxo: string;
  titulo: string;
  passos: string[];
  resultado_esperado: string[];
  origem: string;
}

interface AnaliseHU {
  identificacao_alm: string;
  nome_historia: string;
  link_hu: string;
  link_sistema: string;
  objetivo: string;
  pre_condicao: string;
  cenarios_hu: string[];
  prototipos: string;
  tabelas: string;
  mensagens: string;
  regras_negocio: string;
  casos_teste: CasoTeste[];
}

interface ValidacaoItem {
  ct_id?: string;
  ct_ids?: string[];
  tipo: string;
  mensagem: string;
  valor?: string;
}

interface Cobertura {
  cenarios_cobertos: string[];
  cenarios_faltando: string[];
  regras_hu: string[];
  regras_faltando: string[];
}

interface Validacao {
  score: number;
  erros: ValidacaoItem[];
  avisos: ValidacaoItem[];
  cobertura: Cobertura;
  total_erros: number;
  total_avisos: number;
}

interface AnalyzeResponse {
  analise: AnaliseHU;
  quantidade_palavras: number;
  jira_wiki: string;
  dokuwiki: string;
  validacao?: Validacao;
  erro?: string;
}

interface MetaEditavel {
  usuario_senha: string;
  tipo_demanda: string;
  tipo_teste: string;
}

type Aba = 'analise' | 'configurar' | 'jira' | 'dokuwiki' | 'validacao';

const HU_VAZIA: AnaliseHU = {
  identificacao_alm: '', nome_historia: '', link_hu: '', link_sistema: '',
  objetivo: 'N/A', pre_condicao: 'N/A', cenarios_hu: [],
  prototipos: 'N/A', tabelas: 'N/A', mensagens: 'N/A',
  regras_negocio: 'N/A', casos_teste: [],
};

const META_VAZIA: MetaEditavel = {
  usuario_senha: '(a preencher)',
  tipo_demanda: 'Nova funcionalidade',
  tipo_teste: 'Funcional',
};

const TIPOS_TESTE = [
  'Funcional',
  'Integração',
  'Performance',
  'Aceitação',
  'Usabilidade',
  'Segurança',
  'Outros',
];

const inputCls = "w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 transition";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

export function NovoRoteiro() {
  const location = useLocation();
  const templateTexto = (location.state as { templateTexto?: string } | null)?.templateTexto;
  const [hu, setHu] = useState(templateTexto || '');
  const [resposta, setResposta] = useState<AnalyzeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [aplicando, setAplicando] = useState(false);
  const [aba, setAba] = useState<Aba>('analise');
  const [copiado, setCopiado] = useState(false);
  const [editavel, setEditavel] = useState<AnaliseHU | null>(null);
  const [meta, setMeta] = useState<MetaEditavel>(META_VAZIA);
  const [sujo, setSujo] = useState(false);
  const [erroAcao, setErroAcao] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (templateTexto) {
      setHu(templateTexto);
      window.history.replaceState({}, document.title);
    }
  }, [templateTexto]);

  useEffect(() => {
    if (resposta && !resposta.erro) {
      setEditavel(JSON.parse(JSON.stringify(resposta.analise)));
      setMeta(META_VAZIA);
      setSujo(false);
    }
  }, [resposta]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hu.trim()) return;
    setLoading(true);
    setResposta(null);
    setEditavel(null);
    setSujo(false);
    setErroAcao('');
    try {
      const r = await api.post<AnalyzeResponse>('/api/v1/analyze', { texto: hu });
      setResposta(r.data);
      setAba('analise');
    } catch {
      setResposta({
        analise: HU_VAZIA,
        quantidade_palavras: 0,
        jira_wiki: '',
        dokuwiki: '',
        erro: 'Erro ao comunicar com o backend.',
      });
    } finally {
      setLoading(false);
    }
  };

  const limpar = () => {
    setHu('');
    setResposta(null);
    setEditavel(null);
    setMeta(META_VAZIA);
    setCopiado(false);
    setSujo(false);
    setErroAcao('');
    setAba('analise');
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const atualizarCampo = (campo: keyof AnaliseHU, valor: string) => {
    setEditavel((prev) => (prev ? { ...prev, [campo]: valor } : prev));
    setSujo(true);
  };

  const atualizarMeta = (campo: keyof MetaEditavel, valor: string) => {
    setMeta((m) => ({ ...m, [campo]: valor }));
    setSujo(true);
  };

  const aplicarAlteracoes = async () => {
    if (!editavel || !resposta) return;
    setAplicando(true);
    setErroAcao('');
    try {
      const r = await api.post<AnalyzeResponse>('/api/v1/regenerate', {
        analise: editavel,
        hu_original: hu,
        meta,
      });
      setResposta(r.data);
      setSujo(false);
    } catch {
      setErroAcao('Não foi possível regerar os formatos. Verifique sua conexão e tente novamente.');
    } finally {
      setAplicando(false);
    }
  };

  const textoAtual = () => {
    if (!resposta) return '';
    if (aba === 'jira') return resposta.jira_wiki;
    if (aba === 'dokuwiki') return resposta.dokuwiki;
    return '';
  };

  const copiar = async () => {
    const t = textoAtual();
    if (!t) return;
    await navigator.clipboard.writeText(t);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const baixarTxt = () => {
    const t = textoAtual();
    if (!t) return;
    const nome = aba === 'dokuwiki' ? 'roteiro-dokuwiki' : 'roteiro-jira';
    const blob = new Blob([t], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nome}-${resposta?.analise.identificacao_alm || 'roteiro'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scoreBadge = (score: number) => {
    if (score >= 80) return { cor: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 ring-emerald-200 dark:ring-emerald-500/30', icone: ShieldCheck };
    if (score >= 50) return { cor: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 ring-amber-200 dark:ring-amber-500/30', icone: ShieldAlert };
    return { cor: 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 ring-red-200 dark:ring-red-500/30', icone: ShieldX };
  };

  const abasDisponiveis = [
    { id: 'analise' as Aba, label: 'Análise' },
    { id: 'configurar' as Aba, label: 'Configurar' },
    { id: 'jira' as Aba, label: 'Jira Wiki' },
    { id: 'dokuwiki' as Aba, label: 'DokuWiki' },
    { id: 'validacao' as Aba, label: `Validação${resposta?.validacao ? ` (${resposta.validacao.total_erros + resposta.validacao.total_avisos})` : ''}` },
  ];

  const podeCopiarBaixar = aba === 'jira' || aba === 'dokuwiki';

  return (
    <>
      <TopBar title="Novo roteiro" subtitle="Cole a HU e gere o roteiro de testes" />
      <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">História de Usuário</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Cole o texto completo da HU</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 dark:text-slate-500">{hu.length} caracteres</span>
                <button type="button" onClick={limpar} disabled={!hu && !resposta} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed">
                  <Trash2 className="w-3.5 h-3.5" /> Limpar
                </button>
              </div>
            </div>
            <textarea ref={textareaRef} className="w-full p-6 text-sm text-slate-800 dark:text-slate-200 font-mono bg-white dark:bg-slate-900 resize-none focus:outline-none placeholder:text-slate-400" rows={12} placeholder="Cole aqui a História de Usuário completa..." value={hu} onChange={(e) => setHu(e.target.value)} />
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">A IA vai analisar e gerar os casos de teste automaticamente.</p>
              <button type="submit" disabled={loading || !hu.trim()} className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition shadow-sm">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analisando...</> : <><Sparkles className="w-4 h-4" /> Gerar roteiro</>}
              </button>
            </div>
          </form>
          {erroAcao && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{erroAcao}</p>}
          {resposta?.erro && (
            <div role="alert" className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-800 dark:text-red-300">Erro ao processar</p>
                <p className="text-xs text-red-700 dark:text-red-400 mt-1">{resposta.erro}</p>
              </div>
              <button onClick={limpar} className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"><Plus className="w-3.5 h-3.5" /> Novo</button>
            </div>
          )}
          {resposta && !resposta.erro && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors">
              <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {(() => { const { cor, icone: Icone } = scoreBadge(resposta.validacao?.score || 0); return <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ${cor}`}><Icone className="w-3.5 h-3.5" /> {resposta.validacao?.score ?? 0}%</span>; })()}
                  <span className="text-xs text-slate-500">{resposta.analise.casos_teste.length} CT(s)</span>
                </div>
                {sujo && <button onClick={aplicarAlteracoes} disabled={aplicando} className="inline-flex items-center gap-2 px-3 py-2 bg-brand-600 text-white rounded-lg text-xs disabled:opacity-50">{aplicando ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCw className="w-3.5 h-3.5" />} Aplicar alterações</button>}
              </div>
              <div className="px-6 border-b border-slate-100 dark:border-slate-800 flex gap-1 overflow-x-auto">
                {abasDisponiveis.map((t) => <button key={t.id} onClick={() => setAba(t.id)} className={`relative shrink-0 px-4 py-3 text-sm font-medium transition ${aba === t.id ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400'}`}>{t.label}{aba === t.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-600 rounded-t-full" />}</button>)}
                <div className="ml-auto flex items-center gap-2 py-2">
                  {podeCopiarBaixar && <><button onClick={copiar} className="px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 rounded-lg">{copiado ? 'Copiado' : 'Copiar'}</button><button onClick={baixarTxt} className="px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 rounded-lg"><Download className="w-3.5 h-3.5 inline" /> TXT</button></>}
                </div>
              </div>
              {aba === 'analise' && <div className="p-6 space-y-4"><h3 className="font-semibold text-sm">Análise da HU</h3><p className="text-sm text-slate-600 dark:text-slate-300">{editavel?.objetivo}</p><p className="text-xs text-slate-500">Pré-condição: {editavel?.pre_condicao}</p></div>}
              {aba === 'configurar' && editavel && <div className="p-6 space-y-4">
                <Field label="Usuário e senha"><input className={inputCls} value={meta.usuario_senha} onChange={(e) => atualizarMeta('usuario_senha', e.target.value)} /></Field>
                <Field label="Tipo de demanda"><select className={inputCls} value={meta.tipo_demanda} onChange={(e) => atualizarMeta('tipo_demanda', e.target.value)}><option>Nova funcionalidade</option><option>Melhoria</option><option>Outros</option></select></Field>
                <Field label="Tipo de teste"><select className={inputCls} value={meta.tipo_teste} onChange={(e) => atualizarMeta('tipo_teste', e.target.value)}>{TIPOS_TESTE.map((t) => <option key={t}>{t}</option>)}</select></Field>
              </div>}
              {aba === 'jira' && <pre className="p-6 text-xs whitespace-pre-wrap overflow-x-auto">{resposta.jira_wiki}</pre>}
              {aba === 'dokuwiki' && <pre className="p-6 text-xs whitespace-pre-wrap overflow-x-auto">{resposta.dokuwiki}</pre>}
              {aba === 'validacao' && <div className="p-6 space-y-3"><p className="text-sm">Erros: {resposta.validacao?.total_erros ?? 0} · Avisos: {resposta.validacao?.total_avisos ?? 0}</p>{[...(resposta.validacao?.erros || []), ...(resposta.validacao?.avisos || [])].map((v, i) => <p key={i} className="text-xs text-slate-600 dark:text-slate-300">{v.ct_id ? `${v.ct_id}: ` : ''}{v.mensagem}</p>)}</div>}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
