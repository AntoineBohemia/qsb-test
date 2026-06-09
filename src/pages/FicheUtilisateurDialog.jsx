import { useState } from 'react';
import Icon from '../components/Icon';
import { Dialog, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/select';
import { Field, Eyebrow } from '@/components/ui/field';
import { cn } from '@/lib/utils';

export default function FicheUtilisateurDialog({ user, onClose }) {
  const isEdit = !!user;
  const [data, setData] = useState(isEdit
    ? { nom: user.nom, prenom: user.prenom, email: user.email, agence: user.agence, role: user.role, taux: String(user.taux) }
    : { nom: '', prenom: '', email: '', agence: '', role: '', taux: '' });
  const [errors, setErrors] = useState({});
  const [actif, setActif] = useState(isEdit ? user.actif : true);
  const [confirmDisable, setConfirmDisable] = useState(false);
  const set = (k, v) => { setData((d) => ({ ...d, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: null } : e)); };

  const validate = () => {
    const e = {};
    if (!data.nom) e.nom = 'Champ obligatoire.';
    if (!data.prenom) e.prenom = 'Champ obligatoire.';
    if (!data.email) e.email = 'Champ obligatoire.';
    if (!data.agence) e.agence = 'Champ obligatoire.';
    if (!data.role) e.role = 'Champ obligatoire.';
    if (!data.taux) e.taux = 'Champ obligatoire.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[680px]">
        <DialogHeader onClose>
          <DialogTitle>{isEdit ? `${data.prenom} ${data.nom}` : 'Nouvel utilisateur'}</DialogTitle>
        </DialogHeader>
        {isEdit && !actif && (
          <div className="flex items-center gap-[10px] px-6 py-3 bg-danger-bg border-b border-border-subtle">
            <Icon name="info" size={15} color="#d64a40" />
            <span className="font-medium text-[13px] leading-none font-sans text-danger flex-1">Compte inactif — les accès sont révoqués.</span>
            <Button variant="outline" size="xs" onClick={() => setActif(true)}>Réactiver</Button>
          </div>
        )}
        <DialogBody>
          <div className="flex flex-col gap-[26px]">
            <section>
              <Eyebrow>Identité</Eyebrow>
              <div className="grid grid-cols-2 gap-[18px]">
                <Field label="Nom" req error={errors.nom}>
                  <Input value={data.nom} onChange={(e) => set('nom', e.target.value)} placeholder="Nom" className={errors.nom ? 'border-danger' : ''} />
                </Field>
                <Field label="Prénom" req error={errors.prenom}>
                  <Input value={data.prenom} onChange={(e) => set('prenom', e.target.value)} placeholder="Prénom" className={errors.prenom ? 'border-danger' : ''} />
                </Field>
              </div>
              <div className="mt-[18px]">
                <Field label="Email" req error={errors.email}>
                  <Input type="email" value={data.email} onChange={(e) => set('email', e.target.value)} placeholder="email@qsb.fr" className={errors.email ? 'border-danger' : ''} />
                </Field>
              </div>
            </section>
            <section>
              <Eyebrow>Rattachement et accès</Eyebrow>
              <div className="grid grid-cols-2 gap-[18px]">
                <Field label="Agence" req error={errors.agence}>
                  <NativeSelect value={data.agence} onChange={(e) => set('agence', e.target.value)} className={errors.agence ? 'border-danger' : ''}>
                    <option value="">— Sélectionner —</option>
                    <option value="Lyon">Lyon</option>
                    <option value="Villeurbanne">Villeurbanne</option>
                    <option value="Grenoble">Grenoble</option>
                  </NativeSelect>
                </Field>
                <Field label="Rôle" req error={errors.role}>
                  <NativeSelect value={data.role} onChange={(e) => set('role', e.target.value)} className={errors.role ? 'border-danger' : ''}>
                    <option value="">— Sélectionner —</option>
                    <option value="Utilisateur">Utilisateur</option>
                    <option value="Administrateur">Administrateur</option>
                    <option value="Super administrateur">Super administrateur</option>
                  </NativeSelect>
                </Field>
              </div>
              <div className="mt-[18px]">
                <Field label="Taux horaire annuel" req error={errors.taux} hint="En €/h">
                  <div className="relative flex items-center">
                    <Input value={data.taux} onChange={(e) => set('taux', e.target.value)} placeholder="0" className={cn('pr-11', errors.taux ? 'border-danger' : '')} />
                    <span className="absolute right-3 font-medium text-[13px] leading-none font-sans text-ink3">€/h</span>
                  </div>
                </Field>
              </div>
            </section>
          </div>
        </DialogBody>
        <DialogFooter>
          {isEdit && actif && !confirmDisable && (
            <Button variant="destructive" size="sm" onClick={() => setConfirmDisable(true)}>Désactiver le compte</Button>
          )}
          {isEdit && actif && confirmDisable && (
            <div className="flex items-center gap-2">
              <span className="font-normal text-xs leading-[1.3] font-sans text-danger">Confirmer ?</span>
              <Button variant="destructive-fill" size="xs" onClick={() => { setActif(false); setConfirmDisable(false); }}>Oui</Button>
              <Button variant="outline" size="xs" onClick={() => setConfirmDisable(false)}>Non</Button>
            </div>
          )}
          {isEdit && !actif && (
            <Button variant="outline" size="sm" className="border-brand text-positive" onClick={() => setActif(true)}>Réactiver</Button>
          )}
          <div className="flex-1" />
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Annuler</Button>
            <Button onClick={() => { if (validate()) onClose(); }}><Icon name="check" size={16} />Enregistrer</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
