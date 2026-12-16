import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import api from '../services/api';
import { FileText, Plus, Pencil, Trash2, Play, X, Loader2 } from 'lucide-react';

interface Template {
  id: number;
  nome: string;
  descricao: string;
  texto_base_hu: string;
  criado_em: string;
  atualizado_em: string;
}

const vazio = { nome: '', descricao: '', texto_base_hu: '' };
const inputCls = 'w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500';

export function Templates() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<Template[]>([]);
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState<number | null>(null);
  const [modal, setModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [confirmarExclusao, setConfirmarExclusao] = useState<number | null>(null);

  const carregar = async () => {
    setLoading(true);
    try {
      const r = await api.get<Template[]>('/api/v1/templates');
      setItens(r.data);
      setErro('');
    } catch {
      setErro('Não foi possível carregar os templates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void carregar(); }, []);

  const abrirNovo = () => {
    setForm(vazio);
    setEditando(null);
    setModal(true);
    setErro('');
  };

  const editar = (item: Template) => {
    setForm({ nome: item.nome, descricao: item.descricao || '', texto_base_hu: item.texto_base_hu });
    setEditando(item.id);
    setModal(true);
    setErro('');
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim() || !form.texto_base_hu.trim()) return;
    setSalvando(true);
    setErro('');
    try {
      if (editando) await api.put(`/api/v1/templates/${editando}`, form);
      else await api.post('/api/v1/templates', form);
      setModal(false);
      await carregar();
    } catch {
      setErro('Não foi possível salvar o template.');
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async () => {
    if (confirmarExclusao === null) return;
    try {
      await api.delete(`/api/v1/templates/${confirmarExclusao}`);
      setItens((atual) => atual.filter((item) => item.id !== confirmarExclusao));
      setConfirmarExclusao(null);
    } catch {
      setErro('Não foi possível excluir o template.');
    }
  };

  const usar = (item: Template) => navigate('/novo', { state: { templateTexto: item.texto_base_hu } });

  return (
    <>
      <TopBar title="Templates" subtitle="Modelos reutilizáveis de roteiro" />
      <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Seus templates</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Guarde estruturas de HU para reutilizar quando precisar.</p>
            </div>
            <button onClick={abrirNovo} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-lg">
              <Plus className="w-4 h-4" /> Novo template
            </button>
          </div>

          {erro && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{erro}</p>}
          {loading ? (
            <div className="p-12 text-center text-slate-500"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
          ) : itens.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
              <FileText className="w-8 h-8 mx-auto text-slate-400 mb-3" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Nenhum template cadastrado</p>
              <p className="text-xs text-slate-500 mt-1">Crie um modelo com nome, descrição e texto-base da HU.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {itens.map((item) => (
                <article key={item.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center shrink-0"><FileText className="w-4 h-4 text-brand-600 dark:text-brand-400" /></div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 break-words">{item.nome}</h3>
                      <p className="text-xs text-slate-500 mt-1">{item.descricao || 'Sem descrição'}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 line-clamp-3 whitespace-pre-wrap">{item.texto_base_hu}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-5">
                    <button onClick={() => usar(item)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs rounded-lg"><Play className="w-3.5 h-3.5" /> Usar template</button>
                    <button onClick={() => editar(item)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-lg"><Pencil className="w-3.5 h-3.5" /> Editar</button>
                    <button onClick={() => setConfirmarExclusao(item.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg" aria-label={`Excluir template ${item.nome}`}><Trash2 className="w-4 h-4" /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      {confirmarExclusao !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 p-4 flex items-center justify-center">
          <section role="dialog" aria-modal="true" aria-labelledby="template-delete-title" className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-xl p-5 space-y-4">
            <h2 id="template-delete-title" className="font-semibold text-slate-900 dark:text-slate-100">Excluir template?</h2>
            <p className="text-sm text-slate-500">Essa ação não poderá ser desfeita.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmarExclusao(null)} className="px-3 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-800">Cancelar</button>
              <button onClick={() => void excluir()} className="px-3 py-2 text-sm rounded-lg bg-red-600 text-white">Excluir</button>
            </div>
          </section>
        </div>
      )}
      {modal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 p-4 flex items-center justify-center" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(false); }}>
          <form onSubmit={salvar} role="dialog" aria-modal="true" aria-labelledby="template-title" className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="template-title" className="font-semibold text-slate-900 dark:text-slate-100">{editando ? 'Editar template' : 'Novo template'}</h2>
              <button type="button" onClick={() => setModal(false)} aria-label="Fechar"><X className="w-5 h-5" /></button>
            </div>
            <label className="block text-xs text-slate-500">Nome<input required maxLength={160} className={inputCls + ' mt-1'} value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></label>
            <label className="block text-xs text-slate-500">Descrição<input maxLength={500} className={inputCls + ' mt-1'} value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} /></label>
            <label className="block text-xs text-slate-500">Texto-base da HU<textarea required rows={10} className={inputCls + ' mt-1 font-mono'} value={form.texto_base_hu} onChange={(e) => setForm({ ...form, texto_base_hu: e.target.value })} /></label>
            {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-800">Cancelar</button>
              <button disabled={salvando} className="px-4 py-2 text-sm rounded-lg bg-brand-600 text-white disabled:opacity-50">{salvando ? 'Salvando...' : 'Salvar template'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
