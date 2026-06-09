import { useState, useRef } from 'react';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import { cn } from '../lib/utils';
import { RATES_BY_YEAR } from '../data/constants';

const CURRENT_YEAR = 2026;

const INIT_AGENCES = [
  { id: 1, nom: 'Agence Lyon', ville: 'Lyon', adresse: '14 rue de la République, 69001', responsable: 'É. Pratt', users: 6, affaires: 5 },
  { id: 2, nom: 'Agence Villeurbanne', ville: 'Villeurbanne', adresse: '22 rue Pasteur, 69100', responsable: 'T. Garnier', users: 2, affaires: 1 },
  { id: 3, nom: 'Agence Grenoble', ville: 'Grenoble', adresse: '15 bd Gambetta, 38000', responsable: 'T. Garnier', users: 1, affaires: 0 },
];

function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-[26px] left-1/2 -translate-x-1/2 z-50 bg-ink text-white px-[18px] py-[11px] rounded-md font-medium text-[13px] leading-none font-sans shadow-lg flex items-center gap-[9px]">
      <Icon name="check" size={15} />{msg}
    </div>
  );
}

function RateInput({ value, onChange }) {
  const [f, setF] = useState(false);
  return (
    <span className="relative flex items-center max-w-[120px]">
      <input value={value} inputMode="numeric" onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ''))} onFocus={() => setF(true)} onBlur={() => setF(false)}
        className={cn(
          'h-9 w-full pl-3 pr-[30px] rounded-md bg-surface-card font-medium text-sm leading-none font-sans text-ink outline-none text-right tabular-nums border',
          f ? 'border-brand shadow-[0_0_0_3px_var(--brand-soft-bg)]' : 'border-border-input',
        )} />
      <span className="absolute right-3 font-medium text-[13px] leading-none font-sans text-ink3">%</span>
    </span>
  );
}

const th = (label, align) => (
  <span className={cn('font-medium text-xs leading-none font-sans text-ink3 uppercase tracking-[0.03em]', align === 'right' && 'text-right')}>{label}</span>
);

function TauxSection({ fire, year }) {
  const readOnly = year !== CURRENT_YEAR;
  const [rows, setRows] = useState(RATES_BY_YEAR[CURRENT_YEAR].map((r) => ({ ...r })));
  const [orig] = useState(RATES_BY_YEAR[CURRENT_YEAR].map((r) => ({ ...r })));

  const changed = rows.some((r, i) => r.fg !== orig[i].fg || r.mission !== orig[i].mission);
  const changedTypes = rows.filter((r, i) => r.fg !== orig[i].fg || r.mission !== orig[i].mission).map((r) => r.type);

  const setRate = (i, k, v) => {
    const nr = rows.map((r) => ({ ...r }));
    nr[i][k] = parseInt(v) || 0;
    setRows(nr);
  };

  const displayRows = readOnly ? (RATES_BY_YEAR[year] || []) : rows;
  const PCOLS = 'minmax(220px,1.6fr) 150px 150px 120px';

  return (
    <>
      {changed && !readOnly && (
        <div className="flex items-center gap-3 px-[18px] py-[14px] mb-4 bg-[#fff7ed] border border-[#fed7aa] rounded-md">
          <Icon name="alert-triangle" size={18} color="#c2410c" />
          <span className="font-normal text-[13px] leading-[1.4] font-sans text-[#c2410c] flex-1">
            La modification des taux pour {changedTypes.map((t) => `« ${t} »`).join(', ')} recalculera la marge de toutes les affaires actives concernées.
          </span>
          <button onClick={() => setRows(orig.map((r) => ({ ...r })))} className="h-8 px-3 rounded-sm border border-border-input bg-surface-card font-medium text-xs leading-none font-sans text-ink2 cursor-pointer">Annuler</button>
          <button onClick={() => fire('Taux enregistrés avec succès.')} className="h-8 px-3 rounded-sm border border-brand bg-brand text-white font-semibold text-xs leading-none font-sans cursor-pointer">Confirmer</button>
        </div>
      )}

      <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
        <div className="items-center gap-[14px] px-[18px] py-[11px] bg-surface-sunken border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: PCOLS }}>
          {th('Type de mission')}{th('Frais généraux', 'right')}{th('Taux mission', 'right')}{th('Affaires', 'right')}
        </div>
        {displayRows.map((r, i) => (
          <div key={r.type} className={cn('items-center gap-[14px] px-[18px] py-3', i && 'border-t border-border-subtle')} style={{ display: 'grid', gridTemplateColumns: PCOLS }}>
            <span className="font-semibold text-sm leading-none font-sans text-ink">{r.type}</span>
            {readOnly
              ? <span className="num font-medium text-sm leading-none font-sans text-ink text-right">{r.fg} %</span>
              : <RateInput value={r.fg} onChange={(v) => setRate(i, 'fg', v)} />}
            {readOnly
              ? <span className="num font-medium text-sm leading-none font-sans text-ink text-right">{r.mission} %</span>
              : <RateInput value={r.mission} onChange={(v) => setRate(i, 'mission', v)} />}
            <span className="num font-normal text-[13px] leading-none font-sans text-ink2 text-right">{r.used} affaire{r.used > 1 ? 's' : ''}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function AgenceModal({ agence, onClose, onSave }) {
  const isEdit = !!agence;
  const [d, setD] = useState(agence || { nom: '', ville: '', adresse: '', responsable: '' });
  const [errors, setErrors] = useState({});
  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: null } : e)); };
  const validate = () => { const e = {}; if (!d.nom) e.nom = true; if (!d.ville) e.ville = true; setErrors(e); return Object.keys(e).length === 0; };

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-center justify-center p-10 z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[480px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden">
        <div className="flex items-center px-[22px] py-4 border-b border-border-subtle">
          <h3 className="font-semibold text-base leading-[1.2] font-sans text-ink flex-1">{isEdit ? d.nom : 'Nouvelle agence'}</h3>
          <span onClick={onClose} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="px-[22px] py-[18px] flex flex-col gap-4">
          <label>
            <span className="font-medium text-xs leading-none font-sans text-ink2 mb-[7px] block">Nom de l'agence <span className="text-danger">*</span></span>
            <input value={d.nom} onChange={(e) => set('nom', e.target.value)} placeholder="Ex. : Agence Lyon"
              className={cn('h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border', errors.nom ? 'border-danger' : 'border-border-input')} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className="font-medium text-xs leading-none font-sans text-ink2 mb-[7px] block">Ville <span className="text-danger">*</span></span>
              <input value={d.ville} onChange={(e) => set('ville', e.target.value)}
                className={cn('h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border', errors.ville ? 'border-danger' : 'border-border-input')} />
            </label>
            <label>
              <span className="font-medium text-xs leading-none font-sans text-ink2 mb-[7px] block">Responsable</span>
              <input value={d.responsable} onChange={(e) => set('responsable', e.target.value)}
                className="h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-border-input" />
            </label>
          </div>
          <label>
            <span className="font-medium text-xs leading-none font-sans text-ink2 mb-[7px] block">Adresse</span>
            <input value={d.adresse} onChange={(e) => set('adresse', e.target.value)} placeholder="Rue, code postal, ville"
              className="h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-border-input" />
          </label>
        </div>
        <div className="flex justify-end gap-2 px-[22px] py-[14px] border-t border-border-subtle bg-surface-sunken">
          <button onClick={onClose} className="h-9 px-[14px] rounded-sm border border-border-input bg-surface-card font-medium text-[13px] leading-none font-sans text-ink2 cursor-pointer">Annuler</button>
          <button onClick={() => { if (validate()) onSave(d); }} className="h-9 px-[14px] rounded-sm border border-brand bg-brand font-semibold text-[13px] leading-none font-sans text-white cursor-pointer"><Icon name="check" size={15} style={{ marginRight: 4 }} />Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function AgencesSection({ fire, modal, setModal }) {
  const [agences, setAgences] = useState(INIT_AGENCES);
  const [deleting, setDeleting] = useState(null);
  const nextId = useRef(agences.reduce((m, a) => Math.max(m, a.id), 0) + 1);

  const editAgence = modal && modal !== 'add' ? agences.find((a) => a.id === modal) : null;

  const handleSave = (d) => {
    if (modal === 'add') {
      setAgences([...agences, { ...d, id: nextId.current++, users: 0, affaires: 0 }]);
      fire('Agence créée.');
    } else {
      setAgences(agences.map((a) => a.id === modal ? { ...a, ...d } : a));
      fire('Agence modifiée.');
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    setAgences(agences.filter((a) => a.id !== id));
    setDeleting(null);
    fire('Agence supprimée.');
  };

  const ACOLS = 'minmax(180px,1.5fr) 100px 1fr 130px 90px 90px 64px';
  const hasData = (a) => a.users > 0 || a.affaires > 0;

  return (
    <>
      <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
        <div className="items-center gap-[14px] px-[18px] py-[11px] bg-surface-sunken border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: ACOLS }}>
          {th('Nom')}{th('Ville')}{th('Adresse')}{th('Responsable')}{th('Users', 'right')}{th('Affaires', 'right')}<span />
        </div>
        {agences.map((a, i) => (
          <div key={a.id} className={cn('items-center gap-[14px] px-[18px] py-3', i && 'border-t border-border-subtle')} style={{ display: 'grid', gridTemplateColumns: ACOLS }}>
            <span className="font-semibold text-sm leading-none font-sans text-ink">{a.nom}</span>
            <span className="font-normal text-[13px] leading-none font-sans text-ink2">{a.ville}</span>
            <span className="font-normal text-[13px] leading-none font-sans text-ink3 overflow-hidden text-ellipsis whitespace-nowrap">{a.adresse || '—'}</span>
            <span className="font-normal text-[13px] leading-none font-sans text-ink2">{a.responsable || '—'}</span>
            <span className="num font-medium text-[13px] leading-none font-sans text-ink text-right">{a.users}</span>
            <span className="num font-medium text-[13px] leading-none font-sans text-ink text-right">{a.affaires}</span>
            <span className="flex justify-end gap-[10px] text-ink3">
              <span className="cursor-pointer" onClick={() => setModal(a.id)}><Icon name="pencil" size={14} /></span>
              {deleting === a.id ? (
                <span className="flex gap-[6px]">
                  <span onClick={() => handleDelete(a.id)} className="cursor-pointer text-danger font-semibold text-xs leading-none font-sans">Oui</span>
                  <span onClick={() => setDeleting(null)} className="cursor-pointer font-medium text-xs leading-none font-sans">Non</span>
                </span>
              ) : (
                <span
                  title={hasData(a) ? 'Impossible : des utilisateurs ou affaires sont rattachés' : 'Supprimer'}
                  onClick={hasData(a) ? undefined : () => setDeleting(a.id)}
                  className={cn(hasData(a) ? 'cursor-not-allowed opacity-35' : 'cursor-pointer')}>
                  <Icon name="trash-2" size={14} />
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      {modal && <AgenceModal agence={editAgence} onClose={() => setModal(null)} onSave={handleSave} />}
    </>
  );
}

export default function Parametrage() {
  const [tab, setTab] = useState('taux');
  const [year, setYear] = useState(CURRENT_YEAR);
  const [toast, setToast] = useState(null);
  const tRef = useRef();
  const fire = (m) => { setToast(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(null), 2200); };
  const readOnly = year !== CURRENT_YEAR;
  const [agenceModal, setAgenceModal] = useState(null);

  return (
    <AppLayout crumbs={['Paramétrage', tab === 'taux' ? 'Taux' : 'Agences']}>
      <div className="p-6 px-[30px]">
        <h1 className="font-semibold text-[28px] leading-[1.1] font-sans text-ink tracking-[-0.015em] mb-3">Paramétrage</h1>
        <div className="flex items-center border-b border-border-default mb-5">
          <div className="flex gap-1">
            {[{ id: 'taux', label: 'Taux', icon: 'trending-up' }, { id: 'agences', label: 'Agences', icon: 'building' }].map((t) => {
              const on = tab === t.id;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={cn(
                    'inline-flex items-center gap-[7px] px-[14px] pt-[9px] pb-[11px] border-none bg-transparent cursor-pointer text-sm leading-none font-sans transition-[color,box-shadow] duration-[120ms]',
                    on ? 'font-semibold text-positive shadow-[inset_0_-2px_0_var(--brand)]' : 'font-medium text-ink2',
                  )}>
                  <Icon name={t.icon} size={16} color={on ? 'var(--brand)' : 'var(--text-muted)'} />{t.label}
                </button>
              );
            })}
          </div>
          <div className="flex-1" />
          {tab === 'taux' && (
            <div className="flex items-center gap-[10px] pb-[6px]">
              <select value={year} onChange={(e) => setYear(parseInt(e.target.value))}
                className="h-8 pl-[10px] pr-[26px] rounded-sm border border-border-input bg-surface-card font-medium text-[13px] leading-none font-sans text-ink appearance-none cursor-pointer outline-none">
                {Object.keys(RATES_BY_YEAR).sort().reverse().map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              {readOnly && (
                <span className="inline-flex items-center gap-[6px] px-[9px] py-[3px] rounded-sm bg-surface-sunken border border-border-default font-medium text-[11px] leading-none font-sans text-ink3">
                  <Icon name="eye" size={12} />Lecture seule
                </span>
              )}
            </div>
          )}
          {tab === 'agences' && (
            <button onClick={() => setAgenceModal('add')} className="inline-flex items-center gap-[6px] h-8 px-[13px] mb-[6px] rounded-sm border border-border-input bg-surface-card font-medium text-[13px] leading-none font-sans text-ink2 cursor-pointer"><Icon name="plus" size={15} />Ajouter</button>
          )}
        </div>

        {tab === 'taux' ? <TauxSection fire={fire} year={year} /> : <AgencesSection fire={fire} modal={agenceModal} setModal={setAgenceModal} />}
      </div>
      <Toast msg={toast} />
    </AppLayout>
  );
}
