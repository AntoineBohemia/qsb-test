import { useState, useRef, Fragment } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import { cn } from '../lib/utils';
import { QAFFAIRE, QPHASES, QUSERS, QSECTIONS, USERS_DATA, eur0, eur2 } from '../data/constants';
import { useRole } from '../data/roleContext';

const FG_RATE = 0.22;

const INIT_FACT = [
  { id: 1, num: 'F-2026-014', libelle: 'Situation 1 — études CVC', client: 'Groupe Mercier', date: '2026-03-12', echeance: '2026-04-12', ht: 32000, tva: 20, avoir: false, pd: false, htPd: 0 },
  { id: 2, num: 'F-2026-021', libelle: 'Situation 2 — conception', client: 'Groupe Mercier', date: '2026-05-02', echeance: '2026-06-02', ht: 21400, tva: 20, avoir: false, pd: true, htPd: 5400 },
  { id: 3, num: 'F-2026-026', libelle: 'Situation 3 — exécution', client: 'Groupe Mercier', date: '2026-05-28', echeance: '', ht: 30800, tva: 20, avoir: false, pd: false, htPd: 0 },
];
const INIT_ST = [{ id: 1, num: 'ST-0098', four: 'Bureau Études Thermiques', ht: 9800, tva: 20 }];
const INIT_DEP = [{ id: 1, lib: 'Déplacements chantier', ht: 640, tva: 20 }];
const INIT_PHASES = [
  { id: 1, nom: 'P1 · Études', statut: 'Terminée', team: ['M. Lefèvre', 'C. Dubois'], hasTemps: true },
  { id: 2, nom: 'P2 · Conception', statut: 'En cours', team: ['C. Dubois', 'A. Bernard', 'S. Morel'], hasTemps: true },
  { id: 3, nom: 'P3 · Exécution', statut: 'En cours', team: ['A. Bernard', 'C. Dubois'], hasTemps: true },
  { id: 4, nom: 'P4 · Suivi', statut: 'À venir', team: ['M. Lefèvre', 'S. Morel'], hasTemps: false },
];
const STATUTS_PHASE = ['À venir', 'En cours', 'Terminée'];

function compute(hours, fact, st, dep, devis, users) {
  const coutHeures = hours.reduce((s, row, u) => s + row.reduce((a, b) => a + (+b || 0), 0) * users[u].taux, 0);
  const ca = fact.reduce((s, f) => s + (f.avoir ? -1 : 1) * (+f.ht || 0), 0);
  const cST = st.reduce((s, x) => s + (+x.ht || 0), 0);
  const cDep = dep.reduce((s, x) => s + (+x.ht || 0), 0);
  const direct = coutHeures + cST + cDep;
  const fg = direct * FG_RATE;
  const coutTotal = direct + fg;
  return { coutHeures, ca, cST, cDep, direct, fg, coutTotal, marge: ca - coutTotal, reste: devis != null ? devis - ca : null };
}

const inputCls = 'h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-border-input';
const labelCls = 'font-medium text-[13px] leading-none font-sans text-ink2 mb-[7px] block';
const selectCls = 'h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-border-input appearance-none cursor-pointer';
const smallInputCls = 'h-9 w-full box-border px-[10px] rounded-sm font-normal text-[13px] leading-none font-sans text-ink outline-none bg-surface-card border border-border-input';
const smallLabelCls = 'font-medium text-[11px] leading-none font-sans text-ink3 uppercase tracking-[0.03em] mb-[5px]';
const chevronSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")";

function AffaireEditDialog({ affaire, onClose, onSave }) {
  const [d, setD] = useState({ ...affaire });
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-start justify-center pt-16 z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[600px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden flex flex-col">
        <div className="flex items-center gap-3 px-6 py-[18px] border-b border-border-subtle">
          <h2 className="font-semibold text-lg leading-[1.2] font-sans text-ink flex-1">Modifier l'affaire</h2>
          <span onClick={onClose} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="p-6 flex flex-col gap-[18px] max-h-[calc(100vh-240px)] overflow-y-auto">
          <label><span className={labelCls}>Nom de l'affaire</span><input value={d.nom} onChange={(e) => set('nom', e.target.value)} className={inputCls} /></label>
          <label><span className={labelCls}>Client</span><input value={d.client} onChange={(e) => set('client', e.target.value)} className={inputCls} /></label>
          <div className="grid grid-cols-2 gap-[18px]">
            <label><span className={labelCls}>Statut</span><select value={d.statut} onChange={(e) => set('statut', e.target.value)} className={selectCls}>{['En cours', 'En attente', 'Terminée', 'Clôturée', 'Soldée'].map((s) => <option key={s}>{s}</option>)}</select></label>
            <label><span className={labelCls}>Agence</span><select value={d.agence} onChange={(e) => set('agence', e.target.value)} className={selectCls}>{['Agence Lyon', 'Agence Villeurbanne', 'Agence Grenoble'].map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <div className="grid grid-cols-2 gap-[18px]">
            <label><span className={labelCls}>Chargé d'affaires</span><input value={d.charge || ''} onChange={(e) => set('charge', e.target.value)} className={inputCls} /></label>
            <label><span className={labelCls}>Avancement (%)</span><input value={d.avancement ?? ''} onChange={(e) => set('avancement', e.target.value.replace(/[^0-9]/g, '').slice(0, 3))} className={inputCls} /></label>
          </div>
          <div className="h-px bg-border-subtle" />
          <div className="font-semibold text-[11px] leading-none font-sans tracking-[0.05em] uppercase text-eyebrow">Informations générales</div>
          <div className="grid grid-cols-2 gap-[18px]">
            <label><span className={labelCls}>Date d'ouverture</span><input type="date" value={d.dateOuv || ''} onChange={(e) => set('dateOuv', e.target.value)} className={inputCls} /></label>
            <label><span className={labelCls}>Fin d'études / Solde</span><input type="date" value={d.finEtudes || ''} onChange={(e) => set('finEtudes', e.target.value)} className={inputCls} /></label>
            <label><span className={labelCls}>Type de bâtiment</span><input value={d.typeBat || ''} onChange={(e) => set('typeBat', e.target.value)} className={inputCls} /></label>
            <label><span className={labelCls}>Architecte</span><input value={d.architecte || ''} onChange={(e) => set('architecte', e.target.value)} className={inputCls} /></label>
          </div>
          <label><span className={labelCls}>Description</span><textarea value={d.description || ''} onChange={(e) => set('description', e.target.value)} rows={3} className="w-full box-border px-3 py-[10px] rounded-md font-normal text-sm leading-[1.5] font-sans text-ink outline-none bg-surface-card border border-border-input resize-y" /></label>
          <div className="flex items-center gap-[10px] px-[13px] py-[10px] rounded-md bg-zinc-100">
            <Icon name="shield" size={14} className="text-ink3" />
            <span className="font-normal text-[12.5px] leading-[1.4] font-sans text-ink3">Type de mission : <strong>{d.type}</strong> — verrouillé car des saisies existent.</span>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-border-subtle bg-surface-sunken">
          <button onClick={onClose} className="h-[38px] px-4 rounded-md cursor-pointer bg-surface-card text-ink2 border border-border-input font-medium text-sm leading-none font-sans">Annuler</button>
          <button onClick={() => onSave(d)} className="inline-flex items-center gap-2 h-[38px] px-[18px] rounded-md cursor-pointer bg-brand text-on-brand border border-brand font-semibold text-sm leading-none font-sans"><Icon name="check" size={16} />Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-[26px] left-1/2 -translate-x-1/2 z-50 bg-ink text-white px-[18px] py-[11px] rounded-md font-medium text-[13px] leading-none font-sans shadow-lg flex items-center gap-[9px]">
      <Icon name="info" size={15} />{msg}
    </div>
  );
}

function ExpKpis({ values }) {
  return (
    <div className="grid grid-cols-4 bg-surface-card border border-border-default rounded-lg overflow-hidden shadow-sm">
      {values.map((k, i) => (
        <div key={k.l} className={cn('px-[18px] py-[15px] flex flex-col gap-[9px]', i && 'border-l border-border-subtle')}>
          <span className="font-semibold text-[10.5px] leading-none font-sans tracking-[0.07em] uppercase text-ink3">{k.l}</span>
          <span className={cn('font-bold text-[26px] leading-none font-sans tracking-[-0.01em] tabular-nums', k.neg ? 'text-danger' : k.pos ? 'text-positive' : 'text-ink')}>{k.neg && '▼ '}{k.v}</span>
          <span className="font-normal text-[11.5px] leading-[1.3] font-sans text-ink3">{k.s}</span>
        </div>
      ))}
    </div>
  );
}

function ExpTabs({ value, onChange, over }) {
  return (
    <div className="flex gap-1 border-b border-border-default">
      {QSECTIONS.map((s) => {
        const on = s.id === value;
        return (
          <button key={s.id} onClick={() => onChange(s.id)}
            className={cn(
              'inline-flex items-center gap-2 px-[13px] pt-[11px] pb-[13px] border-none bg-transparent cursor-pointer text-sm leading-none font-sans transition-[color,box-shadow] duration-[120ms]',
              on ? 'font-semibold text-positive shadow-[inset_0_-2px_0_var(--brand)]' : 'font-medium text-ink2',
            )}>
            <span className={cn('inline-flex', on ? 'text-brand' : 'text-ink3')}><Icon name={s.icon} size={16} /></span>
            {s.label}
            {s.id === 'temps' && over && <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-[5px] rounded-full bg-[#ffedd5] text-[#c2410c] font-semibold text-[11px] leading-none font-sans">1</span>}
          </button>
        );
      })}
    </div>
  );
}

function SecTitle({ icon, children, extra }) {
  return (
    <div className="mb-4 flex items-center gap-[11px]">
      <span className="inline-flex text-ink2"><Icon name={icon} size={18} /></span>
      <h2 className="font-semibold text-lg leading-[1.2] font-sans text-ink">{children}</h2>
      {extra && <div className="ml-auto">{extra}</div>}
    </div>
  );
}

const TCOLS = 'minmax(150px,1.4fr) repeat(4, minmax(56px,1fr)) 64px 96px 156px';

function TempsBudgetBar({ hours, users }) {
  const grand = QPHASES.map((_, p) => users.reduce((s, _, ui) => s + (+hours[ui][p] || 0), 0)).reduce((a, b) => a + b, 0);
  const [budget, setBudget] = useState(520);
  const restantes = budget - grand;
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-[6px]">
        <span className="font-medium text-xs leading-none font-sans text-ink3">Budget</span>
        <input value={budget} inputMode="numeric" onChange={(e) => setBudget(parseInt(e.target.value.replace(/[^0-9]/g, '') || '0', 10))}
          className="w-[52px] border border-border-input rounded-sm px-[7px] py-[3px] font-semibold text-[13px] leading-none font-sans text-ink text-right outline-none tabular-nums bg-surface-card" />
        <span className="font-medium text-xs leading-none font-sans text-ink3">h</span>
      </div>
      <span className="w-px h-4 bg-border-default" />
      <div className="flex items-center gap-[6px]">
        <span className="font-medium text-xs leading-none font-sans text-ink3">Saisies</span>
        <span className="num font-semibold text-[13px] leading-none font-sans text-ink">{grand} h</span>
      </div>
      <span className="w-px h-4 bg-border-default" />
      <div className="flex items-center gap-[6px]">
        <span className="font-medium text-xs leading-none font-sans text-ink3">Restantes</span>
        <span className={cn('num font-semibold text-[13px] leading-none font-sans', restantes < 0 ? 'text-danger' : 'text-positive')}>{restantes} h</span>
      </div>
    </div>
  );
}

function AddCollabModal({ onAdd, onClose, existing }) {
  const available = USERS_DATA.filter((u) => u.actif && !existing.some((e) => e.nom === `${u.prenom[0]}. ${u.nom}`));
  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-start justify-center pt-20 z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[420px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden">
        <div className="flex items-center px-[22px] py-4 border-b border-border-subtle">
          <h3 className="font-semibold text-base leading-[1.2] font-sans text-ink flex-1">Affecter un collaborateur</h3>
          <span onClick={onClose} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="px-[22px] py-[14px] flex flex-col gap-[6px] max-h-[300px] overflow-y-auto">
          {available.length === 0 && <span className="font-normal text-[13px] leading-[1.4] font-sans text-ink3 py-3">Tous les collaborateurs actifs sont déjà affectés.</span>}
          {available.map((u) => (
            <button key={u.email} onClick={() => onAdd(u)}
              className="flex items-center gap-[10px] w-full px-3 py-[10px] rounded-sm border border-border-subtle bg-surface-card cursor-pointer font-medium text-[13.5px] leading-none font-sans text-ink transition-colors duration-100 hover:bg-surface-sunken">
              <Avatar name={`${u.prenom} ${u.nom}`} size="sm" />
              <span className="flex-1 text-left">{u.prenom} {u.nom}</span>
              <span className="num font-normal text-xs leading-none font-sans text-ink3">{u.taux} €/h</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function TempsGrid({ hours, setHours, overrides, setOverrides, profile, users, onAddUser, onRemoveUser }) {
  const [addModal, setAddModal] = useState(false);
  const phaseTot = QPHASES.map((_, p) => users.reduce((s, _, ui) => s + (+hours[ui][p] || 0), 0));
  const grand = phaseTot.reduce((a, b) => a + b, 0);
  const setCell = (ui, p, raw) => {
    const n = String(raw).replace(/[^0-9]/g, '');
    const nh = hours.map((r) => r.slice());
    nh[ui][p] = n === '' ? 0 : Math.min(99, parseInt(n, 10));
    setHours(nh);
  };
  const isUser = profile === 'user';
  const visible = isUser ? users.map((_, i) => i).filter((i) => users[i].me) : users.map((_, i) => i);

  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex items-center gap-[10px] flex-wrap">
        <span className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full bg-zinc-100 text-ink2 font-medium text-xs leading-none font-sans">
          <Icon name="shield" size={12} />{isUser ? 'Vue Utilisateur — votre ligne uniquement' : profile === 'superadmin' ? 'Vue Super administrateur' : 'Vue Administrateur — toutes les lignes'}
        </span>
        {profile !== 'user' && (
          <button onClick={() => setAddModal(true)} className="inline-flex items-center gap-[6px] h-[30px] px-[11px] rounded-sm border border-dashed border-border-input bg-transparent font-medium text-xs leading-none font-sans text-ink3 cursor-pointer"><Icon name="plus" size={13} />Affecter un collaborateur</button>
        )}
      </div>
      <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
        <div className="items-end gap-2 px-[18px] pt-[14px] pb-[10px] border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: TCOLS }}>
          <span className="font-medium text-xs leading-none font-sans text-ink3">Collaborateur</span>
          {QPHASES.map((p) => <span key={p} className="font-medium text-xs leading-none font-sans text-ink3 text-right">{p}</span>)}
          <span className="font-semibold text-xs leading-none font-sans text-ink2 text-right">Total h</span>
          <span className="font-semibold text-xs leading-none font-sans text-ink2 text-right">Coût</span>
          <span className="font-medium text-xs leading-none font-sans text-ink3">Plafond 39 h</span>
        </div>
        {visible.map((ui) => {
          const u = users[ui];
          const total = hours[ui].reduce((a, b) => a + (+b || 0), 0);
          const weekH = u.week - u.h.reduce((a, b) => a + b, 0) + total;
          const blocked = weekH >= 39 && !overrides[ui];
          const pct = Math.min(100, (weekH / 39) * 100);
          const hasHours = total > 0;
          return (
            <div key={ui} className="items-center gap-2 px-[18px] py-[9px] border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: TCOLS }}>
              <span className="flex items-center gap-2 min-w-0">
                <Avatar name={u.nom} tone={u.me ? 'dark' : 'light'} size="sm" />
                <span className={cn('text-[13.5px] leading-none font-sans text-ink overflow-hidden text-ellipsis whitespace-nowrap', u.me ? 'font-semibold' : 'font-medium')}>{u.nom}</span>
                {!hasHours && profile !== 'user' && (
                  <span onClick={() => onRemoveUser(ui)} title="Retirer ce collaborateur" className="inline-flex text-ink3 cursor-pointer ml-[2px] opacity-60"><Icon name="plus" size={13} style={{ transform: 'rotate(45deg)' }} /></span>
                )}
              </span>
              {QPHASES.map((_, p) => (
                <input key={p} value={hours[ui][p]} inputMode="numeric" disabled={blocked}
                  onChange={(e) => setCell(ui, p, e.target.value)}
                  className={cn('h-[30px] text-right px-[9px] border rounded-sm font-medium text-[13px] leading-none font-sans text-ink outline-none tabular-nums shadow-xs w-full box-border', blocked ? 'border-border-input bg-danger-bg' : 'border-border-input bg-surface-card')} />
              ))}
              <span className="num font-semibold text-[13.5px] leading-none font-sans text-ink text-right">{total}</span>
              <span className="num font-medium text-[13px] leading-none font-sans text-ink2 text-right">{eur0(total * u.taux)}</span>
              <div className="flex flex-col gap-1">
                <div className="h-[6px] rounded-full bg-zinc-100 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: pct + '%', background: weekH >= 39 ? '#f59e0b' : 'var(--brand)' }} />
                </div>
                <span className="num text-[11px] leading-none font-sans text-ink3">{weekH} h / 39 h</span>
                {blocked && profile !== 'user' && (
                  <button onClick={() => setOverrides({ ...overrides, [ui]: true })} className="h-[22px] px-2 rounded-sm border border-border-input bg-surface-card font-medium text-[10.5px] leading-none font-sans text-ink2 cursor-pointer">Déroger</button>
                )}
              </div>
            </div>
          );
        })}
        <div className="items-center gap-2 px-[18px] py-[11px] bg-surface-sunken border-t border-border-default" style={{ display: 'grid', gridTemplateColumns: TCOLS }}>
          <span className="font-semibold text-[13px] leading-none font-sans text-ink">Total</span>
          {phaseTot.map((v, p) => <span key={p} className="num font-semibold text-[13px] leading-none font-sans text-ink text-right">{v}</span>)}
          <span className="num font-bold text-[13.5px] leading-none font-sans text-ink text-right">{grand}</span>
          <span className="num font-semibold text-[13px] leading-none font-sans text-ink text-right">{eur0(users.reduce((s, u, ui) => s + hours[ui].reduce((a, b) => a + (+b || 0), 0) * u.taux, 0))}</span>
          <span />
        </div>
      </div>
      {addModal && <AddCollabModal existing={users} onClose={() => setAddModal(false)} onAdd={(u) => { onAddUser(u); setAddModal(false); }} />}
    </div>
  );
}

function LivePhases({ toast }) {
  const [phases, setPhases] = useState(INIT_PHASES.map((p) => ({ ...p })));
  const [affect, setAffect] = useState(null);
  const nextId = useRef(5);
  const allUsers = QUSERS.map((u) => u.nom);
  const setP = (id, k, v) => setPhases((ps) => ps.map((p) => (p.id === id ? { ...p, [k]: v } : p)));
  const add = () => { const id = nextId.current++; setPhases((ps) => [...ps, { id, nom: 'Nouvelle phase', statut: 'À venir', team: [], hasTemps: false }]); setAffect(id); };
  const del = (id) => { setPhases((ps) => ps.filter((p) => p.id !== id)); toast('Phase supprimée.'); };
  const toggleMember = (id, name) => setPhases((ps) => ps.map((p) => (p.id === id ? { ...p, team: p.team.includes(name) ? p.team.filter((n) => n !== name) : [...p.team, name] } : p)));
  const PCOLS = '22px minmax(160px,1.5fr) 132px minmax(180px,1.4fr) 92px';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-[10px] flex-wrap">
        <span className="font-normal text-[12.5px] leading-[1.4] font-sans text-ink3 flex-1">Renommez, changez le statut et affectez des collaborateurs. Une phase avec des temps saisis ne peut pas être supprimée.</span>
        <button onClick={add} className="inline-flex items-center gap-[7px] h-[34px] px-[13px] rounded-md cursor-pointer bg-surface-card text-ink border border-border-input font-medium text-[13px] leading-none font-sans"><Icon name="plus" size={15} />Ajouter une phase</button>
      </div>
      <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
        <div className="items-center gap-[14px] px-[18px] py-[11px] bg-surface-sunken border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: PCOLS }}>
          <span /><span className="font-medium text-xs leading-none font-sans text-ink3 uppercase tracking-[0.03em]">Phase</span>
          <span className="font-medium text-xs leading-none font-sans text-ink3 uppercase tracking-[0.03em]">Statut</span>
          <span className="font-medium text-xs leading-none font-sans text-ink3 uppercase tracking-[0.03em]">Équipe</span>
          <span />
        </div>
        {phases.map((p, i) => (
          <Fragment key={p.id}>
            <div className={cn('items-center gap-[14px] px-[18px] py-[10px]', i && 'border-t border-border-subtle')} style={{ display: 'grid', gridTemplateColumns: PCOLS }}>
              <span className="text-ink3 inline-flex"><Icon name="more-horizontal" size={16} /></span>
              <input value={p.nom} onChange={(e) => setP(p.id, 'nom', e.target.value)}
                className="border border-transparent bg-transparent font-semibold text-sm leading-[1.2] font-sans text-ink px-[9px] py-[7px] rounded-sm outline-none w-full min-w-0 focus:border-brand focus:bg-surface-card" />
              <select value={p.statut} onChange={(e) => setP(p.id, 'statut', e.target.value)}
                className="appearance-none h-8 pl-[10px] pr-[26px] rounded-sm border border-border-input bg-surface-card text-ink2 font-medium text-[12.5px] leading-none font-sans cursor-pointer outline-none bg-no-repeat"
                style={{ backgroundImage: chevronSvg, backgroundPosition: 'right 9px center' }}>
                {STATUTS_PHASE.map((s) => <option key={s}>{s}</option>)}
              </select>
              <span className="flex items-center gap-2 min-w-0">
                <span className="flex">{p.team.slice(0, 4).map((n, ti) => <span key={n} style={{ marginLeft: ti ? -8 : 0, border: '2px solid var(--surface-card)', borderRadius: '50%' }}><Avatar name={n} size="sm" /></span>)}</span>
                <button onClick={() => setAffect(affect === p.id ? null : p.id)}
                  className={cn('inline-flex items-center gap-[5px] h-7 px-[9px] rounded-sm cursor-pointer border border-dashed border-border-input font-medium text-xs leading-none font-sans whitespace-nowrap', affect === p.id ? 'bg-brand-soft text-positive' : 'bg-transparent text-ink3')}>
                  <Icon name="plus" size={13} />Affecter
                </button>
              </span>
              <span className="flex justify-end">
                <span title={p.hasTemps ? 'Des temps sont saisis — suppression impossible.' : 'Supprimer'}
                  onClick={p.hasTemps ? undefined : () => del(p.id)}
                  className={cn('font-medium text-[12.5px] leading-none font-sans', p.hasTemps ? 'text-ink3 cursor-not-allowed opacity-55' : 'text-danger cursor-pointer')}>Supprimer</span>
              </span>
            </div>
            {affect === p.id && (
              <div className="px-[18px] pb-[14px] pt-[10px] pl-[54px] border-t border-border-subtle bg-surface-sunken">
                <div className="font-medium text-[11.5px] leading-none font-sans text-ink3 uppercase tracking-[0.04em] mb-[9px]">Affecter des collaborateurs</div>
                <div className="flex flex-wrap gap-2">
                  {allUsers.map((n) => {
                    const on = p.team.includes(n);
                    return (
                      <button key={n} onClick={() => toggleMember(p.id, n)}
                        className={cn('inline-flex items-center gap-[7px] h-8 px-[11px] rounded-full cursor-pointer font-medium text-[12.5px] leading-none font-sans border', on ? 'bg-brand-soft text-positive border-brand' : 'bg-surface-card text-ink2 border-border-input')}>
                        <Icon name={on ? 'check' : 'plus'} size={13} />{n}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function ModalForm({ title, fields, initial, onSave, onCancel }) {
  const [d, setD] = useState(initial || {});
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  return (
    <div onClick={onCancel} className="fixed inset-0 bg-black/[0.42] flex items-start justify-center pt-20 z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[520px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden">
        <div className="flex items-center px-[22px] py-4 border-b border-border-subtle">
          <h3 className="font-semibold text-base leading-[1.2] font-sans text-ink flex-1">{title}</h3>
          <span onClick={onCancel} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="px-[22px] py-[18px] grid grid-cols-2 gap-[14px]">
          {fields.map((f) => (
            <label key={f.k} className={cn('flex flex-col', f.wide && 'col-span-2')}>
              <span className={smallLabelCls}>{f.label}</span>
              <input value={d[f.k] || ''} onChange={(e) => set(f.k, e.target.value)} type={f.type || 'text'} placeholder={f.ph || ''} className={smallInputCls} />
            </label>
          ))}
        </div>
        <div className="flex justify-end gap-2 px-[22px] py-[14px] border-t border-border-subtle bg-surface-sunken">
          <button onClick={onCancel} className="h-9 px-[14px] rounded-sm border border-border-input bg-surface-card font-medium text-[13px] leading-none font-sans text-ink2 cursor-pointer">Annuler</button>
          <button onClick={() => onSave(d)} className="h-9 px-[14px] rounded-sm border border-brand bg-brand font-semibold text-[13px] leading-none font-sans text-white cursor-pointer">Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function LiveFactTable({ title, icon, cols, items, setItems, fields, renderRow, computeTotal, toast, modalTitle }) {
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const nextId = useRef(items.reduce((m, x) => Math.max(m, x.id), 0) + 1);

  const handleSave = (d) => {
    const parsed = { ...d, ht: parseFloat(String(d.ht).replace(',', '.').replace(/[^0-9.]/g, '')) || 0, tva: parseInt(d.tva) || 20 };
    if (modal === 'add') { setItems([...items, { ...parsed, id: nextId.current++ }]); toast('Ligne ajoutée — synthèse recalculée.'); }
    else { setItems(items.map((x) => x.id === modal ? { ...x, ...parsed } : x)); toast('Ligne modifiée — synthèse recalculée.'); }
    setModal(null);
  };
  const handleDelete = (id) => { setItems(items.filter((x) => x.id !== id)); setDeleting(null); toast('Ligne supprimée — synthèse recalculée.'); };

  const total = computeTotal ? computeTotal(items) : null;
  const editItem = modal && modal !== 'add' ? items.find((x) => x.id === modal) : null;

  return (
    <>
      <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-[14px] border-b border-border-subtle">
          <div className="flex items-center gap-[9px]">
            <Icon name={icon} size={18} className="text-ink2" />
            <h3 className="font-semibold text-[15px] leading-[1.2] font-sans text-ink">{title}</h3>
          </div>
          <button onClick={() => setModal('add')} className="inline-flex items-center gap-[6px] h-8 px-3 rounded-sm border border-border-input bg-surface-card font-medium text-[13px] leading-none font-sans text-ink2 cursor-pointer"><Icon name="plus" size={14} />Ajouter</button>
        </div>
        <div className="gap-3 px-5 py-[9px] border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: cols.tmpl }}>
          {cols.head.map((h, i) => <span key={i} className={cn('font-medium text-[12.5px] leading-none font-sans text-ink3', i >= cols.numFrom && i < cols.head.length ? 'text-right' : 'text-left')}>{h}</span>)}
          <span />
        </div>
        {items.map((item) => (
          <div key={item.id} className="items-center gap-3 px-5 py-3 border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: cols.tmpl }}>
            {renderRow(item).map((c, ci) => <span key={ci} className={cn('text-[13.5px] leading-[1.3] font-sans', ci >= cols.numFrom ? 'num text-right' : '', ci === 0 ? 'font-medium text-ink' : 'font-normal text-ink2')}>{c}</span>)}
            <span className="flex justify-end gap-[10px] text-ink3">
              <span className="cursor-pointer" onClick={() => setModal(item.id)}><Icon name="pencil" size={15} /></span>
              {deleting === item.id ? (
                <span className="flex gap-[6px]">
                  <span onClick={() => handleDelete(item.id)} className="cursor-pointer text-danger font-semibold text-xs leading-none font-sans">Oui</span>
                  <span onClick={() => setDeleting(null)} className="cursor-pointer font-medium text-xs leading-none font-sans">Non</span>
                </span>
              ) : (
                <span className="cursor-pointer" onClick={() => setDeleting(item.id)}><Icon name="trash-2" size={15} /></span>
              )}
            </span>
          </div>
        ))}
        {items.length === 0 && (
          <div className="py-8 px-5 flex justify-center text-ink3 font-normal text-[13px] leading-none font-sans">Aucune ligne.</div>
        )}
        {total && (
          <div className="items-center gap-3 px-5 py-[11px] bg-surface-sunken" style={{ display: 'grid', gridTemplateColumns: cols.tmpl }}>
            {total.map((c, ci) => <span key={ci} className={cn('font-semibold text-[13.5px] leading-none font-sans text-ink', ci >= cols.numFrom ? 'num text-right' : '', ci === 0 ? 'text-left' : 'text-right')}>{c || ''}</span>)}
            <span />
          </div>
        )}
      </div>
      {modal && <ModalForm title={modal === 'add' ? `Ajouter — ${modalTitle || title}` : `Modifier — ${modalTitle || title}`} fields={fields} initial={editItem || undefined} onSave={handleSave} onCancel={() => setModal(null)} />}
    </>
  );
}

function FactureClientModal({ initial, onSave, onCancel, affaireClient, isEdit }) {
  const [d, setD] = useState(initial || { num: '', libelle: '', client: affaireClient || '', date: '', echeance: '', ht: '', tva: '20', avoir: false, pd: false, htPd: '' });
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const htNum = parseFloat(String(d.ht).replace(',', '.').replace(/[^0-9.-]/g, '')) || 0;
  const tvaNum = parseInt(d.tva) || 0;
  const ttc = htNum + htNum * tvaNum / 100;
  return (
    <div onClick={onCancel} className="fixed inset-0 bg-black/[0.42] flex items-center justify-center p-10 z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[640px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden flex flex-col max-h-[calc(100vh-100px)]">
        <div className="flex items-center px-[22px] py-4 border-b border-border-subtle">
          <h3 className="font-semibold text-base leading-[1.2] font-sans text-ink flex-1">{isEdit ? 'Modifier la facture' : 'Nouvelle facture client'}</h3>
          <span onClick={onCancel} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="px-[22px] py-[18px] overflow-y-auto flex flex-col gap-[14px]">
          <div className="grid gap-[14px]" style={{ gridTemplateColumns: '1fr 2fr' }}>
            <label className="flex flex-col"><span className={smallLabelCls}>N° facture *</span><input value={d.num} onChange={(e) => set('num', e.target.value)} placeholder="F-2026-…" className={smallInputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Libellé *</span><input value={d.libelle} onChange={(e) => set('libelle', e.target.value)} placeholder="Objet de la facture" className={smallInputCls} /></label>
          </div>
          <div className="grid grid-cols-3 gap-[14px]">
            <label className="flex flex-col"><span className={smallLabelCls}>Client *</span><input value={d.client} onChange={(e) => set('client', e.target.value)} className={smallInputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Date de facture *</span><input type="date" value={d.date} onChange={(e) => set('date', e.target.value)} className={smallInputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Date d'échéance</span><input type="date" value={d.echeance || ''} onChange={(e) => set('echeance', e.target.value)} className={smallInputCls} /></label>
          </div>
          <div className="h-px bg-border-subtle" />
          <div className="grid grid-cols-3 gap-[14px]">
            <label className="flex flex-col"><span className={smallLabelCls}>Montant HT * (€)</span><input value={d.ht} onChange={(e) => set('ht', e.target.value)} placeholder="0,00" className={smallInputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Taux TVA * (%)</span><input value={d.tva} onChange={(e) => set('tva', e.target.value)} placeholder="20" className={smallInputCls} /></label>
            <div className="flex flex-col">
              <span className={smallLabelCls}>TTC (calculé)</span>
              <span className="num h-9 flex items-center px-[10px] rounded-sm bg-zinc-100 font-semibold text-[13px] leading-none font-sans text-ink">{eur2(ttc)}</span>
            </div>
          </div>
          <div className="h-px bg-border-subtle" />
          <div className="flex items-center gap-6 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-[13px] leading-none font-sans text-ink2">
              <input type="checkbox" checked={d.avoir} onChange={(e) => set('avoir', e.target.checked)} className="accent-brand" /> Avoir
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-medium text-[13px] leading-none font-sans text-ink2">
              <input type="checkbox" checked={d.pd} onChange={(e) => set('pd', e.target.checked)} className="accent-brand" /> Paiement direct
            </label>
            {d.pd && (
              <label className="flex items-center gap-2">
                <span className="font-medium text-xs leading-none font-sans text-ink3">HT paiement direct (€)</span>
                <input value={d.htPd || ''} onChange={(e) => set('htPd', e.target.value)} placeholder="0,00" className={cn(smallInputCls, 'w-[110px]')} />
              </label>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2 px-[22px] py-[14px] border-t border-border-subtle bg-surface-sunken">
          <button onClick={onCancel} className="h-9 px-[14px] rounded-sm border border-border-input bg-surface-card font-medium text-[13px] leading-none font-sans text-ink2 cursor-pointer">Annuler</button>
          <button onClick={() => onSave({ ...d, ht: htNum, tva: parseInt(d.tva) || 20, htPd: parseFloat(String(d.htPd).replace(',', '.').replace(/[^0-9.-]/g, '')) || 0 })} className="h-9 px-4 rounded-sm border border-brand bg-brand font-semibold text-[13px] leading-none font-sans text-white cursor-pointer"><Icon name="check" size={15} style={{ marginRight: 4 }} />Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function FacturesClientsTable({ items, setItems, toast, affaireClient }) {
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const nextId = useRef(items.reduce((m, x) => Math.max(m, x.id), 0) + 1);
  const hasPd = items.some((f) => f.pd);

  const handleSave = (d) => {
    if (modal === 'add') { setItems([...items, { ...d, id: nextId.current++ }]); toast('Facture ajoutée — synthèse recalculée.'); }
    else { setItems(items.map((x) => x.id === modal ? { ...x, ...d } : x)); toast('Facture modifiée — synthèse recalculée.'); }
    setModal(null);
  };
  const handleDelete = (id) => { setItems(items.filter((x) => x.id !== id)); setDeleting(null); toast('Facture supprimée — synthèse recalculée.'); };
  const editItem = modal && modal !== 'add' ? items.find((x) => x.id === modal) : null;

  const baseCols = hasPd
    ? '82px minmax(120px,1.3fr) 0.8fr 88px 78px 88px 70px 96px 60px 60px 64px'
    : '82px minmax(140px,1.5fr) 0.9fr 88px 78px 88px 70px 96px 60px 64px';
  const baseHead = hasPd
    ? ['N°', 'Libellé', 'Client', 'Date', 'Échéance', 'HT', 'TVA', 'TTC', 'Avoir', 'PD', '']
    : ['N°', 'Libellé', 'Client', 'Date', 'Échéance', 'HT', 'TVA', 'TTC', 'Avoir', ''];
  const numFrom = 5;

  const pill = (on, label, color) => on ? (
    <span className={cn('inline-flex px-[7px] py-[2px] rounded-full font-semibold text-[10.5px] leading-none font-sans', color === 'red' ? 'bg-danger-bg text-danger' : 'bg-brand-soft text-positive')}>{label}</span>
  ) : <span className="font-normal text-xs leading-none font-sans text-ink3">—</span>;

  return (
    <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-[14px] border-b border-border-subtle">
        <div className="flex items-center gap-[9px]">
          <Icon name="receipt" size={18} className="text-ink2" />
          <h3 className="font-semibold text-[15px] leading-[1.2] font-sans text-ink">Factures clients</h3>
          <span className="font-normal text-xs leading-none font-sans text-ink3">{items.length} facture{items.length > 1 ? 's' : ''}</span>
        </div>
        <button onClick={() => setModal('add')} className="inline-flex items-center gap-[6px] h-8 px-3 rounded-sm border border-border-input bg-surface-card font-medium text-[13px] leading-none font-sans text-ink2 cursor-pointer"><Icon name="plus" size={14} />Ajouter</button>
      </div>
      <div className="overflow-x-auto">
        <div className="gap-2 px-5 py-[9px] border-b border-border-subtle min-w-[860px]" style={{ display: 'grid', gridTemplateColumns: baseCols }}>
          {baseHead.map((h, i) => <span key={i} className={cn('font-medium text-[11.5px] leading-none font-sans text-ink3 uppercase tracking-[0.03em]', i >= numFrom && i < baseHead.length - 1 ? 'text-right' : 'text-left')}>{h}</span>)}
        </div>
        {items.map((f) => (
          <div key={f.id} className={cn('items-center gap-2 px-5 py-[11px] border-b border-border-subtle min-w-[860px]', f.avoir && 'bg-[#fef8f8]')} style={{ display: 'grid', gridTemplateColumns: baseCols }}>
            <span className="font-medium text-[13px] leading-none font-sans text-ink">{f.num}</span>
            <span className="font-normal text-[13px] leading-[1.2] font-sans text-ink2 overflow-hidden text-ellipsis whitespace-nowrap">{f.libelle}</span>
            <span className="font-normal text-[13px] leading-none font-sans text-ink2">{f.client}</span>
            <span className="font-normal text-[12.5px] leading-none font-sans text-ink2">{f.date}</span>
            <span className="font-normal text-[12.5px] leading-none font-sans text-ink3">{f.echeance || '—'}</span>
            <span className="num font-medium text-[13px] leading-none font-sans text-ink text-right">{eur2(f.ht)}</span>
            <span className="num font-normal text-[12.5px] leading-none font-sans text-ink2 text-right">{eur2(f.ht * f.tva / 100)}</span>
            <span className="num font-semibold text-[13px] leading-none font-sans text-ink text-right">{eur2(f.ht * (1 + f.tva / 100))}</span>
            {pill(f.avoir, 'Avoir', 'red')}
            {hasPd && pill(f.pd, 'PD', 'green')}
            <span className="flex justify-end gap-[10px] text-ink3">
              <span className="cursor-pointer" onClick={() => setModal(f.id)}><Icon name="pencil" size={14} /></span>
              {deleting === f.id ? (
                <span className="flex gap-[6px]">
                  <span onClick={() => handleDelete(f.id)} className="cursor-pointer text-danger font-semibold text-xs leading-none font-sans">Oui</span>
                  <span onClick={() => setDeleting(null)} className="cursor-pointer font-medium text-xs leading-none font-sans">Non</span>
                </span>
              ) : (
                <span className="cursor-pointer" onClick={() => setDeleting(f.id)}><Icon name="trash-2" size={14} /></span>
              )}
            </span>
          </div>
        ))}
        {items.length === 0 && (
          <div className="py-8 px-5 flex justify-center text-ink3 font-normal text-[13px] leading-none font-sans">Aucune facture.</div>
        )}
      </div>
      {items.length > 0 && (
        <div className="items-center gap-2 px-5 py-[11px] bg-surface-sunken min-w-[860px]" style={{ display: 'grid', gridTemplateColumns: baseCols }}>
          <span className="font-semibold text-[13px] leading-none font-sans text-ink">Total</span>
          <span /><span /><span /><span />
          <span className="num font-semibold text-[13px] leading-none font-sans text-ink text-right">{eur2(items.reduce((s, f) => s + (f.avoir ? -f.ht : f.ht), 0))}</span>
          <span className="num font-medium text-[12.5px] leading-none font-sans text-ink2 text-right">{eur2(items.reduce((s, f) => s + (f.avoir ? -1 : 1) * f.ht * f.tva / 100, 0))}</span>
          <span className="num font-bold text-[13px] leading-none font-sans text-ink text-right">{eur2(items.reduce((s, f) => s + (f.avoir ? -1 : 1) * f.ht * (1 + f.tva / 100), 0))}</span>
          <span />{hasPd && <span />}<span />
        </div>
      )}
      {modal && <FactureClientModal initial={editItem || undefined} isEdit={modal !== 'add'} onSave={handleSave} onCancel={() => setModal(null)} affaireClient={affaireClient} />}
    </div>
  );
}

function LiveFacturation({ fact, setFact, st, setST, dep, setDep, toast, affaireClient }) {
  return (
    <div className="flex flex-col gap-4">
      <FacturesClientsTable items={fact} setItems={setFact} toast={toast} affaireClient={affaireClient} />
      <LiveFactTable title="Sous-traitance" icon="package"
        cols={{ tmpl: '96px 1.3fr 100px 70px 100px 64px', head: ['N°', 'Fournisseur', 'HT', 'TVA', 'TTC'], numFrom: 2 }}
        items={st} setItems={setST} toast={toast}
        fields={[
          { k: 'num', label: 'N° facture', ph: 'ST-…' },
          { k: 'four', label: 'Fournisseur', ph: 'Fournisseur' },
          { k: 'ht', label: 'HT (€)', ph: '0' },
          { k: 'tva', label: 'TVA (%)', ph: '20' },
        ]}
        renderRow={(x) => [x.num, x.four, eur2(x.ht), x.tva + ' %', eur2(x.ht * (1 + x.tva / 100))]}
      />
      <LiveFactTable title="Dépenses directes" icon="wallet"
        cols={{ tmpl: '1.3fr 100px 70px 100px 64px', head: ['Libellé', 'HT', 'TVA', 'TTC'], numFrom: 1 }}
        items={dep} setItems={setDep} toast={toast}
        fields={[
          { k: 'lib', label: 'Libellé', ph: 'Description', flex: '2 1 200px' },
          { k: 'ht', label: 'HT (€)', ph: '0' },
          { k: 'tva', label: 'TVA (%)', ph: '20' },
        ]}
        renderRow={(x) => [x.lib, eur2(x.ht), x.tva + ' %', eur2(x.ht * (1 + x.tva / 100))]}
      />
    </div>
  );
}

function LiveSynthese({ metrics, devis, setDevis, toast }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState('');

  const renseigner = () => { setVal('100000'); setEditing(true); };
  const save = () => {
    const n = parseFloat(val.replace(/\s/g, '').replace(',', '.')) || 0;
    setDevis(n > 0 ? n : null);
    setEditing(false);
    toast(n > 0 ? `Devis renseigné (${eur0(n)}) — reste à facturer recalculé.` : 'Devis supprimé.');
  };

  const line = (l, v, o = {}) => (
    <div className={cn('flex justify-between items-baseline px-[18px] py-[10px]', o.top && 'border-t border-border-subtle', o.strong && 'bg-surface-sunken')}>
      <span className={cn('text-[13.5px] leading-[1.3] font-sans', o.strong ? 'font-semibold' : 'font-normal', o.sub ? 'text-ink2 pl-4' : 'text-ink')}>{l}</span>
      <span className={cn('num font-sans tabular-nums', o.strong ? 'font-bold text-[15px] leading-none' : 'font-medium text-[13.5px] leading-none', o.neg ? 'text-danger' : o.pos ? 'text-positive' : 'text-ink')}>{o.neg ? '▼ ' : ''}{v}</span>
    </div>
  );
  const card = (children) => <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">{children}</div>;
  const eyebrow = (x) => <div className="px-[18px] pt-3 pb-1 font-semibold text-[11px] leading-none font-sans tracking-[0.05em] uppercase text-eyebrow">{x}</div>;

  return (
    <div className="grid gap-4 items-start" style={{ gridTemplateColumns: '1.3fr 1fr' }}>
      {card(<>
        {eyebrow('Produits')}
        {line('Total CA — Σ factures clients HT', eur2(metrics.ca), { strong: true })}
        {eyebrow('Coûts')}
        {line('Coût des heures saisies', eur2(metrics.coutHeures), { sub: true, top: true })}
        {line('Sous-traitance', eur2(metrics.cST), { sub: true, top: true })}
        {line('Dépenses directes', eur2(metrics.cDep), { sub: true, top: true })}
        {line(`Frais généraux — ${Math.round(FG_RATE * 100)} % × coût direct (${eur0(metrics.direct)})`, eur2(metrics.fg), { sub: true, top: true })}
        {line('Total coûts', eur2(metrics.coutTotal), { strong: true, top: true })}
      </>)}
      <div className="flex flex-col gap-[14px]">
        {card(<>
          {line('Marge = CA − coûts', eur2(Math.abs(metrics.marge)), { strong: true, pos: metrics.marge >= 0, neg: metrics.marge < 0 })}
          {metrics.reste == null ? (
            <div className="flex justify-between items-center px-[18px] py-[10px] border-t border-border-subtle bg-surface-sunken">
              <span className="font-semibold text-[13.5px] leading-[1.3] font-sans text-ink">Reste à facturer</span>
              {editing ? (
                <span className="flex items-center gap-2">
                  <input value={val} onChange={(e) => setVal(e.target.value)} className="w-[110px] h-[30px] px-[10px] rounded-sm border border-border-input font-medium text-[13px] leading-none font-sans text-ink outline-none text-right" />
                  <span className="font-medium text-xs leading-none font-sans text-ink3">€</span>
                  <button onClick={save} className="h-7 px-[10px] rounded-sm border border-brand bg-brand font-semibold text-[11px] leading-none font-sans text-white cursor-pointer">OK</button>
                  <button onClick={() => setEditing(false)} className="h-7 px-2 rounded-sm border border-border-input bg-surface-card font-medium text-[11px] leading-none font-sans text-ink2 cursor-pointer">×</button>
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  <span className="font-bold text-[15px] leading-none font-sans text-ink3">—</span>
                  <button onClick={renseigner} className="inline-flex items-center gap-[6px] h-[30px] px-[11px] rounded-sm cursor-pointer bg-brand-soft text-positive border-none font-semibold text-[12.5px] leading-none font-sans"><Icon name="plus" size={13} />Renseigner le devis</button>
                </span>
              )}
            </div>
          ) : (
            <div className="flex justify-between items-center px-[18px] py-[10px] border-t border-border-subtle bg-surface-sunken">
              <span className="font-semibold text-[13.5px] leading-[1.3] font-sans text-ink">Reste à facturer (devis {eur0(devis)} − CA)</span>
              <span className="flex items-center gap-[10px]">
                <span className={cn('num font-bold text-[15px] leading-none font-sans', metrics.reste < 0 ? 'text-danger' : 'text-ink')}>{eur2(Math.abs(metrics.reste))}</span>
                <button onClick={() => { setVal(String(devis)); setEditing(true); }} className="h-[26px] px-2 rounded-sm border border-border-input bg-surface-card font-medium text-[11px] leading-none font-sans text-ink3 cursor-pointer"><Icon name="pencil" size={12} /></button>
                <button onClick={() => { setDevis(null); toast('Devis retiré.'); }} className="h-[26px] px-2 rounded-sm border border-border-input bg-surface-card font-medium text-[11px] leading-none font-sans text-danger cursor-pointer">×</button>
              </span>
            </div>
          )}
        </>)}
      </div>
    </div>
  );
}

export default function FicheAffaire() {
  const [searchParams] = useSearchParams();
  const initTab = searchParams.get('tab') || 'temps';
  const [tab, setTab] = useState(initTab);
  const { role } = useRole();
  const [users, setUsers] = useState(QUSERS.map((u) => ({ ...u })));
  const [hours, setHours] = useState(QUSERS.map((u) => u.h.slice()));
  const [overrides, setOverrides] = useState({});
  const addUser = (ud) => {
    const nom = `${ud.prenom[0]}. ${ud.nom}`;
    setUsers((prev) => [...prev, { nom, me: false, h: [0, 0, 0, 0], taux: ud.taux, week: 0 }]);
    setHours((prev) => [...prev, [0, 0, 0, 0]]);
    fire(`${ud.prenom} ${ud.nom} affecté à l'affaire.`);
  };
  const removeUser = (idx) => {
    const name = users[idx].nom;
    setUsers((prev) => prev.filter((_, i) => i !== idx));
    setHours((prev) => prev.filter((_, i) => i !== idx));
    setOverrides((prev) => { const n = { ...prev }; delete n[idx]; return n; });
    fire(`${name} retiré de l'affaire.`);
  };
  const [fact, setFact] = useState(INIT_FACT);
  const [st, setST] = useState(INIT_ST);
  const [dep, setDep] = useState(INIT_DEP);
  const [devis, setDevis] = useState(null);
  const [affaire, setAffaire] = useState({ ...QAFFAIRE, dateOuv: '2025-10-24', finEtudes: '2026-12-15', typeBat: 'Bâtiment sportif', architecte: 'Cabinet Ravel & Associés', description: 'Réaménagement complet du lot CVC du siège.' });
  const [editOpen, setEditOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const tRef = useRef();
  const fire = (m) => { setToastMsg(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToastMsg(null), 2200); };

  const metrics = compute(hours, fact, st, dep, devis, users);
  const hasOver = users.some((u, ui) => {
    const total = hours[ui].reduce((a, b) => a + (+b || 0), 0);
    const weekH = u.week - u.h.reduce((a, b) => a + b, 0) + total;
    return weekH >= 39 && !overrides[ui];
  });

  const kpiValues = [
    { l: 'CA total', v: eur0(metrics.ca), s: 'HT facturé' },
    { l: 'Coût total', v: eur0(metrics.coutTotal), s: 'calculé' },
    { l: 'Marge', v: eur0(metrics.marge), s: metrics.marge >= 0 ? `Favorable · ${(metrics.marge / (metrics.ca || 1) * 100).toFixed(1)} %` : 'Défavorable', pos: metrics.marge >= 0, neg: metrics.marge < 0 },
    { l: 'Reste à facturer', v: metrics.reste != null ? eur0(metrics.reste) : '—', s: metrics.reste != null ? 'devis − CA' : 'Aucun devis' },
  ];

  const label = QSECTIONS.find((s) => s.id === tab)?.label || '';

  const band = (
    <div className="bg-surface-card border-b border-border-default px-8 pt-[22px]">
      <div className="flex gap-2 mb-[13px]">
        <span className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-sm font-semibold text-xs leading-none font-sans bg-brand-soft text-positive">
          <Icon name="package" size={13} />{affaire.type}
        </span>
        <span className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-sm font-medium text-xs leading-none font-sans bg-surface-sunken text-ink2">
          <span className="w-[7px] h-[7px] rounded-full bg-ink3" />{affaire.statut}
        </span>
      </div>
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-[27px] leading-[1.18] font-sans text-ink tracking-[-0.015em]">{affaire.nom}</h1>
          <p className="font-normal text-sm leading-none font-sans text-ink3 mt-[7px]">{affaire.id} · Client : {affaire.client} · Chargé : {affaire.charge}</p>
        </div>
        <button onClick={() => setEditOpen(true)} className="inline-flex items-center gap-2 h-[38px] px-[14px] rounded-md font-medium text-sm leading-none font-sans cursor-pointer bg-surface-card text-ink border border-border-input">
          <Icon name="pencil" size={16} />Modifier
        </button>
        <button onClick={() => fire('Export PDF — action de démonstration')} className="inline-flex items-center gap-2 h-[38px] px-4 rounded-md font-semibold text-sm leading-none font-sans cursor-pointer bg-brand text-on-brand border border-brand">
          <Icon name="printer" size={16} />Éditer PDF
        </button>
      </div>
      <div className="mt-5"><ExpKpis values={kpiValues} /></div>
      <div className="h-5" />
      <ExpTabs value={tab} onChange={setTab} over={hasOver} />
    </div>
  );

  let body;
  if (tab === 'temps') {
    body = <><SecTitle icon="clock" extra={<TempsBudgetBar hours={hours} users={users} />}>Saisie des temps — semaine courante</SecTitle><TempsGrid hours={hours} setHours={setHours} overrides={overrides} setOverrides={setOverrides} profile={role} users={users} onAddUser={addUser} onRemoveUser={removeUser} /></>;
  } else if (tab === 'phases') {
    body = <><SecTitle icon="folder-kanban">Phases & Équipe</SecTitle><LivePhases toast={fire} /></>;
  } else if (tab === 'facturation') {
    body = <><SecTitle icon="receipt">Facturation</SecTitle><LiveFacturation fact={fact} setFact={setFact} st={st} setST={setST} dep={dep} setDep={setDep} toast={fire} affaireClient={affaire.client} /></>;
  } else {
    body = <><SecTitle icon="bar-chart">Synthèse détaillée</SecTitle><LiveSynthese metrics={metrics} devis={devis} setDevis={setDevis} toast={fire} /></>;
  }

  return (
    <AppLayout crumbs={[{ label: 'Affaires', to: '/affaires' }, affaire.nomCourt, label]} band={band}>
      <div className="px-8 py-6 pb-10">{body}</div>
      <Toast msg={toastMsg} />
      {editOpen && <AffaireEditDialog affaire={affaire} onClose={() => setEditOpen(false)} onSave={(a) => { setAffaire(a); setEditOpen(false); fire('Informations de l\u2019affaire enregistrées.'); }} />}
    </AppLayout>
  );
}
