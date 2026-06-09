import { useState } from 'react';
import Icon from '../../components/Icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { NativeSelect } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Field, Eyebrow } from '@/components/ui/field';

export default function AffaireEditDialog({ affaire, onClose, onSave }) {
  const [d, setD] = useState({ ...affaire });
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[600px]">
        <DialogHeader onClose>
          <DialogTitle>Modifier l'affaire</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4_5 max-h-[calc(100vh-240px)]">
          <Field label="Nom de l'affaire"><Input value={d.nom} onChange={(e) => set('nom', e.target.value)} /></Field>
          <Field label="Client"><Input value={d.client} onChange={(e) => set('client', e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-4_5">
            <Field label="Statut"><NativeSelect value={d.statut} onChange={(e) => set('statut', e.target.value)}>{['En cours', 'En attente', 'Terminée', 'Clôturée', 'Soldée'].map((s) => <option key={s}>{s}</option>)}</NativeSelect></Field>
            <Field label="Agence"><NativeSelect value={d.agence} onChange={(e) => set('agence', e.target.value)}>{['Agence Lyon', 'Agence Villeurbanne', 'Agence Grenoble'].map((s) => <option key={s}>{s}</option>)}</NativeSelect></Field>
          </div>
          <div className="grid grid-cols-2 gap-4_5">
            <Field label="Chargé d'affaires"><Input value={d.charge || ''} onChange={(e) => set('charge', e.target.value)} /></Field>
            <Field label="Avancement (%)"><Input value={d.avancement ?? ''} onChange={(e) => set('avancement', e.target.value.replace(/[^0-9]/g, '').slice(0, 3))} /></Field>
          </div>
          <Separator />
          <Eyebrow>Informations générales</Eyebrow>
          <div className="grid grid-cols-2 gap-4_5">
            <Field label="Date d'ouverture"><Input type="date" value={d.dateOuv || ''} onChange={(e) => set('dateOuv', e.target.value)} /></Field>
            <Field label="Fin d'études / Solde"><Input type="date" value={d.finEtudes || ''} onChange={(e) => set('finEtudes', e.target.value)} /></Field>
            <Field label="Type de bâtiment"><Input value={d.typeBat || ''} onChange={(e) => set('typeBat', e.target.value)} /></Field>
            <Field label="Architecte"><Input value={d.architecte || ''} onChange={(e) => set('architecte', e.target.value)} /></Field>
          </div>
          <Field label="Description"><textarea value={d.description || ''} onChange={(e) => set('description', e.target.value)} rows={3} className="w-full box-border px-3 py-2.5 rounded-md text-md leading-normal text-ink outline-none bg-surface-card border border-border-input resize-y" /></Field>
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md bg-zinc-100">
            <Icon name="shield" size={14} className="text-ink3" />
            <span className="text-sm-plus leading-snug text-ink3">Type de mission : <strong>{d.type}</strong> — verrouillé car des saisies existent.</span>
          </div>
        </DialogBody>
        <DialogFooter className="justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={() => onSave(d)}><Icon name="check" size={16} />Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
