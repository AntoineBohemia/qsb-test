import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import { cn } from '../lib/utils';
import { AFFAIRES_DATA, CAT_COLORS } from '../data/constants';
import CreationDialog from './CreationDialog';

function StatusPill({ statut }) {
  const map = { 'En cours': 'var(--text-muted)', 'En attente': '#fb923c', 'Clôturée': 'var(--text-muted)' };
  return (
    <span className="inline-flex items-center gap-[6px] px-[9px] py-[2px] rounded-full border border-border-default bg-surface-card font-medium text-[11.5px] leading-none font-sans text-ink2 whitespace-nowrap">
      <span className="w-[6px] h-[6px] rounded-full" style={{ background: map[statut] || 'var(--text-muted)' }} />{statut}
    </span>
  );
}

function Money({ v, kind }) {
  if (v === null) return <span className="text-right font-medium text-[13.5px] leading-none font-sans text-ink3">—</span>;
  const neg = v.startsWith('-');
  const disp = neg ? `(${v.slice(1)} €)` : `${v} €`;
  const colorCls = (kind === 'marge' && neg) ? 'text-negative' : (kind === 'marge' && !neg ? 'text-positive' : 'text-ink');
  return (
    <span className={cn('num text-right leading-none font-sans whitespace-nowrap tabular-nums', kind === 'marge' ? 'font-semibold text-[13.5px]' : 'font-medium text-[13.5px]', colorCls)}>
      {neg && kind === 'marge' && <span className="mr-[3px]">▼</span>}{disp}
    </span>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  const on = !!value;
  const chevronSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")";
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className={cn(
        'appearance-none h-9 pl-3 pr-[30px] rounded-md border font-medium text-[13px] leading-none font-sans cursor-pointer outline-none bg-no-repeat',
        on ? 'border-brand bg-brand-soft text-positive' : 'border-border-input bg-surface-card text-ink2',
      )}
      style={{ backgroundImage: chevronSvg, backgroundPosition: 'right 10px center' }}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

const LCOLS = '13px minmax(210px,1.7fr) 1.1fr 116px 116px 1fr 1fr 1fr 1fr 26px';

function ListeRow({ r, i }) {
  return (
    <Link to="/affaires/1"
      className={cn('items-center gap-[14px] px-[18px] py-[13px] no-underline text-inherit cursor-pointer transition-colors duration-[120ms] hover:bg-surface-sunken', i && 'border-t border-border-subtle', r.closed && 'opacity-55')}
      style={{ display: 'grid', gridTemplateColumns: LCOLS }}>
      <span className="w-[9px] h-[9px] rounded-full inline-block" style={{ background: CAT_COLORS[r.cat] }} title={r.mission} />
      <span className="min-w-0">
        <span className="block font-semibold text-sm leading-[1.25] font-sans text-ink overflow-hidden text-ellipsis whitespace-nowrap">{r.nom}</span>
        <span className="block font-normal text-xs leading-[1.2] font-sans text-ink3 mt-[3px]">{r.mission}</span>
      </span>
      <span className="font-normal text-[13.5px] leading-[1.3] font-sans text-ink2 overflow-hidden text-ellipsis whitespace-nowrap">{r.client}</span>
      <span><StatusPill statut={r.statut} /></span>
      <span className="font-normal text-[13px] leading-none font-sans text-ink2">{r.agence}</span>
      <Money v={r.ca} /><Money v={r.cout} /><Money v={r.marge} kind="marge" /><Money v={r.reste} kind="reste" />
      <span className="inline-flex justify-end text-ink3"><Icon name="chevron-right" size={16} /></span>
    </Link>
  );
}

export default function ListeAffaires() {
  const [q, setQ] = useState('');
  const [fStatut, setFS] = useState('');
  const [fType, setFT] = useState('');
  const [fAgence, setFA] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const norm = (s) => (s || '').toLowerCase();
  const filtered = AFFAIRES_DATA.filter((r) =>
    (!q || norm(r.nom).includes(norm(q)) || norm(r.client).includes(norm(q)))
    && (!fStatut || r.statut === fStatut)
    && (!fType || r.mission === fType)
    && (!fAgence || r.agence === fAgence));

  const active = [
    q && { l: `« ${q} »`, clear: () => setQ('') },
    fStatut && { l: `Statut : ${fStatut}`, clear: () => setFS('') },
    fType && { l: `Type : ${fType}`, clear: () => setFT('') },
    fAgence && { l: `Agence : ${fAgence}`, clear: () => setFA('') },
  ].filter(Boolean);

  const resetAll = () => { setQ(''); setFS(''); setFT(''); setFA(''); };
  const statuts = ['En cours', 'En attente', 'Clôturée'];
  const types = [...new Set(AFFAIRES_DATA.map((r) => r.mission))];
  const agences = [...new Set(AFFAIRES_DATA.map((r) => r.agence))];

  const th = (label, align) => (
    <span className={cn('font-medium text-xs leading-none font-sans text-ink3 uppercase tracking-[0.03em] whitespace-nowrap', align === 'right' && 'text-right')}>{label}</span>
  );

  return (
    <AppLayout crumbs={['Affaires']}>
      <div className="p-6 px-[30px]">
        <div className="flex items-end gap-[14px] mb-5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="font-semibold text-[28px] leading-[1.1] font-sans text-ink tracking-[-0.015em]">Affaires</h1>
              <span className="font-medium text-[13px] leading-none font-sans text-ink3">{AFFAIRES_DATA.length} affaires</span>
            </div>
            <p className="font-normal text-[13.5px] leading-none font-sans text-ink3 mt-2">Périmètre : Agence Lyon · pilotage quotidien</p>
          </div>
          <button onClick={() => setDialogOpen(true)} className="inline-flex items-center gap-2 h-[38px] px-4 rounded-md font-semibold text-sm leading-none font-sans cursor-pointer bg-brand text-on-brand border border-brand whitespace-nowrap flex-none">
            <Icon name="plus" size={17} />Nouvelle affaire
          </button>
        </div>

        <div className={cn('flex items-center gap-[10px] flex-wrap', active.length ? 'mb-3' : 'mb-4')}>
          <div className="flex items-center gap-[9px] h-[38px] px-3 flex-[1_1_280px] max-w-[360px] border border-border-input rounded-md bg-surface-card text-ink3">
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une affaire, un client…"
              className="border-none outline-none bg-transparent font-normal text-[13.5px] leading-none font-sans text-ink flex-1 min-w-0" />
          </div>
          <div className="flex-1" />
          <FilterSelect label="Statut" value={fStatut} onChange={setFS} options={statuts} />
          <FilterSelect label="Type de mission" value={fType} onChange={setFT} options={types} />
          <FilterSelect label="Agence" value={fAgence} onChange={setFA} options={agences} />
        </div>

        {active.length > 0 && (
          <div className="flex items-center gap-[9px] mb-4 flex-wrap">
            {active.map((a, i) => (
              <span key={i} className="inline-flex items-center gap-[5px] h-[26px] pl-[11px] pr-1 rounded-full bg-brand-soft text-positive font-semibold text-xs leading-none font-sans">
                {a.l}
                <span onClick={a.clear} className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full cursor-pointer"><Icon name="plus" size={12} style={{ transform: 'rotate(45deg)' }} /></span>
              </span>
            ))}
            <span onClick={resetAll} className="font-medium text-[12.5px] leading-none font-sans text-ink3 cursor-pointer">Tout effacer</span>
          </div>
        )}

        <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
          <div className="items-center gap-[14px] px-[18px] py-[11px] bg-surface-sunken border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: LCOLS }}>
            <span />{th('Nom de l\u2019affaire')}{th('Client')}{th('Statut')}{th('Agence')}{th('CA', 'right')}{th('Coût', 'right')}{th('Marge', 'right')}{th('Reste à facturer', 'right')}<span />
          </div>
          {filtered.length > 0 ? filtered.map((r, i) => <ListeRow key={r.nom} r={r} i={i} />) : (
            <div className="py-[52px] px-[18px] flex flex-col items-center gap-3">
              <span className="inline-flex text-ink3"><Icon name={active.length ? 'search' : 'folder-kanban'} size={26} /></span>
              <span className="font-medium text-sm leading-[1.4] font-sans text-ink text-center">{active.length ? 'Aucune affaire ne correspond à votre recherche.' : 'Aucune affaire dans ce périmètre pour le moment.'}</span>
              {active.length
                ? <button onClick={resetAll} className="h-[34px] px-[14px] rounded-md cursor-pointer bg-surface-card text-ink border border-border-input font-medium text-[13px] leading-none font-sans">Réinitialiser les filtres</button>
                : <button onClick={() => setDialogOpen(true)} className="inline-flex items-center gap-[7px] h-9 px-[14px] rounded-md cursor-pointer bg-brand text-on-brand border border-brand font-semibold text-[13px] leading-none font-sans"><Icon name="plus" size={15} />Créer une affaire</button>}
            </div>
          )}
          <div className="flex items-center justify-between px-[18px] py-3 border-t border-border-subtle bg-surface-sunken">
            <span className="font-normal text-[12.5px] leading-none font-sans text-ink3">{filtered.length} résultat{filtered.length > 1 ? 's' : ''} sur {AFFAIRES_DATA.length}</span>
            <div className="flex gap-[6px]">
              {['‹', '1', '›'].map((p, i) => (
                <span key={i} className={cn('inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-sm border font-medium text-[12.5px] leading-none font-sans', p === '1' ? 'border-brand bg-brand-soft text-positive' : 'border-border-input bg-surface-card text-ink2')}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      {dialogOpen && <CreationDialog onClose={() => setDialogOpen(false)} />}
    </AppLayout>
  );
}
