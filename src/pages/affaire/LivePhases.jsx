import { useState, useRef, Fragment } from 'react';
import Icon from '../../components/Icon';
import Avatar from '../../components/Avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { QUSERS } from '../../data/constants';

const INIT_PHASES = [
  { id: 1, nom: 'P1 · Études', statut: 'Terminée', team: ['M. Lefèvre', 'C. Dubois'], hasTemps: true },
  { id: 2, nom: 'P2 · Conception', statut: 'En cours', team: ['C. Dubois', 'A. Bernard', 'S. Morel'], hasTemps: true },
  { id: 3, nom: 'P3 · Exécution', statut: 'En cours', team: ['A. Bernard', 'C. Dubois'], hasTemps: true },
  { id: 4, nom: 'P4 · Suivi', statut: 'À venir', team: ['M. Lefèvre', 'S. Morel'], hasTemps: false },
];
const STATUTS_PHASE = ['À venir', 'En cours', 'Terminée'];
const chevronSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")";

export default function LivePhases({ toast }) {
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
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="text-sm-plus leading-snug text-ink3 flex-1">Renommez, changez le statut et affectez des collaborateurs. Une phase avec des temps saisis ne peut pas être supprimée.</span>
        <Button variant="outline" size="sm" onClick={add}><Icon name="plus" size={15} />Ajouter une phase</Button>
      </div>
      <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
        <div className="items-center gap-3.5 px-4_5 py-2.5 bg-surface-sunken border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: PCOLS }}>
          <span /><span className="font-medium text-xs text-ink3 uppercase tracking-wide">Phase</span>
          <span className="font-medium text-xs text-ink3 uppercase tracking-wide">Statut</span>
          <span className="font-medium text-xs text-ink3 uppercase tracking-wide">Équipe</span>
          <span />
        </div>
        {phases.map((p, i) => (
          <Fragment key={p.id}>
            <div className={cn('items-center gap-3.5 px-4_5 py-2.5', i && 'border-t border-border-subtle')} style={{ display: 'grid', gridTemplateColumns: PCOLS }}>
              <span className="text-ink3 inline-flex"><Icon name="more-horizontal" size={16} /></span>
              <input value={p.nom} onChange={(e) => setP(p.id, 'nom', e.target.value)}
                className="border border-transparent bg-transparent font-semibold text-md leading-tight text-ink px-2 py-[7px] rounded-sm outline-none w-full min-w-0 focus:border-brand focus:bg-surface-card" />
              <select value={p.statut} onChange={(e) => setP(p.id, 'statut', e.target.value)}
                className="appearance-none h-8 pl-2.5 pr-6 rounded-sm border border-border-input bg-surface-card text-ink2 font-medium text-sm-plus cursor-pointer outline-none bg-no-repeat"
                style={{ backgroundImage: chevronSvg, backgroundPosition: 'right 9px center' }}>
                {STATUTS_PHASE.map((s) => <option key={s}>{s}</option>)}
              </select>
              <span className="flex items-center gap-2 min-w-0">
                <span className="flex">{p.team.slice(0, 4).map((n, ti) => <span key={n} style={{ marginLeft: ti ? -8 : 0, border: '2px solid var(--surface-card)', borderRadius: '50%' }}><Avatar name={n} size="sm" /></span>)}</span>
                <button type="button" onClick={() => setAffect(affect === p.id ? null : p.id)}
                  className={cn('inline-flex items-center gap-1 h-7 px-2 rounded-sm cursor-pointer border border-dashed border-border-input font-medium text-xs whitespace-nowrap', affect === p.id ? 'bg-brand-soft text-positive' : 'bg-transparent text-ink3')}>
                  <Icon name="plus" size={13} />Affecter
                </button>
              </span>
              <span className="flex justify-end">
                <button type="button" title={p.hasTemps ? 'Des temps sont saisis — suppression impossible.' : 'Supprimer'}
                  onClick={p.hasTemps ? undefined : () => del(p.id)}
                  disabled={p.hasTemps}
                  className={cn('font-medium text-sm-plus bg-transparent border-none p-0', p.hasTemps ? 'text-ink3 cursor-not-allowed opacity-55' : 'text-danger cursor-pointer')}>Supprimer</button>
              </span>
            </div>
            {affect === p.id && (
              <div className="px-4_5 pb-3.5 pt-2.5 pl-[54px] border-t border-border-subtle bg-surface-sunken">
                <div className="font-medium text-xs-plus text-ink3 uppercase tracking-wide mb-2">Affecter des collaborateurs</div>
                <div className="flex flex-wrap gap-2">
                  {allUsers.map((n) => {
                    const on = p.team.includes(n);
                    return (
                      <button key={n} type="button" onClick={() => toggleMember(p.id, n)}
                        className={cn('inline-flex items-center gap-[7px] h-8 px-2.5 rounded-full cursor-pointer font-medium text-sm-plus border', on ? 'bg-brand-soft text-positive border-brand' : 'bg-surface-card text-ink2 border-border-input')}>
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
