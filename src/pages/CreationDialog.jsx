import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { Dialog, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/select';
import { Field, Eyebrow } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { FG_BY_TYPE } from '../data/constants';

function SearchInput({ placeholder, value, onChange, error }) {
  return (
    <div className="relative flex items-center">
      <span className="absolute left-[11px] text-ink3 inline-flex"><Icon name="search" size={15} /></span>
      <Input placeholder={placeholder} value={value} onChange={(e) => onChange && onChange(e.target.value)}
        className={cn('pl-[34px]', error && 'border-danger')} />
    </div>
  );
}

export default function CreationDialog({ onClose }) {
  const navigate = useNavigate();
  const [data, setData] = useState({ nom: '', client: '', type: '', statut: 'En cours', agence: 'Lyon', devis: '', devisRef: '' });
  const [errors, setErrors] = useState({});
  const set = (k, v) => { setData((d) => ({ ...d, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: false } : e)); };
  const validate = () => { const e = {}; ['nom', 'client', 'type', 'agence'].forEach((k) => { if (!data[k]) e[k] = true; }); setErrors(e); return Object.keys(e).length === 0; };
  const fg = FG_BY_TYPE[data.type];

  const handleCreate = () => {
    if (validate()) {
      navigate('/affaires/1?tab=phases');
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[720px] max-h-[calc(100vh-120px)]">
        <DialogHeader onClose>
          <DialogTitle>Nouvelle affaire</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex flex-col gap-[26px]">
            <section>
              <Eyebrow>Informations essentielles</Eyebrow>
              <div className="flex flex-col gap-[18px]">
                <Field label="Nom de l'affaire" req error={errors.nom && 'Champ obligatoire.'}>
                  <Input placeholder="Ex. Réaménagement Siège — Lot CVC" value={data.nom} onChange={(e) => set('nom', e.target.value)} className={errors.nom ? 'border-danger' : ''} />
                </Field>
                <Field label="Client" req error={errors.client && 'Champ obligatoire.'}>
                  <SearchInput placeholder="Rechercher ou saisir un client" value={data.client} onChange={(v) => set('client', v)} error={errors.client} />
                </Field>
                <Field label="Type de mission" req error={errors.type && 'Champ obligatoire.'} hint="Conditionne le taux de frais généraux appliqué au calcul de la marge.">
                  <NativeSelect value={data.type} onChange={(e) => set('type', e.target.value)} className={errors.type ? 'border-danger' : ''}>
                    <option value="">— Sélectionner —</option>
                    {Object.keys(FG_BY_TYPE).map((k) => <option key={k} value={k}>{k}</option>)}
                  </NativeSelect>
                </Field>
                {data.type && (
                  <div className="flex items-center gap-[10px] px-[13px] py-[10px] rounded-md bg-brand-soft border border-brand/20">
                    <span className="inline-flex text-positive"><Icon name="info" size={15} /></span>
                    <span className="font-normal text-[13px] leading-[1.4] font-sans text-positive">Taux de frais généraux pour « {data.type} » : <strong>{fg} %</strong></span>
                  </div>
                )}
              </div>
            </section>
            <section>
              <Eyebrow>Contexte</Eyebrow>
              <div className="grid grid-cols-2 gap-[18px]">
                <Field label="Agence" req error={errors.agence && 'Champ obligatoire.'}>
                  <NativeSelect value={data.agence} onChange={(e) => set('agence', e.target.value)} className={errors.agence ? 'border-danger' : ''}>
                    <option value="Lyon">Agence Lyon</option>
                    <option value="Villeurbanne">Agence Villeurbanne</option>
                    <option value="Grenoble">Agence Grenoble</option>
                  </NativeSelect>
                </Field>
                <Field label="Statut initial">
                  <NativeSelect value={data.statut} onChange={(e) => set('statut', e.target.value)}>
                    <option value="En cours">En cours</option>
                    <option value="En attente">En attente</option>
                    <option value="Devis">Devis</option>
                  </NativeSelect>
                </Field>
              </div>
            </section>
            <section>
              <Eyebrow>Devis — optionnel</Eyebrow>
              <div className="grid grid-cols-2 gap-[18px]">
                <Field label="Montant du devis" hint="Nécessaire au calcul du « reste à facturer ».">
                  <Input placeholder="0,00 €" value={data.devis} onChange={(e) => set('devis', e.target.value)} />
                </Field>
                <Field label="Ou rattacher un devis existant">
                  <SearchInput placeholder="Rechercher un devis…" value={data.devisRef} onChange={(v) => set('devisRef', v)} />
                </Field>
              </div>
            </section>
          </div>
        </DialogBody>
        <DialogFooter className="justify-between">
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleCreate}><Icon name="check" size={16} />Créer l'affaire</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
