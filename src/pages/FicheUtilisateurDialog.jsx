import { useState } from 'react';
import Icon from '../components/Icon';
import { T } from '../data/theme';

const inp = () => ({ height: 38, padding: '0 12px', borderRadius: T.rMd, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `400 14px/1 ${T.font}`, color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' });

function Field({ label, req, error, hint, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 7, minWidth: 0 }}>
      <span style={{ font: `500 13px/1 ${T.font}`, color: T.ink2 }}>{label}{req && <span style={{ color: '#d64a40' }}> *</span>}</span>
      {children}
      {error ? <span style={{ font: `500 12px/1.3 ${T.font}`, color: '#d64a40' }}>{error}</span> : hint && <span style={{ font: `400 12px/1.4 ${T.font}`, color: T.ink3 }}>{hint}</span>}
    </label>
  );
}

function FInput({ value, onChange, placeholder, error, suffix, type }) {
  const [f, setF] = useState(false);
  const bc = error ? '#d64a40' : (f ? T.accent : T.borderInput);
  return (
    <span style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input type={type || 'text'} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{ ...inp(), paddingRight: suffix ? 44 : 12, borderColor: bc, boxShadow: f && !error ? `0 0 0 3px ${T.accentSoft}` : 'none' }} />
      {suffix && <span style={{ position: 'absolute', right: 12, font: `500 13px/1 ${T.font}`, color: T.ink3 }}>{suffix}</span>}
    </span>
  );
}

function FSelect({ value, onChange, options, error }) {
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
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 70, zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 680, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 120px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h2 style={{ font: `600 18px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>{isEdit ? `${data.prenom} ${data.nom}` : 'Nouvel utilisateur'}</h2>
          <span onClick={onClose} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        {isEdit && !actif && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 24px', background: '#fef2f2', borderBottom: `1px solid ${T.borderSubtle}` }}>
            <Icon name="info" size={15} color="#d64a40" />
            <span style={{ font: `500 13px/1 ${T.font}`, color: '#d64a40', flex: 1 }}>Compte inactif — les accès sont révoqués.</span>
            <button onClick={() => setActif(true)} style={{ height: 30, padding: '0 12px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 12px/1 ${T.font}`, color: T.ink, cursor: 'pointer' }}>Réactiver</button>
          </div>
        )}
        <div style={{ padding: 24, overflowY: 'auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <section>
              <Eyebrow>Identité</Eyebrow>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <Field label="Nom" req error={errors.nom}><FInput value={data.nom} onChange={(v) => set('nom', v)} placeholder="Nom" error={errors.nom} /></Field>
                <Field label="Prénom" req error={errors.prenom}><FInput value={data.prenom} onChange={(v) => set('prenom', v)} placeholder="Prénom" error={errors.prenom} /></Field>
              </div>
              <div style={{ marginTop: 18 }}>
                <Field label="Email" req error={errors.email}><FInput value={data.email} onChange={(v) => set('email', v)} placeholder="email@qsb.fr" error={errors.email} type="email" /></Field>
              </div>
            </section>
            <section>
              <Eyebrow>Rattachement et accès</Eyebrow>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <Field label="Agence" req error={errors.agence}><FSelect value={data.agence} onChange={(v) => set('agence', v)} error={errors.agence} options={[{ v: '', l: '— Sélectionner —' }, { v: 'Lyon', l: 'Lyon' }, { v: 'Villeurbanne', l: 'Villeurbanne' }, { v: 'Grenoble', l: 'Grenoble' }]} /></Field>
                <Field label="Rôle" req error={errors.role}><FSelect value={data.role} onChange={(v) => set('role', v)} error={errors.role} options={[{ v: '', l: '— Sélectionner —' }, { v: 'Utilisateur', l: 'Utilisateur' }, { v: 'Administrateur', l: 'Administrateur' }, { v: 'Super administrateur', l: 'Super administrateur' }]} /></Field>
              </div>
              <div style={{ marginTop: 18 }}>
                <Field label="Taux horaire annuel" req error={errors.taux} hint="En €/h"><FInput value={data.taux} onChange={(v) => set('taux', v)} placeholder="0" suffix="€/h" error={errors.taux} /></Field>
              </div>
            </section>
          </div>
        </div>
        <div style={{ padding: '16px 24px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken, display: 'flex', alignItems: 'center' }}>
          {isEdit && actif && !confirmDisable && (
            <button onClick={() => setConfirmDisable(true)} style={{ height: 34, padding: '0 14px', borderRadius: T.rSm, border: '1px solid #d64a40', background: 'transparent', font: `500 13px/1 ${T.font}`, color: '#d64a40', cursor: 'pointer' }}>Désactiver le compte</button>
          )}
          {isEdit && actif && confirmDisable && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ font: `400 12px/1.3 ${T.font}`, color: '#d64a40' }}>Confirmer ?</span>
              <button onClick={() => { setActif(false); setConfirmDisable(false); }} style={{ height: 30, padding: '0 10px', borderRadius: T.rSm, border: '1px solid #d64a40', background: '#d64a40', color: '#fff', font: `500 12px/1 ${T.font}`, cursor: 'pointer' }}>Oui</button>
              <button onClick={() => setConfirmDisable(false)} style={{ height: 30, padding: '0 10px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 12px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}>Non</button>
            </div>
          )}
          {isEdit && !actif && (
            <button onClick={() => setActif(true)} style={{ height: 34, padding: '0 14px', borderRadius: T.rSm, border: `1px solid ${T.accent}`, background: 'transparent', font: `500 13px/1 ${T.font}`, color: T.accentText, cursor: 'pointer' }}>Réactiver</button>
          )}
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={{ height: 38, padding: '0 16px', borderRadius: T.rMd, cursor: 'pointer', background: T.cardBg, color: T.ink2, border: `1px solid ${T.borderInput}`, font: `500 14px/1 ${T.font}` }}>Annuler</button>
            <button onClick={() => { if (validate()) onClose(); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 18px', borderRadius: T.rMd, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}`, font: `600 14px/1 ${T.font}` }}><Icon name="check" size={16} />Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  );
}
