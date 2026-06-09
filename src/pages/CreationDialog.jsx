import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { cn } from '../lib/utils';
import { FG_BY_TYPE } from '../data/constants';

const chevronSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")";

function Field({ label, req, hint, error, children }) {
  return (
    <label className="flex flex-col gap-[7px] min-w-0">
      <span className="font-medium text-[13px] leading-none font-sans text-ink2">{label}{req && <span className="text-danger"> *</span>}</span>
      {children}
      {error ? <span className="font-medium text-xs leading-[1.3] font-sans text-danger">Champ obligatoire.</span> : hint && <span className="font-normal text-xs leading-[1.4] font-sans text-ink3">{hint}</span>}
    </label>
  );
}

function TextInput({ placeholder, icon, value, onChange, error }) {
  const [f, setF] = useState(false);
  return (
    <span className="relative flex items-center">
      {icon && <span className="absolute left-[11px] text-ink3 inline-flex"><Icon name={icon} size={15} /></span>}
      <input placeholder={placeholder} value={value} onChange={(e) => onChange && onChange(e.target.value)} onFocus={() => setF(true)} onBlur={() => setF(false)}
        className={cn(
          'h-[38px] w-full box-border rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border',
          icon ? 'pl-[34px] pr-3' : 'px-3',
          error ? 'border-danger' : f ? 'border-brand shadow-[0_0_0_3px_var(--brand-soft-bg)]' : 'border-border-input',
        )} />
    </span>
  );
}

function Select({ value, onChange, options, error }) {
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
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-start justify-center pt-[70px] z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[720px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden flex flex-col max-h-[calc(100vh-120px)]">
        <div className="flex items-center gap-3 px-6 py-[18px] border-b border-border-subtle">
          <h2 className="font-semibold text-lg leading-[1.2] font-sans text-ink flex-1">Nouvelle affaire</h2>
          <span onClick={onClose} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="p-6 overflow-y-auto">
          <div className="flex flex-col gap-[26px]">
            <section>
              <Eyebrow>Informations essentielles</Eyebrow>
              <div className="flex flex-col gap-[18px]">
                <Field label="Nom de l'affaire" req error={errors.nom}><TextInput placeholder="Ex. Réaménagement Siège — Lot CVC" value={data.nom} onChange={(v) => set('nom', v)} error={errors.nom} /></Field>
                <Field label="Client" req error={errors.client}><TextInput placeholder="Rechercher ou saisir un client" icon="search" value={data.client} onChange={(v) => set('client', v)} error={errors.client} /></Field>
                <Field label="Type de mission" req error={errors.type} hint="Conditionne le taux de frais généraux appliqué au calcul de la marge.">
                  <Select value={data.type} onChange={(v) => set('type', v)} error={errors.type} options={[{ v: '', l: '— Sélectionner —' }, ...Object.keys(FG_BY_TYPE).map((k) => ({ v: k, l: k }))]} />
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
                <Field label="Agence" req error={errors.agence}><Select value={data.agence} onChange={(v) => set('agence', v)} error={errors.agence} options={[{ v: 'Lyon', l: 'Agence Lyon' }, { v: 'Villeurbanne', l: 'Agence Villeurbanne' }, { v: 'Grenoble', l: 'Agence Grenoble' }]} /></Field>
                <Field label="Statut initial"><Select value={data.statut} onChange={(v) => set('statut', v)} options={[{ v: 'En cours', l: 'En cours' }, { v: 'En attente', l: 'En attente' }, { v: 'Devis', l: 'Devis' }]} /></Field>
              </div>
            </section>
            <section>
              <Eyebrow>Devis — optionnel</Eyebrow>
              <div className="grid grid-cols-2 gap-[18px]">
                <Field label="Montant du devis" hint="Nécessaire au calcul du « reste à facturer »."><TextInput placeholder="0,00 €" value={data.devis} onChange={(v) => set('devis', v)} /></Field>
                <Field label="Ou rattacher un devis existant"><TextInput placeholder="Rechercher un devis…" icon="search" value={data.devisRef} onChange={(v) => set('devisRef', v)} /></Field>
              </div>
            </section>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border-subtle bg-surface-sunken flex items-center justify-between gap-3">
          <button onClick={onClose} className="h-[38px] px-4 rounded-md cursor-pointer bg-surface-card text-ink2 border border-border-input font-medium text-sm leading-none font-sans">Annuler</button>
          <button onClick={handleCreate} className="inline-flex items-center gap-2 h-[38px] px-[18px] rounded-md cursor-pointer bg-brand text-on-brand border border-brand font-semibold text-sm leading-none font-sans"><Icon name="check" size={16} />Créer l'affaire</button>
        </div>
      </div>
    </div>
  );
}
