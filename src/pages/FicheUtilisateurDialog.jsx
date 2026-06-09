import { useState } from 'react';
import Icon from '../components/Icon';
import { cn } from '../lib/utils';

const chevronSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")";

function Field({ label, req, error, hint, children }) {
  return (
    <label className="flex flex-col gap-[7px] min-w-0">
      <span className="font-medium text-[13px] leading-none font-sans text-ink2">{label}{req && <span className="text-danger"> *</span>}</span>
      {children}
      {error ? <span className="font-medium text-xs leading-[1.3] font-sans text-danger">{error}</span> : hint && <span className="font-normal text-xs leading-[1.4] font-sans text-ink3">{hint}</span>}
    </label>
  );
}

function FInput({ value, onChange, placeholder, error, suffix, type }) {
  const [f, setF] = useState(false);
  return (
    <span className="relative flex items-center">
      <input type={type || 'text'} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onFocus={() => setF(true)} onBlur={() => setF(false)}
        className={cn(
          'h-[38px] w-full box-border rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border',
          suffix ? 'pl-3 pr-11' : 'px-3',
          error ? 'border-danger' : f ? 'border-brand shadow-[0_0_0_3px_var(--brand-soft-bg)]' : 'border-border-input',
        )} />
      {suffix && <span className="absolute right-3 font-medium text-[13px] leading-none font-sans text-ink3">{suffix}</span>}
    </span>
  );
}

function FSelect({ value, onChange, options, error }) {
  const [f, setF] = useState(false);
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setF(true)} onBlur={() => setF(false)}
      className={cn(
        'h-[38px] w-full box-border px-3 rounded-md appearance-none cursor-pointer font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border bg-no-repeat',
        error ? 'border-danger' : f ? 'border-brand' : 'border-border-input',
      )}
      style={{ backgroundImage: chevronSvg, backgroundPosition: 'right 12px center' }}>
      {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
    </select>
  );
}

function Eyebrow({ children }) {
  return <div className="font-semibold text-[11px] leading-none font-sans tracking-[0.05em] uppercase text-eyebrow mb-[14px]">{children}</div>;
}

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
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-start justify-center pt-[70px] z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[680px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden flex flex-col max-h-[calc(100vh-120px)]">
        <div className="flex items-center gap-3 px-6 py-[18px] border-b border-border-subtle">
          <h2 className="font-semibold text-lg leading-[1.2] font-sans text-ink flex-1">{isEdit ? `${data.prenom} ${data.nom}` : 'Nouvel utilisateur'}</h2>
          <span onClick={onClose} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        {isEdit && !actif && (
          <div className="flex items-center gap-[10px] px-6 py-3 bg-danger-bg border-b border-border-subtle">
            <Icon name="info" size={15} color="#d64a40" />
            <span className="font-medium text-[13px] leading-none font-sans text-danger flex-1">Compte inactif — les accès sont révoqués.</span>
            <button onClick={() => setActif(true)} className="h-[30px] px-3 rounded-sm border border-border-input bg-surface-card font-medium text-xs leading-none font-sans text-ink cursor-pointer">Réactiver</button>
          </div>
        )}
        <div className="p-6 overflow-y-auto">
          <div className="flex flex-col gap-[26px]">
            <section>
              <Eyebrow>Identité</Eyebrow>
              <div className="grid grid-cols-2 gap-[18px]">
                <Field label="Nom" req error={errors.nom}><FInput value={data.nom} onChange={(v) => set('nom', v)} placeholder="Nom" error={errors.nom} /></Field>
                <Field label="Prénom" req error={errors.prenom}><FInput value={data.prenom} onChange={(v) => set('prenom', v)} placeholder="Prénom" error={errors.prenom} /></Field>
              </div>
              <div className="mt-[18px]">
                <Field label="Email" req error={errors.email}><FInput value={data.email} onChange={(v) => set('email', v)} placeholder="email@qsb.fr" error={errors.email} type="email" /></Field>
              </div>
            </section>
            <section>
              <Eyebrow>Rattachement et accès</Eyebrow>
              <div className="grid grid-cols-2 gap-[18px]">
                <Field label="Agence" req error={errors.agence}><FSelect value={data.agence} onChange={(v) => set('agence', v)} error={errors.agence} options={[{ v: '', l: '— Sélectionner —' }, { v: 'Lyon', l: 'Lyon' }, { v: 'Villeurbanne', l: 'Villeurbanne' }, { v: 'Grenoble', l: 'Grenoble' }]} /></Field>
                <Field label="Rôle" req error={errors.role}><FSelect value={data.role} onChange={(v) => set('role', v)} error={errors.role} options={[{ v: '', l: '— Sélectionner —' }, { v: 'Utilisateur', l: 'Utilisateur' }, { v: 'Administrateur', l: 'Administrateur' }, { v: 'Super administrateur', l: 'Super administrateur' }]} /></Field>
              </div>
              <div className="mt-[18px]">
                <Field label="Taux horaire annuel" req error={errors.taux} hint="En €/h"><FInput value={data.taux} onChange={(v) => set('taux', v)} placeholder="0" suffix="€/h" error={errors.taux} /></Field>
              </div>
            </section>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border-subtle bg-surface-sunken flex items-center">
          {isEdit && actif && !confirmDisable && (
            <button onClick={() => setConfirmDisable(true)} className="h-[34px] px-[14px] rounded-sm border border-danger bg-transparent font-medium text-[13px] leading-none font-sans text-danger cursor-pointer">Désactiver le compte</button>
          )}
          {isEdit && actif && confirmDisable && (
            <div className="flex items-center gap-2">
              <span className="font-normal text-xs leading-[1.3] font-sans text-danger">Confirmer ?</span>
              <button onClick={() => { setActif(false); setConfirmDisable(false); }} className="h-[30px] px-[10px] rounded-sm border border-danger bg-danger text-white font-medium text-xs leading-none font-sans cursor-pointer">Oui</button>
              <button onClick={() => setConfirmDisable(false)} className="h-[30px] px-[10px] rounded-sm border border-border-input bg-surface-card font-medium text-xs leading-none font-sans text-ink2 cursor-pointer">Non</button>
            </div>
          )}
          {isEdit && !actif && (
            <button onClick={() => setActif(true)} className="h-[34px] px-[14px] rounded-sm border border-brand bg-transparent font-medium text-[13px] leading-none font-sans text-positive cursor-pointer">Réactiver</button>
          )}
          <div className="flex-1" />
          <div className="flex gap-2">
            <button onClick={onClose} className="h-[38px] px-4 rounded-md cursor-pointer bg-surface-card text-ink2 border border-border-input font-medium text-sm leading-none font-sans">Annuler</button>
            <button onClick={() => { if (validate()) onClose(); }} className="inline-flex items-center gap-2 h-[38px] px-[18px] rounded-md cursor-pointer bg-brand text-on-brand border border-brand font-semibold text-sm leading-none font-sans"><Icon name="check" size={16} />Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  );
}
