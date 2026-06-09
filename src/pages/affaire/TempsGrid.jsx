import { useState, memo } from 'react';
import Icon from '../../components/Icon';
import Avatar from '../../components/Avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { QPHASES, USERS_DATA, eur0 } from '../../data/constants';

const TCOLS = 'minmax(150px,1.4fr) repeat(4, minmax(56px,1fr)) 64px 96px 156px';

export function TempsBudgetBar({ hours, users }) {
  const grand = QPHASES.map((_, p) => users.reduce((s, _, ui) => s + (+hours[ui][p] || 0), 0)).reduce((a, b) => a + b, 0);
  const [budget, setBudget] = useState(520);
  const restantes = budget - grand;
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-1.5">
        <span className="font-medium text-xs text-ink3">Budget</span>
        <input value={budget} inputMode="numeric" onChange={(e) => setBudget(parseInt(e.target.value.replace(/[^0-9]/g, '') || '0', 10))}
          className="w-[52px] border border-border-input rounded-sm px-[7px] py-[3px] font-semibold text-base text-ink text-right outline-none tabular-nums bg-surface-card" />
        <span className="font-medium text-xs text-ink3">h</span>
      </div>
      <span className="w-px h-4 bg-border-default" />
      <div className="flex items-center gap-1.5">
        <span className="font-medium text-xs text-ink3">Saisies</span>
        <span className="num font-semibold text-base text-ink">{grand} h</span>
      </div>
      <span className="w-px h-4 bg-border-default" />
      <div className="flex items-center gap-1.5">
        <span className="font-medium text-xs text-ink3">Restantes</span>
        <span className={cn('num font-semibold text-base', restantes < 0 ? 'text-danger' : 'text-positive')}>{restantes} h</span>
      </div>
    </div>
  );
}

function AddCollabModal({ onAdd, onClose, existing }) {
  const available = USERS_DATA.filter((u) => u.actif && !existing.some((e) => e.nom === `${u.prenom[0]}. ${u.nom}`));
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[420px]">
        <DialogHeader onClose>
          <DialogTitle className="text-base">Affecter un collaborateur</DialogTitle>
        </DialogHeader>
        <div className="px-5_5 py-3.5 flex flex-col gap-1.5 max-h-[300px] overflow-y-auto">
          {available.length === 0 && <span className="text-base leading-snug text-ink3 py-3">Tous les collaborateurs actifs sont déjà affectés.</span>}
          {available.map((u) => (
            <button key={u.email} onClick={() => onAdd(u)} type="button"
              className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-sm border border-border-subtle bg-surface-card cursor-pointer font-medium text-base-plus text-ink transition-colors duration-100 hover:bg-surface-sunken">
              <Avatar name={`${u.prenom} ${u.nom}`} size="sm" />
              <span className="flex-1 text-left">{u.prenom} {u.nom}</span>
              <span className="num text-xs text-ink3">{u.taux} €/h</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

const TempsGrid = memo(function TempsGrid({ hours, setHours, overrides, setOverrides, profile, users, onAddUser, onRemoveUser }) {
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
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full bg-zinc-100 text-ink2 font-medium text-xs">
          <Icon name="shield" size={12} />{isUser ? 'Vue Utilisateur — votre ligne uniquement' : profile === 'superadmin' ? 'Vue Super administrateur' : 'Vue Administrateur — toutes les lignes'}
        </span>
        {profile !== 'user' && (
          <Button variant="ghost" size="xs" className="border border-dashed border-border-input" onClick={() => setAddModal(true)}><Icon name="plus" size={13} />Affecter un collaborateur</Button>
        )}
      </div>
      <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
        <div className="items-end gap-2 px-4_5 pt-3.5 pb-2.5 border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: TCOLS }}>
          <span className="font-medium text-xs text-ink3">Collaborateur</span>
          {QPHASES.map((p) => <span key={p} className="font-medium text-xs text-ink3 text-right">{p}</span>)}
          <span className="font-semibold text-xs text-ink2 text-right">Total h</span>
          <span className="font-semibold text-xs text-ink2 text-right">Coût</span>
          <span className="font-medium text-xs text-ink3">Plafond 39 h</span>
        </div>
        {visible.map((ui) => {
          const u = users[ui];
          const total = hours[ui].reduce((a, b) => a + (+b || 0), 0);
          const weekH = u.week - u.h.reduce((a, b) => a + b, 0) + total;
          const blocked = weekH >= 39 && !overrides[ui];
          const pct = Math.min(100, (weekH / 39) * 100);
          const hasHours = total > 0;
          return (
            <div key={ui} className="items-center gap-2 px-4_5 py-2 border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: TCOLS }}>
              <span className="flex items-center gap-2 min-w-0">
                <Avatar name={u.nom} tone={u.me ? 'dark' : 'light'} size="sm" />
                <span className={cn('text-base-plus text-ink overflow-hidden text-ellipsis whitespace-nowrap', u.me ? 'font-semibold' : 'font-medium')}>{u.nom}</span>
                {!hasHours && profile !== 'user' && (
                  <button type="button" onClick={() => onRemoveUser(ui)} title="Retirer ce collaborateur" aria-label="Retirer ce collaborateur" className="inline-flex text-ink3 cursor-pointer ml-0.5 opacity-60 bg-transparent border-none p-0"><Icon name="plus" size={13} style={{ transform: 'rotate(45deg)' }} /></button>
                )}
              </span>
              {QPHASES.map((_, p) => (
                <input key={p} value={hours[ui][p]} inputMode="numeric" disabled={blocked}
                  onChange={(e) => setCell(ui, p, e.target.value)}
                  className={cn('h-[30px] text-right px-2 border rounded-sm font-medium text-base text-ink outline-none tabular-nums shadow-xs w-full box-border', blocked ? 'border-border-input bg-danger-bg' : 'border-border-input bg-surface-card')} />
              ))}
              <span className="num font-semibold text-base-plus text-ink text-right">{total}</span>
              <span className="num font-medium text-base text-ink2 text-right">{eur0(total * u.taux)}</span>
              <div className="flex flex-col gap-1">
                <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: pct + '%', background: weekH >= 39 ? 'var(--warn-500)' : 'var(--brand)' }} />
                </div>
                <span className="num text-xs text-ink3">{weekH} h / 39 h</span>
                {blocked && profile !== 'user' && (
                  <Button variant="outline" size="2xs" onClick={() => setOverrides({ ...overrides, [ui]: true })}>Déroger</Button>
                )}
              </div>
            </div>
          );
        })}
        <div className="items-center gap-2 px-4_5 py-2.5 bg-surface-sunken border-t border-border-default" style={{ display: 'grid', gridTemplateColumns: TCOLS }}>
          <span className="font-semibold text-base text-ink">Total</span>
          {phaseTot.map((v, p) => <span key={p} className="num font-semibold text-base text-ink text-right">{v}</span>)}
          <span className="num font-bold text-base-plus text-ink text-right">{grand}</span>
          <span className="num font-semibold text-base text-ink text-right">{eur0(users.reduce((s, u, ui) => s + hours[ui].reduce((a, b) => a + (+b || 0), 0) * u.taux, 0))}</span>
          <span />
        </div>
      </div>
      {addModal && <AddCollabModal existing={users} onClose={() => setAddModal(false)} onAdd={(u) => { onAddUser(u); setAddModal(false); }} />}
    </div>
  );
});

export default TempsGrid;
