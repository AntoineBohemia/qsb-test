import { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { QAFFAIRE, QUSERS, QSECTIONS, eur0 } from '../data/constants';
import { useRole } from '../data/roleContext';
import { useToast } from '../hooks/useToast';

import AffaireEditDialog from './affaire/AffaireEditDialog';
import TempsGrid, { TempsBudgetBar } from './affaire/TempsGrid';
import LivePhases from './affaire/LivePhases';
import LiveFacturation from './affaire/LiveFacturation';
import LiveSynthese from './affaire/LiveSynthese';

const FG_RATE = 0.22;

const INIT_FACT = [
  { id: 1, num: 'F-2026-014', libelle: 'Situation 1 — études CVC', client: 'Groupe Mercier', date: '2026-03-12', echeance: '2026-04-12', ht: 32000, tva: 20, avoir: false, pd: false, htPd: 0 },
  { id: 2, num: 'F-2026-021', libelle: 'Situation 2 — conception', client: 'Groupe Mercier', date: '2026-05-02', echeance: '2026-06-02', ht: 21400, tva: 20, avoir: false, pd: true, htPd: 5400 },
  { id: 3, num: 'F-2026-026', libelle: 'Situation 3 — exécution', client: 'Groupe Mercier', date: '2026-05-28', echeance: '', ht: 30800, tva: 20, avoir: false, pd: false, htPd: 0 },
];
const INIT_ST = [{ id: 1, num: 'ST-0098', four: 'Bureau Études Thermiques', ht: 9800, tva: 20 }];
const INIT_DEP = [{ id: 1, lib: 'Déplacements chantier', ht: 640, tva: 20 }];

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

function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-ink text-white px-4_5 py-2.5 rounded-md font-medium text-base shadow-lg flex items-center gap-2" role="status">
      <Icon name="info" size={15} />{msg}
    </div>
  );
}

function ExpKpis({ values }) {
  return (
    <div className="grid grid-cols-4 bg-surface-card border border-border-default rounded-lg overflow-hidden shadow-sm">
      {values.map((k, i) => (
        <div key={k.l} className={cn('px-4_5 py-3.5 flex flex-col gap-2', i && 'border-l border-border-subtle')}>
          <span className="font-semibold text-2xs tracking-[0.07em] uppercase text-ink3">{k.l}</span>
          <span className={cn('font-bold text-3xl tracking-tight tabular-nums', k.neg ? 'text-danger' : k.pos ? 'text-positive' : 'text-ink')}>{k.neg && '▼ '}{k.v}</span>
          <span className="text-xs-plus leading-snug text-ink3">{k.s}</span>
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
          <button key={s.id} type="button" onClick={() => onChange(s.id)}
            className={cn(
              'inline-flex items-center gap-2 px-3 pt-2.5 pb-3 border-none bg-transparent cursor-pointer text-md transition-[color,box-shadow] duration-[120ms]',
              on ? 'font-semibold text-positive shadow-[inset_0_-2px_0_var(--brand)]' : 'font-medium text-ink2',
            )}>
            <span className={cn('inline-flex', on ? 'text-brand' : 'text-ink3')}><Icon name={s.icon} size={16} /></span>
            {s.label}
            {s.id === 'temps' && over && <Badge variant="counter" className="bg-warning-bg text-warning-text">1</Badge>}
          </button>
        );
      })}
    </div>
  );
}

function SecTitle({ icon, children, extra }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <span className="inline-flex text-ink2"><Icon name={icon} size={18} /></span>
      <h2 className="font-semibold text-xl text-ink">{children}</h2>
      {extra && <div className="ml-auto">{extra}</div>}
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
  const { message: toastMsg, fire } = useToast();

  const addUser = useCallback((ud) => {
    const nom = `${ud.prenom[0]}. ${ud.nom}`;
    setUsers((prev) => [...prev, { nom, me: false, h: [0, 0, 0, 0], taux: ud.taux, week: 0 }]);
    setHours((prev) => [...prev, [0, 0, 0, 0]]);
    fire(`${ud.prenom} ${ud.nom} affecté à l'affaire.`);
  }, [fire]);

  const removeUser = useCallback((idx) => {
    setUsers((prev) => {
      fire(`${prev[idx].nom} retiré de l'affaire.`);
      return prev.filter((_, i) => i !== idx);
    });
    setHours((prev) => prev.filter((_, i) => i !== idx));
    setOverrides((prev) => { const n = { ...prev }; delete n[idx]; return n; });
  }, [fire]);

  const [fact, setFact] = useState(INIT_FACT);
  const [st, setST] = useState(INIT_ST);
  const [dep, setDep] = useState(INIT_DEP);
  const [devis, setDevis] = useState(null);
  const [affaire, setAffaire] = useState({ ...QAFFAIRE, dateOuv: '2025-10-24', finEtudes: '2026-12-15', typeBat: 'Bâtiment sportif', architecte: 'Cabinet Ravel & Associés', description: 'Réaménagement complet du lot CVC du siège.' });
  const [editOpen, setEditOpen] = useState(false);

  const metrics = useMemo(() => compute(hours, fact, st, dep, devis, users), [hours, fact, st, dep, devis, users]);

  const hasOver = useMemo(() => users.some((u, ui) => {
    const total = hours[ui].reduce((a, b) => a + (+b || 0), 0);
    const weekH = u.week - u.h.reduce((a, b) => a + b, 0) + total;
    return weekH >= 39 && !overrides[ui];
  }), [users, hours, overrides]);

  const kpiValues = useMemo(() => [
    { l: 'CA total', v: eur0(metrics.ca), s: 'HT facturé' },
    { l: 'Coût total', v: eur0(metrics.coutTotal), s: 'calculé' },
    { l: 'Marge', v: eur0(metrics.marge), s: metrics.marge >= 0 ? `Favorable · ${(metrics.marge / (metrics.ca || 1) * 100).toFixed(1)} %` : 'Défavorable', pos: metrics.marge >= 0, neg: metrics.marge < 0 },
    { l: 'Reste à facturer', v: metrics.reste != null ? eur0(metrics.reste) : '—', s: metrics.reste != null ? 'devis − CA' : 'Aucun devis' },
  ], [metrics]);

  const label = QSECTIONS.find((s) => s.id === tab)?.label || '';

  const band = (
    <div className="bg-surface-card border-b border-border-default px-8 pt-5_5">
      <div className="flex gap-2 mb-3">
        <Badge variant="brand" className="gap-1.5 px-2.5 py-[3px] rounded-sm font-semibold text-xs">
          <Icon name="package" size={13} />{affaire.type}
        </Badge>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-sm font-medium text-xs bg-surface-sunken text-ink2">
          <span className="w-[7px] h-[7px] rounded-full bg-ink3" />{affaire.statut}
        </span>
      </div>
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-4xl leading-[1.18] text-ink tracking-tight">{affaire.nom}</h1>
          <p className="text-md text-ink3 mt-[7px]">{affaire.id} · Client : {affaire.client} · Chargé : {affaire.charge}</p>
        </div>
        <Button variant="outline" onClick={() => setEditOpen(true)}>
          <Icon name="pencil" size={16} />Modifier
        </Button>
        <Button onClick={() => fire('Export PDF — action de démonstration')}>
          <Icon name="printer" size={16} />Éditer PDF
        </Button>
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
