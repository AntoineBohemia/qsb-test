import { useState, useRef } from 'react';
import Icon from '../../components/Icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { eur2 } from '../../data/constants';

const smallLabelCls = 'font-medium text-xs text-ink3 uppercase tracking-wide mb-1';

function ModalForm({ title, fields, initial, onSave, onCancel }) {
  const [d, setD] = useState(initial || {});
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <DialogContent className="w-[520px]">
        <DialogHeader onClose>
          <DialogTitle className="text-base">{title}</DialogTitle>
        </DialogHeader>
        <div className="px-5_5 py-4_5 grid grid-cols-2 gap-3.5">
          {fields.map((f) => (
            <label key={f.k} className={cn('flex flex-col', f.wide && 'col-span-2')}>
              <span className={smallLabelCls}>{f.label}</span>
              <Input value={d[f.k] || ''} onChange={(e) => set(f.k, e.target.value)} type={f.type || 'text'} placeholder={f.ph || ''} className="h-9 text-base" />
            </label>
          ))}
        </div>
        <DialogFooter className="justify-end">
          <Button variant="outline" size="sm" onClick={onCancel}>Annuler</Button>
          <Button size="sm" onClick={() => onSave(d)}>Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <Icon name={icon} size={18} className="text-ink2" />
            <h3 className="font-semibold text-md-plus text-ink">{title}</h3>
          </div>
          <Button variant="outline" size="xs" onClick={() => setModal('add')}><Icon name="plus" size={14} />Ajouter</Button>
        </div>
        <div className="gap-3 px-5 py-2 border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: cols.tmpl }}>
          {cols.head.map((h, i) => <span key={i} className={cn('font-medium text-sm-plus text-ink3', i >= cols.numFrom && i < cols.head.length ? 'text-right' : 'text-left')}>{h}</span>)}
          <span />
        </div>
        {items.map((item) => (
          <div key={item.id} className="items-center gap-3 px-5 py-3 border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: cols.tmpl }}>
            {renderRow(item).map((c, ci) => <span key={ci} className={cn('text-base-plus leading-snug', ci >= cols.numFrom ? 'num text-right' : '', ci === 0 ? 'font-medium text-ink' : 'text-ink2')}>{c}</span>)}
            <span className="flex justify-end gap-2.5 text-ink3">
              <button type="button" aria-label="Modifier" className="cursor-pointer bg-transparent border-none p-0 text-inherit" onClick={() => setModal(item.id)}><Icon name="pencil" size={15} /></button>
              {deleting === item.id ? (
                <span className="flex gap-1.5">
                  <button type="button" onClick={() => handleDelete(item.id)} className="cursor-pointer text-danger font-semibold text-xs bg-transparent border-none p-0">Oui</button>
                  <button type="button" onClick={() => setDeleting(null)} className="cursor-pointer font-medium text-xs bg-transparent border-none p-0 text-ink3">Non</button>
                </span>
              ) : (
                <button type="button" aria-label="Supprimer" className="cursor-pointer bg-transparent border-none p-0 text-inherit" onClick={() => setDeleting(item.id)}><Icon name="trash-2" size={15} /></button>
              )}
            </span>
          </div>
        ))}
        {items.length === 0 && (
          <div className="py-8 px-5 flex justify-center text-ink3 text-base">Aucune ligne.</div>
        )}
        {total && (
          <div className="items-center gap-3 px-5 py-2.5 bg-surface-sunken" style={{ display: 'grid', gridTemplateColumns: cols.tmpl }}>
            {total.map((c, ci) => <span key={ci} className={cn('font-semibold text-base-plus text-ink', ci >= cols.numFrom ? 'num text-right' : '', ci === 0 ? 'text-left' : 'text-right')}>{c || ''}</span>)}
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
  const inputCls = "h-9 w-full box-border px-2.5 rounded-sm text-base text-ink outline-none bg-surface-card border border-border-input";
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <DialogContent className="w-[640px] max-h-[calc(100vh-100px)]">
        <DialogHeader onClose>
          <DialogTitle className="text-base">{isEdit ? 'Modifier la facture' : 'Nouvelle facture client'}</DialogTitle>
        </DialogHeader>
        <DialogBody className="px-5_5 py-4_5 flex flex-col gap-3.5">
          <div className="grid gap-3.5" style={{ gridTemplateColumns: '1fr 2fr' }}>
            <label className="flex flex-col"><span className={smallLabelCls}>N° facture *</span><input value={d.num} onChange={(e) => set('num', e.target.value)} placeholder="F-2026-…" className={inputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Libellé *</span><input value={d.libelle} onChange={(e) => set('libelle', e.target.value)} placeholder="Objet de la facture" className={inputCls} /></label>
          </div>
          <div className="grid grid-cols-3 gap-3.5">
            <label className="flex flex-col"><span className={smallLabelCls}>Client *</span><input value={d.client} onChange={(e) => set('client', e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Date de facture *</span><input type="date" value={d.date} onChange={(e) => set('date', e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Date d'échéance</span><input type="date" value={d.echeance || ''} onChange={(e) => set('echeance', e.target.value)} className={inputCls} /></label>
          </div>
          <Separator />
          <div className="grid grid-cols-3 gap-3.5">
            <label className="flex flex-col"><span className={smallLabelCls}>Montant HT * (€)</span><input value={d.ht} onChange={(e) => set('ht', e.target.value)} placeholder="0,00" className={inputCls} /></label>
            <label className="flex flex-col"><span className={smallLabelCls}>Taux TVA * (%)</span><input value={d.tva} onChange={(e) => set('tva', e.target.value)} placeholder="20" className={inputCls} /></label>
            <div className="flex flex-col">
              <span className={smallLabelCls}>TTC (calculé)</span>
              <span className="num h-9 flex items-center px-2.5 rounded-sm bg-zinc-100 font-semibold text-base text-ink">{eur2(ttc)}</span>
            </div>
          </div>
          <Separator />
          <div className="flex items-center gap-6 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-base text-ink2">
              <input type="checkbox" checked={d.avoir} onChange={(e) => set('avoir', e.target.checked)} className="accent-brand" /> Avoir
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-medium text-base text-ink2">
              <input type="checkbox" checked={d.pd} onChange={(e) => set('pd', e.target.checked)} className="accent-brand" /> Paiement direct
            </label>
            {d.pd && (
              <label className="flex items-center gap-2">
                <span className="font-medium text-xs text-ink3">HT paiement direct (€)</span>
                <input value={d.htPd || ''} onChange={(e) => set('htPd', e.target.value)} placeholder="0,00" className={cn(inputCls, 'w-[110px]')} />
              </label>
            )}
          </div>
        </DialogBody>
        <DialogFooter className="justify-end">
          <Button variant="outline" size="sm" onClick={onCancel}>Annuler</Button>
          <Button size="sm" onClick={() => onSave({ ...d, ht: htNum, tva: parseInt(d.tva) || 20, htPd: parseFloat(String(d.htPd).replace(',', '.').replace(/[^0-9.-]/g, '')) || 0 })}><Icon name="check" size={15} />Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
    <span className={cn('inline-flex px-[7px] py-[2px] rounded-full font-semibold text-2xs', color === 'red' ? 'bg-danger-bg text-danger' : 'bg-brand-soft text-positive')}>{label}</span>
  ) : <span className="text-xs text-ink3">—</span>;

  return (
    <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <Icon name="receipt" size={18} className="text-ink2" />
          <h3 className="font-semibold text-md-plus text-ink">Factures clients</h3>
          <span className="text-xs text-ink3">{items.length} facture{items.length > 1 ? 's' : ''}</span>
        </div>
        <Button variant="outline" size="xs" onClick={() => setModal('add')}><Icon name="plus" size={14} />Ajouter</Button>
      </div>
      <div className="overflow-x-auto">
        <div className="gap-2 px-5 py-2 border-b border-border-subtle min-w-[860px]" style={{ display: 'grid', gridTemplateColumns: baseCols }}>
          {baseHead.map((h, i) => <span key={i} className={cn('font-medium text-xs-plus text-ink3 uppercase tracking-wide', i >= numFrom && i < baseHead.length - 1 ? 'text-right' : 'text-left')}>{h}</span>)}
        </div>
        {items.map((f) => (
          <div key={f.id} className={cn('items-center gap-2 px-5 py-2.5 border-b border-border-subtle min-w-[860px]', f.avoir && 'bg-avoir-bg')} style={{ display: 'grid', gridTemplateColumns: baseCols }}>
            <span className="font-medium text-base text-ink">{f.num}</span>
            <span className="text-base leading-tight text-ink2 overflow-hidden text-ellipsis whitespace-nowrap">{f.libelle}</span>
            <span className="text-base text-ink2">{f.client}</span>
            <span className="text-sm-plus text-ink2">{f.date}</span>
            <span className="text-sm-plus text-ink3">{f.echeance || '—'}</span>
            <span className="num font-medium text-base text-ink text-right">{eur2(f.ht)}</span>
            <span className="num text-sm-plus text-ink2 text-right">{eur2(f.ht * f.tva / 100)}</span>
            <span className="num font-semibold text-base text-ink text-right">{eur2(f.ht * (1 + f.tva / 100))}</span>
            {pill(f.avoir, 'Avoir', 'red')}
            {hasPd && pill(f.pd, 'PD', 'green')}
            <span className="flex justify-end gap-2.5 text-ink3">
              <button type="button" aria-label="Modifier" className="cursor-pointer bg-transparent border-none p-0 text-inherit" onClick={() => setModal(f.id)}><Icon name="pencil" size={14} /></button>
              {deleting === f.id ? (
                <span className="flex gap-1.5">
                  <button type="button" onClick={() => handleDelete(f.id)} className="cursor-pointer text-danger font-semibold text-xs bg-transparent border-none p-0">Oui</button>
                  <button type="button" onClick={() => setDeleting(null)} className="cursor-pointer font-medium text-xs bg-transparent border-none p-0 text-ink3">Non</button>
                </span>
              ) : (
                <button type="button" aria-label="Supprimer" className="cursor-pointer bg-transparent border-none p-0 text-inherit" onClick={() => setDeleting(f.id)}><Icon name="trash-2" size={14} /></button>
              )}
            </span>
          </div>
        ))}
        {items.length === 0 && (
          <div className="py-8 px-5 flex justify-center text-ink3 text-base">Aucune facture.</div>
        )}
      </div>
      {items.length > 0 && (
        <div className="items-center gap-2 px-5 py-2.5 bg-surface-sunken min-w-[860px]" style={{ display: 'grid', gridTemplateColumns: baseCols }}>
          <span className="font-semibold text-base text-ink">Total</span>
          <span /><span /><span /><span />
          <span className="num font-semibold text-base text-ink text-right">{eur2(items.reduce((s, f) => s + (f.avoir ? -f.ht : f.ht), 0))}</span>
          <span className="num font-medium text-sm-plus text-ink2 text-right">{eur2(items.reduce((s, f) => s + (f.avoir ? -1 : 1) * f.ht * f.tva / 100, 0))}</span>
          <span className="num font-bold text-base text-ink text-right">{eur2(items.reduce((s, f) => s + (f.avoir ? -1 : 1) * f.ht * (1 + f.tva / 100), 0))}</span>
          <span />{hasPd && <span />}<span />
        </div>
      )}
      {modal && <FactureClientModal initial={editItem || undefined} isEdit={modal !== 'add'} onSave={handleSave} onCancel={() => setModal(null)} affaireClient={affaireClient} />}
    </div>
  );
}

export default function LiveFacturation({ fact, setFact, st, setST, dep, setDep, toast, affaireClient }) {
  return (
    <div className="flex flex-col gap-4">
      <FacturesClientsTable items={fact} setItems={setFact} toast={toast} affaireClient={affaireClient} />
      <LiveFactTable title="Sous-traitance" icon="package"
        cols={{ tmpl: '96px 1.3fr 100px 70px 100px 64px', head: ['N°', 'Fournisseur', 'HT', 'TVA', 'TTC'], numFrom: 2 }}
        items={st} setItems={setST} toast={toast}
        fields={[{ k: 'num', label: 'N° facture', ph: 'ST-…' }, { k: 'four', label: 'Fournisseur', ph: 'Fournisseur' }, { k: 'ht', label: 'HT (€)', ph: '0' }, { k: 'tva', label: 'TVA (%)', ph: '20' }]}
        renderRow={(x) => [x.num, x.four, eur2(x.ht), x.tva + ' %', eur2(x.ht * (1 + x.tva / 100))]}
      />
      <LiveFactTable title="Dépenses directes" icon="wallet"
        cols={{ tmpl: '1.3fr 100px 70px 100px 64px', head: ['Libellé', 'HT', 'TVA', 'TTC'], numFrom: 1 }}
        items={dep} setItems={setDep} toast={toast}
        fields={[{ k: 'lib', label: 'Libellé', ph: 'Description' }, { k: 'ht', label: 'HT (€)', ph: '0' }, { k: 'tva', label: 'TVA (%)', ph: '20' }]}
        renderRow={(x) => [x.lib, eur2(x.ht), x.tva + ' %', eur2(x.ht * (1 + x.tva / 100))]}
      />
    </div>
  );
}
