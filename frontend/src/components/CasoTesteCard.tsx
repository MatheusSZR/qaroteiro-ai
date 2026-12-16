import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface CasoTesteCardData {
  id: string;
  fluxo: string;
  titulo: string;
  passos: string[];
  resultado_esperado: string[];
  origem?: string;
}

export function CasoTesteCard({ caso }: { caso: CasoTesteCardData }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    const texto = [
      caso.id + ' - ' + caso.titulo,
      'Fluxo: ' + caso.fluxo,
      'Passos:',
      ...caso.passos.map((passo) => '- ' + passo),
      'Resultado esperado:',
      ...caso.resultado_esperado.map((resultado) => '- ' + resultado),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    } catch {
      setCopiado(false);
    }
  };
  const fluxo = caso.fluxo.toLowerCase();
  const cor = fluxo.includes('negativ')
    ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 ring-red-200 dark:ring-red-500/30'
    : fluxo.includes('alternativ')
      ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-amber-200 dark:ring-amber-500/30'
      : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-200 dark:ring-emerald-500/30';
  return (
    <article className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
      <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-brand-700 dark:text-brand-400">{caso.id}</span>
          <span className={'text-[10px] font-medium px-2 py-0.5 rounded-full ring-1 ' + cor}>{caso.fluxo}</span>
        </div>
        <button type="button" onClick={() => void copiar()} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300" aria-label={'Copiar ' + caso.id}>
          {copiado ? <><Check className="w-3.5 h-3.5" /> Copiado</> : <><Copy className="w-3.5 h-3.5" /> Copiar CT</>}
        </button>
      </div>
      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-3">{caso.titulo}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Passos</p><ul className="space-y-1">{caso.passos.map((p, i) => <li key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{p}</li>)}</ul></div>
        <div><p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Resultado esperado</p><ul className="space-y-1">{caso.resultado_esperado.map((r, i) => <li key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{r}</li>)}</ul></div>
      </div>
    </article>
  );
}
