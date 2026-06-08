import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { T } from '../data/theme';
import { FG_BY_TYPE } from '../data/constants';

const inp = () => ({ height: 38, padding: '0 12px', borderRadius: T.rMd, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `400 14px/1 ${T.font}`, color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' });

function Field({ label, req, hint, error, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 7, minWidth: 0 }}>
      <span style={{ font: `500 13px/1 ${T.font}`, color: T.ink2 }}>{label}{req && <span style={{ color: '#d64a40' }}> *</span>}</span>
      {children}
      {error ? <span style={{ font: `500 12px/1.3 ${T.font}`, color: '#d64a40' }}>Champ obligatoire.</span> : hint && <span style={{ font: `400 12px/1.4 ${T.font}`, color: T.ink3 }}>{hint}</span>}
    </label>
  );
}

function TextInput({ placeholder, icon, value, onChange, error }) {
  const [f, setF] = useState(false);
  const bc = error ? '#d64a40' : (f ? T.accent : T.borderInput);
  return (
    <span style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      {icon && <span style={{ position: 'absolute', left: 11, color: T.ink3, display: 'inline-flex' }}><Icon name={icon} size={15} /></span>}
      <input placeholder={placeholder} value={value} onChange={(e) => onChange && onChange(e.target.value)} onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{ ...inp(), paddingLeft: icon ? 34 : 12, borderColor: bc, boxShadow: f && !error ? `0 0 0 3px ${T.accentSoft}` : 'none' }} />
    </span>
  );
}

function Select({ value, onChange, options, error }) {
  const [f, setF] = useState(false);
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setF(true)} onBlur={() => setF(false)}
      style={{ ...inp(), appearance: 'none', cursor: 'pointer', borderColor: error ? '#d64a40' : (f ? T.accent : T.borderInput), backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}>
      {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
    </select>
  );
}

function Eyebrow({ children }) {
  return <div style={{ font: `600 11px/1 ${T.font}`, letterSpacing: '0.05em', textTransform: 'uppercase', color: T.eyebrow, marginBottom: 14 }}>{children}</div>;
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
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 70, zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 720, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 120px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h2 style={{ font: `600 18px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>Nouvelle affaire</h2>
          <span onClick={onClose} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: 24, overflowY: 'auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <section>
              <Eyebrow>Informations essentielles</Eyebrow>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Nom de l'affaire" req error={errors.nom}><TextInput placeholder="Ex. Réaménagement Siège — Lot CVC" value={data.nom} onChange={(v) => set('nom', v)} error={errors.nom} /></Field>
                <Field label="Client" req error={errors.client}><TextInput placeholder="Rechercher ou saisir un client" icon="search" value={data.client} onChange={(v) => set('client', v)} error={errors.client} /></Field>
                <Field label="Type de mission" req error={errors.type} hint="Conditionne le taux de frais généraux appliqué au calcul de la marge.">
                  <Select value={data.type} onChange={(v) => set('type', v)} error={errors.type} options={[{ v: '', l: '— Sélectionner —' }, ...Object.keys(FG_BY_TYPE).map((k) => ({ v: k, l: k }))]} />
                </Field>
                {data.type && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 13px', borderRadius: T.rMd, background: T.accentSoft, border: `1px solid ${T.accent}33` }}>
                    <span style={{ display: 'inline-flex', color: T.accentText }}><Icon name="info" size={15} /></span>
                    <span style={{ font: `400 13px/1.4 ${T.font}`, color: T.accentText }}>Taux de frais généraux pour « {data.type} » : <strong>{fg} %</strong></span>
                  </div>
                )}
              </div>
            </section>
            <section>
              <Eyebrow>Contexte</Eyebrow>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <Field label="Agence" req error={errors.agence}><Select value={data.agence} onChange={(v) => set('agence', v)} error={errors.agence} options={[{ v: 'Lyon', l: 'Agence Lyon' }, { v: 'Villeurbanne', l: 'Agence Villeurbanne' }, { v: 'Grenoble', l: 'Agence Grenoble' }]} /></Field>
                <Field label="Statut initial"><Select value={data.statut} onChange={(v) => set('statut', v)} options={[{ v: 'En cours', l: 'En cours' }, { v: 'En attente', l: 'En attente' }, { v: 'Devis', l: 'Devis' }]} /></Field>
              </div>
            </section>
            <section>
              <Eyebrow>Devis — optionnel</Eyebrow>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <Field label="Montant du devis" hint="Nécessaire au calcul du « reste à facturer »."><TextInput placeholder="0,00 €" value={data.devis} onChange={(v) => set('devis', v)} /></Field>
                <Field label="Ou rattacher un devis existant"><TextInput placeholder="Rechercher un devis…" icon="search" value={data.devisRef} onChange={(v) => set('devisRef', v)} /></Field>
              </div>
            </section>
          </div>
        </div>
        <div style={{ padding: '16px 24px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <button onClick={onClose} style={{ height: 38, padding: '0 16px', borderRadius: T.rMd, cursor: 'pointer', background: T.cardBg, color: T.ink2, border: `1px solid ${T.borderInput}`, font: `500 14px/1 ${T.font}` }}>Annuler</button>
          <button onClick={handleCreate} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 18px', borderRadius: T.rMd, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}`, font: `600 14px/1 ${T.font}` }}><Icon name="check" size={16} />Créer l'affaire</button>
        </div>
      </div>
    </div>
  );
}
