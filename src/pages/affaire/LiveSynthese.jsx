import { useState } from 'react';
import Icon from '../../components/Icon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { eur0, eur2 } from '../../data/constants';

const FG_RATE = 0.22;

export default function LiveSynthese({ metrics, devis, setDevis, toast }) {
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
    <div className={cn('flex justify-between items-baseline px-4_5 py-2.5', o.top && 'border-t border-border-subtle', o.strong && 'bg-surface-sunken')}>
      <span className={cn('text-base-plus leading-snug', o.strong ? 'font-semibold' : '', o.sub ? 'text-ink2 pl-4' : 'text-ink')}>{l}</span>
      <span className={cn('num tabular-nums', o.strong ? 'font-bold text-md-plus' : 'font-medium text-base-plus', o.neg ? 'text-danger' : o.pos ? 'text-positive' : 'text-ink')}>{o.neg ? '▼ ' : ''}{v}</span>
    </div>
  );
  const card = (children) => <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">{children}</div>;
  const eyebrow = (x) => <div className="px-4_5 pt-3 pb-1 font-semibold text-xs tracking-[0.05em] uppercase text-eyebrow">{x}</div>;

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
      <div className="flex flex-col gap-3.5">
        {card(<>
          {line('Marge = CA − coûts', eur2(Math.abs(metrics.marge)), { strong: true, pos: metrics.marge >= 0, neg: metrics.marge < 0 })}
          {metrics.reste == null ? (
            <div className="flex justify-between items-center px-4_5 py-2.5 border-t border-border-subtle bg-surface-sunken">
              <span className="font-semibold text-base-plus text-ink">Reste à facturer</span>
              {editing ? (
                <span className="flex items-center gap-2">
                  <input value={val} onChange={(e) => setVal(e.target.value)} className="w-[110px] h-[30px] px-2.5 rounded-sm border border-border-input font-medium text-base text-ink outline-none text-right" />
                  <span className="font-medium text-xs text-ink3">€</span>
                  <Button size="2xs" onClick={save}>OK</Button>
                  <Button variant="outline" size="2xs" onClick={() => setEditing(false)}>×</Button>
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  <span className="font-bold text-md-plus text-ink3">—</span>
                  <Button variant="ghost" size="xs" className="bg-brand-soft text-positive" onClick={renseigner}><Icon name="plus" size={13} />Renseigner le devis</Button>
                </span>
              )}
            </div>
          ) : (
            <div className="flex justify-between items-center px-4_5 py-2.5 border-t border-border-subtle bg-surface-sunken">
              <span className="font-semibold text-base-plus text-ink">Reste à facturer (devis {eur0(devis)} − CA)</span>
              <span className="flex items-center gap-2.5">
                <span className={cn('num font-bold text-md-plus', metrics.reste < 0 ? 'text-danger' : 'text-ink')}>{eur2(Math.abs(metrics.reste))}</span>
                <button type="button" aria-label="Modifier le devis" onClick={() => { setVal(String(devis)); setEditing(true); }} className="h-[26px] px-2 rounded-sm border border-border-input bg-surface-card text-xs text-ink3 cursor-pointer"><Icon name="pencil" size={12} /></button>
                <button type="button" aria-label="Retirer le devis" onClick={() => { setDevis(null); toast('Devis retiré.'); }} className="h-[26px] px-2 rounded-sm border border-border-input bg-surface-card text-xs text-danger cursor-pointer">×</button>
              </span>
            </div>
          )}
        </>)}
      </div>
    </div>
  );
}
