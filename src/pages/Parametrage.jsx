import { useState, useRef } from 'react';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import { T } from '../data/theme';
import { RATES_BY_YEAR } from '../data/constants';

const CURRENT_YEAR = 2026;

const INIT_AGENCES = [
  { id: 1, nom: 'Agence Lyon', ville: 'Lyon', adresse: '14 rue de la République, 69001', responsable: 'É. Pratt', users: 6, affaires: 5 },
  { id: 2, nom: 'Agence Villeurbanne', ville: 'Villeurbanne', adresse: '22 rue Pasteur, 69100', responsable: 'T. Garnier', users: 2, affaires: 1 },
  { id: 3, nom: 'Agence Grenoble', ville: 'Grenoble', adresse: '15 bd Gambetta, 38000', responsable: 'T. Garnier', users: 1, affaires: 0 },
];

// ─── Shared ─────────────────────────────────────────────────────────
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{ position: 'fixed', bottom: 26, left: '50%', transform: 'translateX(-50%)', zIndex: 50, background: T.ink, color: '#fff', padding: '11px 18px', borderRadius: T.rMd, font: `500 13px/1 ${T.font}`, boxShadow: '0 8px 28px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', gap: 9 }}>
      <Icon name="check" size={15} />{msg}
    </div>
  );
}

function RateInput({ value, onChange }) {
  const [f, setF] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'flex', alignItems: 'center', maxWidth: 120 }}>
      <input value={value} inputMode="numeric" onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ''))} onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{ height: 36, width: '100%', padding: '0 30px 0 12px', borderRadius: T.rMd, border: `1px solid ${f ? T.accent : T.borderInput}`, background: T.cardBg, font: `500 14px/1 ${T.font}`, color: T.ink, outline: 'none', boxShadow: f ? `0 0 0 3px ${T.accentSoft}` : 'none', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }} />
      <span style={{ position: 'absolute', right: 12, font: `500 13px/1 ${T.font}`, color: T.ink3 }}>%</span>
    </span>
  );
}

const th = (label, align) => (
  <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3, textAlign: align || 'left', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</span>
);

// ─── Section Taux ───────────────────────────────────────────────────
function TauxSection({ fire, year }) {
  const readOnly = year !== CURRENT_YEAR;
  const [rows, setRows] = useState(RATES_BY_YEAR[CURRENT_YEAR].map((r) => ({ ...r })));
  const [orig] = useState(RATES_BY_YEAR[CURRENT_YEAR].map((r) => ({ ...r })));

  const changed = rows.some((r, i) => r.fg !== orig[i].fg || r.mission !== orig[i].mission);
  const changedTypes = rows.filter((r, i) => r.fg !== orig[i].fg || r.mission !== orig[i].mission).map((r) => r.type);

  const setRate = (i, k, v) => {
    const nr = rows.map((r) => ({ ...r }));
    nr[i][k] = parseInt(v) || 0;
    setRows(nr);
  };

  const displayRows = readOnly ? (RATES_BY_YEAR[year] || []) : rows;
  const PCOLS = 'minmax(220px,1.6fr) 150px 150px 120px';

  return (
    <>
      {changed && !readOnly && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', marginBottom: 16, background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: T.rMd }}>
          <Icon name="alert-triangle" size={18} color="#c2410c" />
          <span style={{ font: `400 13px/1.4 ${T.font}`, color: '#c2410c', flex: 1 }}>
            La modification des taux pour {changedTypes.map((t) => `« ${t} »`).join(', ')} recalculera la marge de toutes les affaires actives concernées.
          </span>
          <button onClick={() => setRows(orig.map((r) => ({ ...r })))} style={{ height: 32, padding: '0 12px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 12px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}>Annuler</button>
          <button onClick={() => fire('Taux enregistrés avec succès.')} style={{ height: 32, padding: '0 12px', borderRadius: T.rSm, border: `1px solid ${T.accent}`, background: T.accent, color: '#fff', font: `600 12px/1 ${T.font}`, cursor: 'pointer' }}>Confirmer</button>
        </div>
      )}

      <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: PCOLS, gap: 14, alignItems: 'center', padding: '11px 18px', background: T.sunken, borderBottom: `1px solid ${T.borderSubtle}` }}>
          {th('Type de mission')}{th('Frais généraux', 'right')}{th('Taux mission', 'right')}{th('Affaires', 'right')}
        </div>
        {displayRows.map((r, i) => (
          <div key={r.type} style={{ display: 'grid', gridTemplateColumns: PCOLS, gap: 14, alignItems: 'center', padding: '12px 18px', borderTop: i ? `1px solid ${T.borderSubtle}` : 'none' }}>
            <span style={{ font: `600 14px/1 ${T.font}`, color: T.ink }}>{r.type}</span>
            {readOnly
              ? <span className="num" style={{ font: `500 14px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{r.fg} %</span>
              : <RateInput value={r.fg} onChange={(v) => setRate(i, 'fg', v)} />}
            {readOnly
              ? <span className="num" style={{ font: `500 14px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{r.mission} %</span>
              : <RateInput value={r.mission} onChange={(v) => setRate(i, 'mission', v)} />}
            <span className="num" style={{ font: `400 13px/1 ${T.font}`, color: T.ink2, textAlign: 'right' }}>{r.used} affaire{r.used > 1 ? 's' : ''}</span>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── Section Agences ────────────────────────────────────────────────
function AgenceModal({ agence, onClose, onSave }) {
  const isEdit = !!agence;
  const [d, setD] = useState(agence || { nom: '', ville: '', adresse: '', responsable: '' });
  const [errors, setErrors] = useState({});
  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: null } : e)); };
  const validate = () => { const e = {}; if (!d.nom) e.nom = true; if (!d.ville) e.ville = true; setErrors(e); return Object.keys(e).length === 0; };

  const fi = { height: 38, padding: '0 12px', borderRadius: T.rMd, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `400 14px/1 ${T.font}`, color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' };
  const fl = { font: `500 12px/1 ${T.font}`, color: T.ink2, marginBottom: 7, display: 'block' };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 480, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 22px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h3 style={{ font: `600 16px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>{isEdit ? d.nom : 'Nouvelle agence'}</h3>
          <span onClick={onClose} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label><span style={fl}>Nom de l'agence <span style={{ color: '#d64a40' }}>*</span></span><input value={d.nom} onChange={(e) => set('nom', e.target.value)} placeholder="Ex. : Agence Lyon" style={{ ...fi, borderColor: errors.nom ? '#d64a40' : T.borderInput }} /></label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <label><span style={fl}>Ville <span style={{ color: '#d64a40' }}>*</span></span><input value={d.ville} onChange={(e) => set('ville', e.target.value)} style={{ ...fi, borderColor: errors.ville ? '#d64a40' : T.borderInput }} /></label>
            <label><span style={fl}>Responsable</span><input value={d.responsable} onChange={(e) => set('responsable', e.target.value)} style={fi} /></label>
          </div>
          <label><span style={fl}>Adresse</span><input value={d.adresse} onChange={(e) => set('adresse', e.target.value)} placeholder="Rue, code postal, ville" style={fi} /></label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '14px 22px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
          <button onClick={onClose} style={{ height: 36, padding: '0 14px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 13px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}>Annuler</button>
          <button onClick={() => { if (validate()) onSave(d); }} style={{ height: 36, padding: '0 14px', borderRadius: T.rSm, border: `1px solid ${T.accent}`, background: T.accent, font: `600 13px/1 ${T.font}`, color: '#fff', cursor: 'pointer' }}><Icon name="check" size={15} style={{ marginRight: 4 }} />Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function AgencesSection({ fire, modal, setModal }) {
  const [agences, setAgences] = useState(INIT_AGENCES);
  const [deleting, setDeleting] = useState(null);
  const nextId = useRef(agences.reduce((m, a) => Math.max(m, a.id), 0) + 1);

  const editAgence = modal && modal !== 'add' ? agences.find((a) => a.id === modal) : null;

  const handleSave = (d) => {
    if (modal === 'add') {
      setAgences([...agences, { ...d, id: nextId.current++, users: 0, affaires: 0 }]);
      fire('Agence créée.');
    } else {
      setAgences(agences.map((a) => a.id === modal ? { ...a, ...d } : a));
      fire('Agence modifiée.');
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    setAgences(agences.filter((a) => a.id !== id));
    setDeleting(null);
    fire('Agence supprimée.');
  };

  const ACOLS = 'minmax(180px,1.5fr) 100px 1fr 130px 90px 90px 64px';
  const hasData = (a) => a.users > 0 || a.affaires > 0;

  return (
    <>
      <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: ACOLS, gap: 14, alignItems: 'center', padding: '11px 18px', background: T.sunken, borderBottom: `1px solid ${T.borderSubtle}` }}>
          {th('Nom')}{th('Ville')}{th('Adresse')}{th('Responsable')}{th('Users', 'right')}{th('Affaires', 'right')}<span />
        </div>
        {agences.map((a, i) => (
          <div key={a.id} style={{ display: 'grid', gridTemplateColumns: ACOLS, gap: 14, alignItems: 'center', padding: '12px 18px', borderTop: i ? `1px solid ${T.borderSubtle}` : 'none' }}>
            <span style={{ font: `600 14px/1 ${T.font}`, color: T.ink }}>{a.nom}</span>
            <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{a.ville}</span>
            <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.adresse || '—'}</span>
            <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{a.responsable || '—'}</span>
            <span className="num" style={{ font: `500 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{a.users}</span>
            <span className="num" style={{ font: `500 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{a.affaires}</span>
            <span style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, color: T.ink3 }}>
              <span style={{ cursor: 'pointer' }} onClick={() => setModal(a.id)}><Icon name="pencil" size={14} /></span>
              {deleting === a.id ? (
                <span style={{ display: 'flex', gap: 6 }}>
                  <span onClick={() => handleDelete(a.id)} style={{ cursor: 'pointer', color: '#d64a40', font: `600 12px/1 ${T.font}` }}>Oui</span>
                  <span onClick={() => setDeleting(null)} style={{ cursor: 'pointer', font: `500 12px/1 ${T.font}` }}>Non</span>
                </span>
              ) : (
                <span
                  title={hasData(a) ? 'Impossible : des utilisateurs ou affaires sont rattachés' : 'Supprimer'}
                  onClick={hasData(a) ? undefined : () => setDeleting(a.id)}
                  style={{ cursor: hasData(a) ? 'not-allowed' : 'pointer', opacity: hasData(a) ? 0.35 : 1 }}>
                  <Icon name="trash-2" size={14} />
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      {modal && <AgenceModal agence={editAgence} onClose={() => setModal(null)} onSave={handleSave} />}
    </>
  );
}

// ─── Page principale avec tabs ──────────────────────────────────────
export default function Parametrage() {
  const [tab, setTab] = useState('taux');
  const [year, setYear] = useState(CURRENT_YEAR);
  const [toast, setToast] = useState(null);
  const tRef = useRef();
  const fire = (m) => { setToast(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(null), 2200); };
  const readOnly = year !== CURRENT_YEAR;
  const [agenceModal, setAgenceModal] = useState(null);

  return (
    <AppLayout crumbs={['Paramétrage', tab === 'taux' ? 'Taux' : 'Agences']}>
      <div style={{ padding: '24px 30px' }}>
        <h1 style={{ font: `600 28px/1.1 ${T.font}`, color: T.ink, letterSpacing: '-0.015em', marginBottom: 12 }}>Paramétrage</h1>
        <div style={{ display: 'flex', alignItems: 'center', borderBottom: `1px solid ${T.border}`, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {[{ id: 'taux', label: 'Taux', icon: 'trending-up' }, { id: 'agences', label: 'Agences', icon: 'building' }].map((t) => {
              const on = tab === t.id;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px 11px', border: 'none', background: 'transparent', cursor: 'pointer', font: `${on ? 600 : 500} 14px/1 ${T.font}`, color: on ? T.accentText : T.ink2, boxShadow: on ? `inset 0 -2px 0 ${T.accent}` : 'inset 0 -2px 0 transparent', transition: 'color .12s, box-shadow .12s' }}>
                  <Icon name={t.icon} size={16} color={on ? T.accent : T.ink3} />{t.label}
                </button>
              );
            })}
          </div>
          <div style={{ flex: 1 }} />
          {tab === 'taux' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 6 }}>
              <select value={year} onChange={(e) => setYear(parseInt(e.target.value))}
                style={{ height: 32, padding: '0 26px 0 10px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 13px/1 ${T.font}`, color: T.ink, appearance: 'none', cursor: 'pointer', outline: 'none' }}>
                {Object.keys(RATES_BY_YEAR).sort().reverse().map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              {readOnly && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 9px', borderRadius: T.rSm, background: T.sunken, border: `1px solid ${T.border}`, font: `500 11px/1 ${T.font}`, color: T.ink3 }}>
                  <Icon name="eye" size={12} />Lecture seule
                </span>
              )}
            </div>
          )}
          {tab === 'agences' && (
            <button onClick={() => setAgenceModal('add')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 13px', marginBottom: 6, borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 13px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}><Icon name="plus" size={15} />Ajouter</button>
          )}
        </div>

        {tab === 'taux' ? <TauxSection fire={fire} year={year} /> : <AgencesSection fire={fire} modal={agenceModal} setModal={setAgenceModal} />}
      </div>
      <Toast msg={toast} />
    </AppLayout>
  );
}
