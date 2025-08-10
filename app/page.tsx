'use client';
import { useEffect, useMemo, useState } from 'react';
import { getAllPrompts } from '@/lib/prompts-client';

type Prompt = {
  id: string;
  title: string;
  tags?: string[];
  ramo?: string[];
  fase?: string[];
  aseguradora?: string[];
  keywords?: string[];
  raw: string;
};

const cls = (...xs: (string|false|undefined)[]) => xs.filter(Boolean).join(' ');

export default function Page() {
  const [all, setAll] = useState<Prompt[]>([]);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<{ramo:string[];fase:string[];aseguradora:string[];tags:string[]}>({
    ramo: [], fase: [], aseguradora: [], tags: []
  });
  const [favs, setFavs] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('prompt_favs_v1') || '[]'); } catch { return []; }
  });
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [selected, setSelected] = useState<Prompt|null>(null);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    getAllPrompts().then(setAll);
  }, []);

  useEffect(() => {
    localStorage.setItem('prompt_favs_v1', JSON.stringify(favs));
  }, [favs]);

  const unique = useMemo(() => {
    const u = { ramo: new Set<string>(), fase: new Set<string>(), aseguradora: new Set<string>(), tags: new Set<string>() };
    all.forEach(p => {
      p.ramo?.forEach(x => u.ramo.add(x));
      p.fase?.forEach(x => u.fase.add(x));
      p.aseguradora?.forEach(x => u.aseguradora.add(x));
      p.tags?.forEach(x => u.tags.add(x));
    });
    return { ramo: [...u.ramo], fase: [...u.fase], aseguradora: [...u.aseguradora], tags: [...u.tags] };
  }, [all]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const words = q ? q.split(/\s+/) : [];
    const matchArr = (arr?: string[], sel?: string[]) => !sel || sel.length===0 ? true : (arr||[]).some(x => sel.includes(x));
    const check = (p: Prompt) => {
      if (onlyFavs && !favs.includes(p.id)) return false;
      if (!matchArr(p.ramo, filters.ramo)) return false;
      if (!matchArr(p.fase, filters.fase)) return false;
      if (!matchArr(p.aseguradora, filters.aseguradora)) return false;
      if (!matchArr(p.tags, filters.tags)) return false;
      if (!q) return true;
      const hay = (p.title + ' ' + (p.tags||[]).join(' ') + ' ' + (p.keywords||[]).join(' ') + ' ' + p.raw)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return words.every(w => hay.includes(w));
    };
    return all.filter(check);
  }, [all, query, filters, favs, onlyFavs]);

  const toggleFav = (id: string) => {
    setFavs(prev => prev.includes(id) ? prev.filter(x => x!==id) : [...prev, id]);
  };

  const copy = async (txt: string) => {
    try { await navigator.clipboard.writeText(txt); alert('Copiado ✓'); } catch { alert('No se pudo copiar'); }
  };

  const exportTxt = (p: Prompt) => {
    const blob = new Blob([p.raw], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${p.id}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 backdrop-blur bg-black/30 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Biblioteca de Prompts · Versión Pro</h1>
            <p className="text-xs sm:text-sm text-slate-300/80">Búsqueda, filtros, favoritos, copia y exportación.</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={()=>setDark(d=>!d)} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-sm">{dark? '☾ Oscuro':'☀ Claro'}</button>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <input
              value={query}
              onChange={e=>setQuery(e.target.value)}
              placeholder="Buscar por título, tags o texto…"
              className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <label className="flex items-center gap-2 text-xs sm:text-sm">
              <input type="checkbox" className="accent-indigo-500" checked={onlyFavs} onChange={e=>setOnlyFavs(e.target.checked)} />
              Solo favoritos
            </label>
          </div>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <FilterChips label="Ramo" values={unique.ramo} selected={filters.ramo} onChange={sel=>setFilters(f=>({...f, ramo: sel}))} />
            <FilterChips label="Fase" values={unique.fase} selected={filters.fase} onChange={sel=>setFilters(f=>({...f, fase: sel}))} />
            <FilterChips label="Aseguradora" values={unique.aseguradora} selected={filters.aseguradora} onChange={sel=>setFilters(f=>({...f, aseguradora: sel}))} />
            <FilterChips label="Tags" values={unique.tags} selected={filters.tags} onChange={sel=>setFilters(f=>({...f, tags: sel}))} />
          </div>
          <div className="mt-2 text-xs text-slate-400">{results.length} resultados • {all.length} prompts</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {results.length===0 ? <div className="text-center text-slate-400">Sin resultados.</div> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(p => (
              <article key={p.id} className="group rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition shadow-sm overflow-hidden">
                <div className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold leading-tight">{p.title}</h3>
                    <button
                      title={'Favorito'}
                      onClick={()=>toggleFav(p.id)}
                      className={cls('px-2 py-1 rounded-lg text-xs border', favs.includes(p.id) ? 'bg-yellow-400/20 border-yellow-300/30 text-yellow-300' : 'bg-white/10 border-white/10 text-slate-300')}
                    >{favs.includes(p.id) ? '★' : '☆'}</button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(p.tags||[]).map(t => <span key={t} className="text-[10px] px-2 py-1 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">{t}</span>)}
                  </div>
                  <p className="text-sm text-slate-300 line-clamp-3 whitespace-pre-wrap">{p.raw.slice(0,240)}{p.raw.length>240?'…':''}</p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={()=>setSelected(p)} className="flex-1 px-3 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm">Ver</button>
                    <button onClick={()=>copy(p.raw)} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm">Copiar</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {selected && (
        <div className="fixed inset-0 z-30">
          <div className="absolute inset-0 bg-black/70" onClick={()=>setSelected(null)} />
          <div className="absolute inset-0 grid place-items-center p-4">
            <div className="w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl bg-slate-900 border border-white/10 shadow-2xl">
              <div className="flex justify-end">
                <button onClick={()=>setSelected(null)} className="m-2 px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/20">Cerrar ✕</button>
              </div>
              <div className="px-5 pb-6 overflow-y-auto max-h-[78vh]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold leading-tight">{selected.title}</h2>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {(selected.tags||[]).map(t => <span key={t} className="text-[10px] px-2 py-1 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">{t}</span>)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={()=>toggleFav(selected.id)} className={cls('px-3 py-2 rounded-xl text-sm border', favs.includes(selected.id) ? 'bg-yellow-400/20 border-yellow-300/30 text-yellow-300' : 'bg-white/10 border-white/10')}>{favs.includes(selected.id)?'★ Favorito':'☆ Favorito'}</button>
                    <button onClick={()=>copy(selected.raw)} className="px-3 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm">Copiar</button>
                    <button onClick={()=>copy(selected.raw.replace(/\[EDITABLE\]/g, ''))} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm">Copiar (sin [EDITABLE])</button>
                    <button onClick={()=>exportTxt(selected)} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm">Exportar .txt</button>
                  </div>
                </div>
                <div className="mt-4 text-sm whitespace-pre-wrap leading-relaxed bg-white/5 border border-white/10 rounded-xl p-4">{selected.raw}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="max-w-6xl mx-auto px-4 pb-10 text-center text-xs text-slate-400">
        Listo para publicar en GitHub o Vercel.
      </footer>
    </div>
  );
}

function FilterChips({ label, values, selected, onChange }:{ label:string; values:string[]; selected:string[]; onChange:(sel:string[])=>void }) {
  const toggle = (v:string) => {
    const set = new Set(selected);
    set.has(v) ? set.delete(v) : set.add(v);
    onChange([...set]);
  };
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-slate-400 mb-1">{label}</div>
      <div className="flex flex-wrap gap-2">
        {values.length === 0 ? (
          <span className="text-slate-500 text-xs">—</span>
        ) : (
          values.map(v => (
            <button key={v} onClick={()=>toggle(v)} className={
              selected.includes(v)
                ? 'px-3 py-1.5 rounded-full text-xs border bg-cyan-500/20 border-cyan-300/30 text-cyan-200'
                : 'px-3 py-1.5 rounded-full text-xs border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }>{v}</button>
          ))
        )}
      </div>
    </div>
  );
}
