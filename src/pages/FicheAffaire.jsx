import { useState, useRef, Fragment } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import { T } from '../data/theme';
import { QAFFAIRE, QPHASES, QUSERS, QSECTIONS, USERS_DATA, eur0, eur2 } from '../data/constants';
import { useRole } from '../data/roleContext';

const FG_RATE = 0.22;

const INIT_FACT = [
  { id: 1, num: 'F-2026-014', libelle: 'Situation 1 — études CVC', client: 'Groupe Mercier', date: '2026-03-12', echeance: '2026-04-12', ht: 32000, tva: 20, avoir: false, pd: false, htPd: 0 },
  { id: 2, num: 'F-2026-021', libelle: 'Situation 2 — conception', client: 'Groupe Mercier', date: '2026-05-02', echeance: '2026-06-02', ht: 21400, tva: 20, avoir: false, pd: true, htPd: 5400 },
  { id: 3, num: 'F-2026-026', libelle: 'Situation 3 — exécution', client: 'Groupe Mercier', date: '2026-05-28', echeance: '', ht: 30800, tva: 20, avoir: false, pd: false, htPd: 0 },
];
const INIT_ST = [{ id: 1, num: 'ST-0098', four: 'Bureau Études Thermiques', ht: 9800, tva: 20 }];
const INIT_DEP = [{ id: 1, lib: 'Déplacements chantier', ht: 640, tva: 20 }];
const INIT_PHASES = [
  { id: 1, nom: 'P1 · Études', statut: 'Terminée', team: ['M. Lefèvre', 'C. Dubois'], hasTemps: true },
  { id: 2, nom: 'P2 · Conception', statut: 'En cours', team: ['C. Dubois', 'A. Bernard', 'S. Morel'], hasTemps: true },
  { id: 3, nom: 'P3 · Exécution', statut: 'En cours', team: ['A. Bernard', 'C. Dubois'], hasTemps: true },
  { id: 4, nom: 'P4 · Suivi', statut: 'À venir', team: ['M. Lefèvre', 'S. Morel'], hasTemps: false },
];
const STATUTS_PHASE = ['À venir', 'En cours', 'Terminée'];

function compute(hours, fact, st, dep, devis, users) {
  const coutHeures = hours.reduce((s, row, u) => s + row.reduce((a, b) => a + (+b || 0), 0) * users[u].taux, 0);
  const ca = fact.reduce((s, f) => s + (f.avoir ? -1 : 1) * (+f.ht || 0), 0);
  const cST = st.reduce((s, x) => s + (+x.ht || 0), 0);
  const cDep = dep.reduce((s, x) => s + (+x.ht || 0), 0);
  const direct = coutHeures + cST + cDep;
  const fg = direct * FG_RATE;
  const coutTotal = direct + fg;
  return { coutHeures, ca, cST, cDep, direct, fg, coutTotal, marge: ca - coutTotal, reste: devis != null ? devis - ca : null };
}

const inp = { height: 38, padding: '0 12px', borderRadius: T.rMd, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `400 14px/1 ${T.font}`, color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' };
const lbl = { font: `500 13px/1 ${T.font}`, color: T.ink2, marginBottom: 7, display: 'block' };

// ─── Modale édition affaire ─────────────────────────────────────────
function AffaireEditDialog({ affaire, onClose, onSave }) {
  const [d, setD] = useState({ ...affaire });
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 64, zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 600, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h2 style={{ font: `600 18px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>Modifier l'affaire</h2>
          <span onClick={onClose} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18, maxHeight: 'calc(100vh - 240px)', overflowY: 'auto' }}>
          <label><span style={lbl}>Nom de l'affaire</span><input value={d.nom} onChange={(e) => set('nom', e.target.value)} style={inp} /></label>
          <label><span style={lbl}>Client</span><input value={d.client} onChange={(e) => set('client', e.target.value)} style={inp} /></label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <label><span style={lbl}>Statut</span><select value={d.statut} onChange={(e) => set('statut', e.target.value)} style={{ ...inp, appearance: 'none', cursor: 'pointer' }}>{['En cours', 'En attente', 'Terminée', 'Clôturée', 'Soldée'].map((s) => <option key={s}>{s}</option>)}</select></label>
            <label><span style={lbl}>Agence</span><select value={d.agence} onChange={(e) => set('agence', e.target.value)} style={{ ...inp, appearance: 'none', cursor: 'pointer' }}>{['Agence Lyon', 'Agence Villeurbanne', 'Agence Grenoble'].map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <label><span style={lbl}>Chargé d'affaires</span><input value={d.charge || ''} onChange={(e) => set('charge', e.target.value)} style={inp} /></label>
            <label><span style={lbl}>Avancement (%)</span><input value={d.avancement ?? ''} onChange={(e) => set('avancement', e.target.value.replace(/[^0-9]/g, '').slice(0, 3))} style={inp} /></label>
          </div>
          <div style={{ height: 1, background: T.borderSubtle }} />
          <div style={{ font: `600 11px/1 ${T.font}`, letterSpacing: '0.05em', textTransform: 'uppercase', color: T.eyebrow }}>Informations générales</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <label><span style={lbl}>Date d'ouverture</span><input type="date" value={d.dateOuv || ''} onChange={(e) => set('dateOuv', e.target.value)} style={inp} /></label>
            <label><span style={lbl}>Fin d'études / Solde</span><input type="date" value={d.finEtudes || ''} onChange={(e) => set('finEtudes', e.target.value)} style={inp} /></label>
            <label><span style={lbl}>Type de bâtiment</span><input value={d.typeBat || ''} onChange={(e) => set('typeBat', e.target.value)} style={inp} /></label>
            <label><span style={lbl}>Architecte</span><input value={d.architecte || ''} onChange={(e) => set('architecte', e.target.value)} style={inp} /></label>
          </div>
          <label><span style={lbl}>Description</span><textarea value={d.description || ''} onChange={(e) => set('description', e.target.value)} rows={3} style={{ ...inp, height: 'auto', padding: '10px 12px', resize: 'vertical', font: `400 14px/1.5 ${T.font}` }} /></label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 13px', borderRadius: T.rMd, background: T.track }}>
            <Icon name="shield" size={14} color={T.ink3} />
            <span style={{ font: `400 12.5px/1.4 ${T.font}`, color: T.ink3 }}>Type de mission : <strong>{d.type}</strong> — verrouillé car des saisies existent.</span>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '16px 24px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
          <button onClick={onClose} style={{ height: 38, padding: '0 16px', borderRadius: T.rMd, cursor: 'pointer', background: T.cardBg, color: T.ink2, border: `1px solid ${T.borderInput}`, font: `500 14px/1 ${T.font}` }}>Annuler</button>
          <button onClick={() => onSave(d)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 18px', borderRadius: T.rMd, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}`, font: `600 14px/1 ${T.font}` }}><Icon name="check" size={16} />Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast ──────────────────────────────────────────────────────────
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{ position: 'fixed', bottom: 26, left: '50%', transform: 'translateX(-50%)', zIndex: 50, background: T.ink, color: '#fff', padding: '11px 18px', borderRadius: T.rMd, font: `500 13px/1 ${T.font}`, boxShadow: '0 8px 28px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', gap: 9 }}>
      <Icon name="info" size={15} />{msg}
    </div>
  );
}

// ─── KPIs + Tabs + SecTitle ─────────────────────────────────────────
function ExpKpis({ values }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0, background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, overflow: 'hidden', boxShadow: T.shadowSm }}>
      {values.map((k, i) => (
        <div key={k.l} style={{ padding: '15px 18px', borderLeft: i ? `1px solid ${T.borderSubtle}` : 'none', display: 'flex', flexDirection: 'column', gap: 9 }}>
          <span style={{ font: `600 10.5px/1 ${T.font}`, letterSpacing: '0.07em', textTransform: 'uppercase', color: T.ink3 }}>{k.l}</span>
          <span style={{ font: `${T.numWeight || 700} ${T.numSize || 26}px/1 ${T.font}`, letterSpacing: '-0.01em', color: k.neg ? '#d64a40' : (k.pos ? T.positive : T.ink), fontVariantNumeric: 'tabular-nums slashed-zero' }}>{k.neg && '▼ '}{k.v}</span>
          <span style={{ font: `400 11.5px/1.3 ${T.font}`, color: T.ink3 }}>{k.s}</span>
        </div>
      ))}
    </div>
  );
}

function ExpTabs({ value, onChange, over }) {
  return (
    <div style={{ display: 'flex', gap: 4, borderBottom: `1px solid ${T.border}` }}>
      {QSECTIONS.map((s) => {
        const on = s.id === value;
        return (
          <button key={s.id} onClick={() => onChange(s.id)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 13px 13px', border: 'none', background: 'transparent', cursor: 'pointer', font: `${on ? 600 : 500} 14px/1 ${T.font}`, color: on ? T.accentText : T.ink2, boxShadow: on ? `inset 0 -2px 0 ${T.accent}` : 'inset 0 -2px 0 transparent', transition: 'color .12s, box-shadow .12s' }}>
            <span style={{ display: 'inline-flex', color: on ? T.accent : T.ink3 }}><Icon name={s.icon} size={16} /></span>
            {s.label}
            {s.id === 'temps' && over && <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 18, height: 18, padding: '0 5px', borderRadius: 999, background: '#ffedd5', color: '#c2410c', font: `600 11px/1 ${T.font}` }}>1</span>}
          </button>
        );
      })}
    </div>
  );
}

function SecTitle({ icon, children, extra }) {
  return (
    <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 11 }}>
      <span style={{ display: 'inline-flex', color: T.ink2 }}><Icon name={icon} size={18} /></span>
      <h2 style={{ font: `600 18px/1.2 ${T.font}`, color: T.ink }}>{children}</h2>
      {extra && <div style={{ marginLeft: 'auto' }}>{extra}</div>}
    </div>
  );
}

// ─── Temps grid (éditable) ──────────────────────────────────────────
const TCOLS = 'minmax(150px,1.4fr) repeat(4, minmax(56px,1fr)) 64px 96px 156px';

function TempsBudgetBar({ hours, users }) {
  const grand = QPHASES.map((_, p) => users.reduce((s, _, ui) => s + (+hours[ui][p] || 0), 0)).reduce((a, b) => a + b, 0);
  const [budget, setBudget] = useState(520);
  const restantes = budget - grand;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>Budget</span>
        <input value={budget} inputMode="numeric" onChange={(e) => setBudget(parseInt(e.target.value.replace(/[^0-9]/g, '') || '0', 10))} style={{ width: 52, border: `1px solid ${T.borderInput}`, borderRadius: T.rSm, padding: '3px 7px', font: `600 13px/1 ${T.font}`, color: T.ink, textAlign: 'right', outline: 'none', fontVariantNumeric: 'tabular-nums', background: T.cardBg }} />
        <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>h</span>
      </div>
      <span style={{ width: 1, height: 16, background: T.border }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>Saisies</span>
        <span className="num" style={{ font: `600 13px/1 ${T.font}`, color: T.ink }}>{grand} h</span>
      </div>
      <span style={{ width: 1, height: 16, background: T.border }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>Restantes</span>
        <span className="num" style={{ font: `600 13px/1 ${T.font}`, color: restantes < 0 ? '#d64a40' : T.positive }}>{restantes} h</span>
      </div>
    </div>
  );
}

function AddCollabModal({ onAdd, onClose, existing }) {
  const available = USERS_DATA.filter((u) => u.actif && !existing.some((e) => e.nom === `${u.prenom[0]}. ${u.nom}`));
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 80, zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 420, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 22px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h3 style={{ font: `600 16px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>Affecter un collaborateur</h3>
          <span onClick={onClose} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: '14px 22px', display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 300, overflowY: 'auto' }}>
          {available.length === 0 && <span style={{ font: `400 13px/1.4 ${T.font}`, color: T.ink3, padding: '12px 0' }}>Tous les collaborateurs actifs sont déjà affectés.</span>}
          {available.map((u) => (
            <button key={u.email} onClick={() => onAdd(u)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 12px', borderRadius: T.rSm, border: `1px solid ${T.borderSubtle}`, background: T.cardBg, cursor: 'pointer', font: `500 13.5px/1 ${T.font}`, color: T.ink, transition: 'background .1s' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = T.sunken)}
              onMouseLeave={(e) => (e.currentTarget.style.background = T.cardBg)}>
              <Avatar name={`${u.prenom} ${u.nom}`} size="sm" />
              <span style={{ flex: 1, textAlign: 'left' }}>{u.prenom} {u.nom}</span>
              <span className="num" style={{ font: `400 12px/1 ${T.font}`, color: T.ink3 }}>{u.taux} €/h</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function TempsGrid({ hours, setHours, overrides, setOverrides, profile, users, onAddUser, onRemoveUser }) {
  const [addModal, setAddModal] = useState(false);
  const phaseTot = QPHASES.map((_, p) => users.reduce((s, _, ui) => s + (+hours[ui][p] || 0), 0));
  const grand = phaseTot.reduce((a, b) => a + b, 0);
  const setCell = (ui, p, raw) => {
    const n = String(raw).replace(/[^0-9]/g, '');
    const nh = hours.map((r) => r.slice());
    nh[ui][p] = n === '' ? 0 : Math.min(99, parseInt(n, 10));
    setHours(nh);
  };
  const th = { font: `500 12px/1 ${T.font}`, color: T.ink3, textAlign: 'right' };
  const isUser = profile === 'user';
  const visible = isUser ? users.map((_, i) => i).filter((i) => users[i].me) : users.map((_, i) => i);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 999, background: T.track, color: T.ink2, font: `500 12px/1 ${T.font}` }}>
          <Icon name="shield" size={12} />{isUser ? 'Vue Utilisateur — votre ligne uniquement' : profile === 'superadmin' ? 'Vue Super administrateur' : 'Vue Administrateur — toutes les lignes'}
        </span>
        {profile !== 'user' && (
          <button onClick={() => setAddModal(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 11px', borderRadius: T.rSm, border: `1px dashed ${T.borderInput}`, background: 'transparent', font: `500 12px/1 ${T.font}`, color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={13} />Affecter un collaborateur</button>
        )}
      </div>
      <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: TCOLS, gap: 8, alignItems: 'end', padding: '14px 18px 10px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>Collaborateur</span>
          {QPHASES.map((p) => <span key={p} style={th}>{p}</span>)}
          <span style={{ ...th, color: T.ink2, fontWeight: 600 }}>Total h</span>
          <span style={{ ...th, color: T.ink2, fontWeight: 600 }}>Coût</span>
          <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>Plafond 39 h</span>
        </div>
        {visible.map((ui) => {
          const u = users[ui];
          const total = hours[ui].reduce((a, b) => a + (+b || 0), 0);
          const weekH = u.week - u.h.reduce((a, b) => a + b, 0) + total;
          const blocked = weekH >= 39 && !overrides[ui];
          const pct = Math.min(100, (weekH / 39) * 100);
          const hasHours = total > 0;
          return (
            <div key={ui} style={{ display: 'grid', gridTemplateColumns: TCOLS, gap: 8, alignItems: 'center', padding: '9px 18px', borderBottom: `1px solid ${T.borderSubtle}` }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Avatar name={u.nom} tone={u.me ? 'dark' : 'light'} size="sm" />
                <span style={{ font: `${u.me ? 600 : 500} 13.5px/1 ${T.font}`, color: T.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.nom}</span>
                {!hasHours && profile !== 'user' && (
                  <span onClick={() => onRemoveUser(ui)} title="Retirer ce collaborateur" style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer', marginLeft: 2, opacity: 0.6 }}><Icon name="plus" size={13} style={{ transform: 'rotate(45deg)' }} /></span>
                )}
              </span>
              {QPHASES.map((_, p) => (
                <input key={p} value={hours[ui][p]} inputMode="numeric" disabled={blocked}
                  onChange={(e) => setCell(ui, p, e.target.value)}
                  style={{ height: 30, textAlign: 'right', padding: '0 9px', border: `1px solid ${T.borderInput}`, borderRadius: T.rSm, font: `500 13px/1 ${T.font}`, color: T.ink, outline: 'none', background: blocked ? '#fef2f2' : T.cardBg, fontVariantNumeric: 'tabular-nums', boxShadow: T.shadowXs, width: '100%', boxSizing: 'border-box' }} />
              ))}
              <span className="num" style={{ font: `600 13.5px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{total}</span>
              <span className="num" style={{ font: `500 13px/1 ${T.font}`, color: T.ink2, textAlign: 'right' }}>{eur0(total * u.taux)}</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ height: 6, borderRadius: 999, background: T.track, overflow: 'hidden' }}>
                  <div style={{ width: pct + '%', height: '100%', background: weekH >= 39 ? '#f59e0b' : T.accent, borderRadius: 999 }} />
                </div>
                <span className="num" style={{ font: `11px/1 ${T.font}`, color: T.ink3 }}>{weekH} h / 39 h</span>
                {blocked && profile !== 'user' && (
                  <button onClick={() => setOverrides({ ...overrides, [ui]: true })} style={{ height: 22, padding: '0 8px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 10.5px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}>Déroger</button>
                )}
              </div>
            </div>
          );
        })}
        <div style={{ display: 'grid', gridTemplateColumns: TCOLS, gap: 8, alignItems: 'center', padding: '11px 18px', background: T.sunken, borderTop: `1px solid ${T.border}` }}>
          <span style={{ font: `600 13px/1 ${T.font}`, color: T.ink }}>Total</span>
          {phaseTot.map((v, p) => <span key={p} className="num" style={{ font: `600 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{v}</span>)}
          <span className="num" style={{ font: `700 13.5px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{grand}</span>
          <span className="num" style={{ font: `600 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{eur0(users.reduce((s, u, ui) => s + hours[ui].reduce((a, b) => a + (+b || 0), 0) * u.taux, 0))}</span>
          <span />
        </div>
      </div>
      {addModal && <AddCollabModal existing={users} onClose={() => setAddModal(false)} onAdd={(u) => { onAddUser(u); setAddModal(false); }} />}
    </div>
  );
}

// ─── Phases & Équipe (interactif) ───────────────────────────────────
function LivePhases({ toast }) {
  const [phases, setPhases] = useState(INIT_PHASES.map((p) => ({ ...p })));
  const [affect, setAffect] = useState(null);
  const nextId = useRef(5);
  const allUsers = QUSERS.map((u) => u.nom);
  const setP = (id, k, v) => setPhases((ps) => ps.map((p) => (p.id === id ? { ...p, [k]: v } : p)));
  const add = () => { const id = nextId.current++; setPhases((ps) => [...ps, { id, nom: 'Nouvelle phase', statut: 'À venir', team: [], hasTemps: false }]); setAffect(id); };
  const del = (id) => { setPhases((ps) => ps.filter((p) => p.id !== id)); toast('Phase supprimée.'); };
  const toggleMember = (id, name) => setPhases((ps) => ps.map((p) => (p.id === id ? { ...p, team: p.team.includes(name) ? p.team.filter((n) => n !== name) : [...p.team, name] } : p)));
  const PCOLS = '22px minmax(160px,1.5fr) 132px minmax(180px,1.4fr) 92px';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ font: `400 12.5px/1.4 ${T.font}`, color: T.ink3, flex: 1 }}>Renommez, changez le statut et affectez des collaborateurs. Une phase avec des temps saisis ne peut pas être supprimée.</span>
        <button onClick={add} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 34, padding: '0 13px', borderRadius: T.rMd, cursor: 'pointer', background: T.cardBg, color: T.ink, border: `1px solid ${T.borderInput}`, font: `500 13px/1 ${T.font}` }}><Icon name="plus" size={15} />Ajouter une phase</button>
      </div>
      <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: PCOLS, gap: 14, alignItems: 'center', padding: '11px 18px', background: T.sunken, borderBottom: `1px solid ${T.borderSubtle}` }}>
          <span /><span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Phase</span>
          <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Statut</span>
          <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Équipe</span>
          <span />
        </div>
        {phases.map((p, i) => (
          <Fragment key={p.id}>
            <div style={{ display: 'grid', gridTemplateColumns: PCOLS, gap: 14, alignItems: 'center', padding: '10px 18px', borderTop: i ? `1px solid ${T.borderSubtle}` : 'none' }}>
              <span style={{ color: T.ink3, display: 'inline-flex' }}><Icon name="more-horizontal" size={16} /></span>
              <input value={p.nom} onChange={(e) => setP(p.id, 'nom', e.target.value)}
                style={{ border: '1px solid transparent', background: 'transparent', font: `600 14px/1.2 ${T.font}`, color: T.ink, padding: '7px 9px', borderRadius: T.rSm, outline: 'none', width: '100%', minWidth: 0 }}
                onFocus={(e) => { e.target.style.borderColor = T.accent; e.target.style.background = T.cardBg; }}
                onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.background = 'transparent'; }} />
              <select value={p.statut} onChange={(e) => setP(p.id, 'statut', e.target.value)}
                style={{ appearance: 'none', height: 32, padding: '0 26px 0 10px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: `${T.cardBg} url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>") no-repeat right 9px center`, color: T.ink2, font: `500 12.5px/1 ${T.font}`, cursor: 'pointer', outline: 'none' }}>
                {STATUTS_PHASE.map((s) => <option key={s}>{s}</option>)}
              </select>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span style={{ display: 'flex' }}>{p.team.slice(0, 4).map((n, ti) => <span key={n} style={{ marginLeft: ti ? -8 : 0, border: `2px solid ${T.cardBg}`, borderRadius: '50%' }}><Avatar name={n} size="sm" /></span>)}</span>
                <button onClick={() => setAffect(affect === p.id ? null : p.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 28, padding: '0 9px', borderRadius: T.rSm, cursor: 'pointer', background: affect === p.id ? T.accentSoft : 'transparent', color: affect === p.id ? T.accentText : T.ink3, border: `1px dashed ${T.borderInput}`, font: `500 12px/1 ${T.font}`, whiteSpace: 'nowrap' }}><Icon name="plus" size={13} />Affecter</button>
              </span>
              <span style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <span title={p.hasTemps ? 'Des temps sont saisis — suppression impossible.' : 'Supprimer'}
                  onClick={p.hasTemps ? undefined : () => del(p.id)}
                  style={{ font: `500 12.5px/1 ${T.font}`, color: p.hasTemps ? T.ink3 : '#d64a40', cursor: p.hasTemps ? 'not-allowed' : 'pointer', opacity: p.hasTemps ? 0.55 : 1 }}>Supprimer</span>
              </span>
            </div>
            {affect === p.id && (
              <div style={{ padding: '10px 18px 14px 54px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
                <div style={{ font: `500 11.5px/1 ${T.font}`, color: T.ink3, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 9 }}>Affecter des collaborateurs</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {allUsers.map((n) => {
                    const on = p.team.includes(n);
                    return (
                      <button key={n} onClick={() => toggleMember(p.id, n)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 32, padding: '0 11px', borderRadius: 999, cursor: 'pointer', background: on ? T.accentSoft : T.cardBg, color: on ? T.accentText : T.ink2, border: `1px solid ${on ? T.accent : T.borderInput}`, font: `500 12.5px/1 ${T.font}` }}>
                        <Icon name={on ? 'check' : 'plus'} size={13} />{n}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

// ─── Facturation (interactif : ajout/édition/suppression) ───────────
function ModalForm({ title, fields, initial, onSave, onCancel }) {
  const [d, setD] = useState(initial || {});
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const fi = { height: 36, padding: '0 10px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `400 13px/1 ${T.font}`, color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' };
  const fl = { font: `500 11px/1 ${T.font}`, color: T.ink3, textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: 5 };
  return (
    <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 80, zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 520, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 22px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h3 style={{ font: `600 16px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>{title}</h3>
          <span onClick={onCancel} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: '18px 22px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {fields.map((f) => (
            <label key={f.k} style={{ display: 'flex', flexDirection: 'column', gridColumn: f.wide ? 'span 2' : undefined }}>
              <span style={fl}>{f.label}</span>
              <input value={d[f.k] || ''} onChange={(e) => set(f.k, e.target.value)} type={f.type || 'text'} placeholder={f.ph || ''} style={fi} />
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '14px 22px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
          <button onClick={onCancel} style={{ height: 36, padding: '0 14px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 13px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}>Annuler</button>
          <button onClick={() => onSave(d)} style={{ height: 36, padding: '0 14px', borderRadius: T.rSm, border: `1px solid ${T.accent}`, background: T.accent, font: `600 13px/1 ${T.font}`, color: '#fff', cursor: 'pointer' }}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function LiveFactTable({ title, icon, cols, items, setItems, fields, renderRow, computeTotal, toast, modalTitle }) {
  const [modal, setModal] = useState(null); // null | 'add' | item id
  const [deleting, setDeleting] = useState(null);
  const nextId = useRef(items.reduce((m, x) => Math.max(m, x.id), 0) + 1);

  const handleSave = (d) => {
    const parsed = { ...d, ht: parseFloat(String(d.ht).replace(',', '.').replace(/[^0-9.]/g, '')) || 0, tva: parseInt(d.tva) || 20 };
    if (modal === 'add') {
      setItems([...items, { ...parsed, id: nextId.current++ }]);
      toast('Ligne ajoutée — synthèse recalculée.');
    } else {
      setItems(items.map((x) => x.id === modal ? { ...x, ...parsed } : x));
      toast('Ligne modifiée — synthèse recalculée.');
    }
    setModal(null);
  };
  const handleDelete = (id) => { setItems(items.filter((x) => x.id !== id)); setDeleting(null); toast('Ligne supprimée — synthèse recalculée.'); };

  const total = computeTotal ? computeTotal(items) : null;
  const editItem = modal && modal !== 'add' ? items.find((x) => x.id === modal) : null;

  return (
    <>
      <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Icon name={icon} size={18} color={T.ink2} />
            <h3 style={{ font: `600 15px/1.2 ${T.font}`, color: T.ink }}>{title}</h3>
          </div>
          <button onClick={() => setModal('add')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 13px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}><Icon name="plus" size={14} />Ajouter</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: cols.tmpl, gap: 12, padding: '9px 20px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          {cols.head.map((h, i) => <span key={i} style={{ font: `500 12.5px/1 ${T.font}`, color: T.ink3, textAlign: i >= cols.numFrom ? 'right' : 'left' }}>{h}</span>)}
          <span />
        </div>
        {items.map((item) => (
          <div key={item.id} style={{ display: 'grid', gridTemplateColumns: cols.tmpl, gap: 12, alignItems: 'center', padding: '12px 20px', borderBottom: `1px solid ${T.borderSubtle}` }}>
            {renderRow(item).map((c, ci) => <span key={ci} className={ci >= cols.numFrom ? 'num' : undefined} style={{ font: `${ci === 0 ? 500 : 400} 13.5px/1.3 ${T.font}`, color: ci === 0 ? T.ink : T.ink2, textAlign: ci >= cols.numFrom ? 'right' : 'left' }}>{c}</span>)}
            <span style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, color: T.ink3 }}>
              <span style={{ cursor: 'pointer' }} onClick={() => setModal(item.id)}><Icon name="pencil" size={15} /></span>
              {deleting === item.id ? (
                <span style={{ display: 'flex', gap: 6 }}>
                  <span onClick={() => handleDelete(item.id)} style={{ cursor: 'pointer', color: '#d64a40', font: `600 12px/1 ${T.font}` }}>Oui</span>
                  <span onClick={() => setDeleting(null)} style={{ cursor: 'pointer', font: `500 12px/1 ${T.font}` }}>Non</span>
                </span>
              ) : (
                <span style={{ cursor: 'pointer' }} onClick={() => setDeleting(item.id)}><Icon name="trash-2" size={15} /></span>
              )}
            </span>
          </div>
        ))}
        {items.length === 0 && (
          <div style={{ padding: '32px 20px', display: 'flex', justifyContent: 'center', color: T.ink3, font: `400 13px/1 ${T.font}` }}>Aucune ligne.</div>
        )}
        {total && (
          <div style={{ display: 'grid', gridTemplateColumns: cols.tmpl, gap: 12, alignItems: 'center', padding: '11px 20px', background: T.sunken }}>
            {total.map((c, ci) => <span key={ci} className={ci >= cols.numFrom ? 'num' : undefined} style={{ font: `600 13.5px/1 ${T.font}`, color: T.ink, textAlign: ci === 0 ? 'left' : 'right' }}>{c || ''}</span>)}
            <span />
          </div>
        )}
      </div>
      {modal && <ModalForm title={modal === 'add' ? `Ajouter — ${modalTitle || title}` : `Modifier — ${modalTitle || title}`} fields={fields} initial={editItem || undefined} onSave={handleSave} onCancel={() => setModal(null)} />}
    </>
  );
}

// ─── Factures clients (audit Everwin — 14 champs) ───────────────────
function FactureClientModal({ initial, onSave, onCancel, affaireClient, isEdit }) {
  const [d, setD] = useState(initial || { num: '', libelle: '', client: affaireClient || '', date: '', echeance: '', ht: '', tva: '20', avoir: false, pd: false, htPd: '' });
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const htNum = parseFloat(String(d.ht).replace(',', '.').replace(/[^0-9.-]/g, '')) || 0;
  const tvaNum = parseInt(d.tva) || 0;
  const ttc = htNum + htNum * tvaNum / 100;
  const fi = { height: 36, padding: '0 10px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `400 13px/1 ${T.font}`, color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' };
  const fl = { font: `500 11px/1 ${T.font}`, color: T.ink3, textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: 5 };
  return (
    <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 640, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 100px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 22px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h3 style={{ font: `600 16px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>{isEdit ? 'Modifier la facture' : 'Nouvelle facture client'}</h3>
          <span onClick={onCancel} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: '18px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column' }}><span style={fl}>N° facture *</span><input value={d.num} onChange={(e) => set('num', e.target.value)} placeholder="F-2026-…" style={fi} /></label>
            <label style={{ display: 'flex', flexDirection: 'column' }}><span style={fl}>Libellé *</span><input value={d.libelle} onChange={(e) => set('libelle', e.target.value)} placeholder="Objet de la facture" style={fi} /></label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column' }}><span style={fl}>Client *</span><input value={d.client} onChange={(e) => set('client', e.target.value)} style={fi} /></label>
            <label style={{ display: 'flex', flexDirection: 'column' }}><span style={fl}>Date de facture *</span><input type="date" value={d.date} onChange={(e) => set('date', e.target.value)} style={fi} /></label>
            <label style={{ display: 'flex', flexDirection: 'column' }}><span style={fl}>Date d'échéance</span><input type="date" value={d.echeance || ''} onChange={(e) => set('echeance', e.target.value)} style={fi} /></label>
          </div>
          <div style={{ height: 1, background: T.borderSubtle }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column' }}><span style={fl}>Montant HT * (€)</span><input value={d.ht} onChange={(e) => set('ht', e.target.value)} placeholder="0,00" style={fi} /></label>
            <label style={{ display: 'flex', flexDirection: 'column' }}><span style={fl}>Taux TVA * (%)</span><input value={d.tva} onChange={(e) => set('tva', e.target.value)} placeholder="20" style={fi} /></label>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={fl}>TTC (calculé)</span>
              <span className="num" style={{ height: 36, display: 'flex', alignItems: 'center', padding: '0 10px', borderRadius: T.rSm, background: T.track, font: `600 13px/1 ${T.font}`, color: T.ink }}>{eur2(ttc)}</span>
            </div>
          </div>
          <div style={{ height: 1, background: T.borderSubtle }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', font: `500 13px/1 ${T.font}`, color: T.ink2 }}>
              <input type="checkbox" checked={d.avoir} onChange={(e) => set('avoir', e.target.checked)} style={{ accentColor: T.accent }} /> Avoir
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', font: `500 13px/1 ${T.font}`, color: T.ink2 }}>
              <input type="checkbox" checked={d.pd} onChange={(e) => set('pd', e.target.checked)} style={{ accentColor: T.accent }} /> Paiement direct
            </label>
            {d.pd && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>HT paiement direct (€)</span>
                <input value={d.htPd || ''} onChange={(e) => set('htPd', e.target.value)} placeholder="0,00" style={{ ...fi, width: 110 }} />
              </label>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '14px 22px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
          <button onClick={onCancel} style={{ height: 36, padding: '0 14px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 13px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}>Annuler</button>
          <button onClick={() => onSave({ ...d, ht: htNum, tva: parseInt(d.tva) || 20, htPd: parseFloat(String(d.htPd).replace(',', '.').replace(/[^0-9.-]/g, '')) || 0 })} style={{ height: 36, padding: '0 16px', borderRadius: T.rSm, border: `1px solid ${T.accent}`, background: T.accent, font: `600 13px/1 ${T.font}`, color: '#fff', cursor: 'pointer' }}><Icon name="check" size={15} style={{ marginRight: 4 }} />Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function FacturesClientsTable({ items, setItems, toast, affaireClient }) {
  const [modal, setModal] = useState(null); // null | 'add' | item id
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
    <span style={{ display: 'inline-flex', padding: '2px 7px', borderRadius: 999, font: `600 10.5px/1 ${T.font}`, background: color === 'red' ? '#fef2f2' : T.accentSoft, color: color === 'red' ? '#d64a40' : T.accentText }}>{label}</span>
  ) : <span style={{ font: `400 12px/1 ${T.font}`, color: T.ink3 }}>—</span>;

  return (
    <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: `1px solid ${T.borderSubtle}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Icon name="receipt" size={18} color={T.ink2} />
          <h3 style={{ font: `600 15px/1.2 ${T.font}`, color: T.ink }}>Factures clients</h3>
          <span style={{ font: `400 12px/1 ${T.font}`, color: T.ink3 }}>{items.length} facture{items.length > 1 ? 's' : ''}</span>
        </div>
        <button onClick={() => setModal('add')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 13px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}><Icon name="plus" size={14} />Ajouter</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: baseCols, gap: 8, padding: '9px 20px', borderBottom: `1px solid ${T.borderSubtle}`, minWidth: 860 }}>
          {baseHead.map((h, i) => <span key={i} style={{ font: `500 11.5px/1 ${T.font}`, color: T.ink3, textAlign: i >= numFrom && i < baseHead.length - 1 ? 'right' : 'left', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{h}</span>)}
        </div>
        {items.map((f) => (
          <div key={f.id} style={{ display: 'grid', gridTemplateColumns: baseCols, gap: 8, alignItems: 'center', padding: '11px 20px', borderBottom: `1px solid ${T.borderSubtle}`, minWidth: 860, background: f.avoir ? '#fef8f8' : 'transparent' }}>
            <span style={{ font: `500 13px/1 ${T.font}`, color: T.ink }}>{f.num}</span>
            <span style={{ font: `400 13px/1.2 ${T.font}`, color: T.ink2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.libelle}</span>
            <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{f.client}</span>
            <span style={{ font: `400 12.5px/1 ${T.font}`, color: T.ink2 }}>{f.date}</span>
            <span style={{ font: `400 12.5px/1 ${T.font}`, color: T.ink3 }}>{f.echeance || '—'}</span>
            <span className="num" style={{ font: `500 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{eur2(f.ht)}</span>
            <span className="num" style={{ font: `400 12.5px/1 ${T.font}`, color: T.ink2, textAlign: 'right' }}>{eur2(f.ht * f.tva / 100)}</span>
            <span className="num" style={{ font: `600 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{eur2(f.ht * (1 + f.tva / 100))}</span>
            {pill(f.avoir, 'Avoir', 'red')}
            {hasPd && pill(f.pd, 'PD', 'green')}
            <span style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, color: T.ink3 }}>
              <span style={{ cursor: 'pointer' }} onClick={() => setModal(f.id)}><Icon name="pencil" size={14} /></span>
              {deleting === f.id ? (
                <span style={{ display: 'flex', gap: 6 }}>
                  <span onClick={() => handleDelete(f.id)} style={{ cursor: 'pointer', color: '#d64a40', font: `600 12px/1 ${T.font}` }}>Oui</span>
                  <span onClick={() => setDeleting(null)} style={{ cursor: 'pointer', font: `500 12px/1 ${T.font}` }}>Non</span>
                </span>
              ) : (
                <span style={{ cursor: 'pointer' }} onClick={() => setDeleting(f.id)}><Icon name="trash-2" size={14} /></span>
              )}
            </span>
          </div>
        ))}
        {items.length === 0 && (
          <div style={{ padding: '32px 20px', display: 'flex', justifyContent: 'center', color: T.ink3, font: `400 13px/1 ${T.font}` }}>Aucune facture.</div>
        )}
      </div>
      {items.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: baseCols, gap: 8, alignItems: 'center', padding: '11px 20px', background: T.sunken, minWidth: 860 }}>
          <span style={{ font: `600 13px/1 ${T.font}`, color: T.ink }}>Total</span>
          <span /><span /><span /><span />
          <span className="num" style={{ font: `600 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{eur2(items.reduce((s, f) => s + (f.avoir ? -f.ht : f.ht), 0))}</span>
          <span className="num" style={{ font: `500 12.5px/1 ${T.font}`, color: T.ink2, textAlign: 'right' }}>{eur2(items.reduce((s, f) => s + (f.avoir ? -1 : 1) * f.ht * f.tva / 100, 0))}</span>
          <span className="num" style={{ font: `700 13px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{eur2(items.reduce((s, f) => s + (f.avoir ? -1 : 1) * f.ht * (1 + f.tva / 100), 0))}</span>
          <span />{hasPd && <span />}<span />
        </div>
      )}
      {modal && <FactureClientModal initial={editItem || undefined} isEdit={modal !== 'add'} onSave={handleSave} onCancel={() => setModal(null)} affaireClient={affaireClient} />}
    </div>
  );
}

function LiveFacturation({ fact, setFact, st, setST, dep, setDep, toast, affaireClient }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <FacturesClientsTable items={fact} setItems={setFact} toast={toast} affaireClient={affaireClient} />
      <LiveFactTable title="Sous-traitance" icon="package"
        cols={{ tmpl: '96px 1.3fr 100px 70px 100px 64px', head: ['N°', 'Fournisseur', 'HT', 'TVA', 'TTC'], numFrom: 2 }}
        items={st} setItems={setST} toast={toast}
        fields={[
          { k: 'num', label: 'N° facture', ph: 'ST-…' },
          { k: 'four', label: 'Fournisseur', ph: 'Fournisseur' },
          { k: 'ht', label: 'HT (€)', ph: '0' },
          { k: 'tva', label: 'TVA (%)', ph: '20' },
        ]}
        renderRow={(x) => [x.num, x.four, eur2(x.ht), x.tva + ' %', eur2(x.ht * (1 + x.tva / 100))]}
      />
      <LiveFactTable title="Dépenses directes" icon="wallet"
        cols={{ tmpl: '1.3fr 100px 70px 100px 64px', head: ['Libellé', 'HT', 'TVA', 'TTC'], numFrom: 1 }}
        items={dep} setItems={setDep} toast={toast}
        fields={[
          { k: 'lib', label: 'Libellé', ph: 'Description', flex: '2 1 200px' },
          { k: 'ht', label: 'HT (€)', ph: '0' },
          { k: 'tva', label: 'TVA (%)', ph: '20' },
        ]}
        renderRow={(x) => [x.lib, eur2(x.ht), x.tva + ' %', eur2(x.ht * (1 + x.tva / 100))]}
      />
    </div>
  );
}

// ─── Synthèse détaillée (avec devis modifiable) ─────────────────────
function LiveSynthese({ metrics, devis, setDevis, toast }) {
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
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '10px 18px', borderTop: o.top ? `1px solid ${T.borderSubtle}` : 'none', background: o.strong ? T.sunken : 'transparent' }}>
      <span style={{ font: `${o.strong ? 600 : 400} 13.5px/1.3 ${T.font}`, color: o.sub ? T.ink2 : T.ink, paddingLeft: o.sub ? 16 : 0 }}>{l}</span>
      <span className="num" style={{ font: `${o.strong ? 700 : 500} ${o.strong ? 15 : 13.5}px/1 ${T.font}`, color: o.neg ? '#d64a40' : (o.pos ? T.positive : T.ink), fontVariantNumeric: 'tabular-nums' }}>{o.neg ? '▼ ' : ''}{v}</span>
    </div>
  );
  const card = (children) => <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>{children}</div>;
  const eyebrow = (x) => <div style={{ padding: '12px 18px 4px', font: `600 11px/1 ${T.font}`, letterSpacing: '0.05em', textTransform: 'uppercase', color: T.eyebrow }}>{x}</div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16, alignItems: 'start' }}>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {card(<>
          {line('Marge = CA − coûts', eur2(Math.abs(metrics.marge)), { strong: true, pos: metrics.marge >= 0, neg: metrics.marge < 0 })}
          {metrics.reste == null ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
              <span style={{ font: `600 13.5px/1.3 ${T.font}`, color: T.ink }}>Reste à facturer</span>
              {editing ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input value={val} onChange={(e) => setVal(e.target.value)} style={{ width: 110, height: 30, padding: '0 10px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, font: `500 13px/1 ${T.font}`, color: T.ink, outline: 'none', textAlign: 'right' }} />
                  <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3 }}>€</span>
                  <button onClick={save} style={{ height: 28, padding: '0 10px', borderRadius: T.rSm, border: `1px solid ${T.accent}`, background: T.accent, font: `600 11px/1 ${T.font}`, color: '#fff', cursor: 'pointer' }}>OK</button>
                  <button onClick={() => setEditing(false)} style={{ height: 28, padding: '0 8px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 11px/1 ${T.font}`, color: T.ink2, cursor: 'pointer' }}>×</button>
                </span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ font: `700 15px/1 ${T.font}`, color: T.ink3 }}>—</span>
                  <button onClick={renseigner} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 11px', borderRadius: T.rSm, cursor: 'pointer', background: T.accentSoft, color: T.accentText, border: 'none', font: `600 12.5px/1 ${T.font}` }}><Icon name="plus" size={13} />Renseigner le devis</button>
                </span>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
              <span style={{ font: `600 13.5px/1.3 ${T.font}`, color: T.ink }}>Reste à facturer (devis {eur0(devis)} − CA)</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="num" style={{ font: `700 15px/1 ${T.font}`, color: metrics.reste < 0 ? '#d64a40' : T.ink }}>{eur2(Math.abs(metrics.reste))}</span>
                <button onClick={() => { setVal(String(devis)); setEditing(true); }} style={{ height: 26, padding: '0 8px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 11px/1 ${T.font}`, color: T.ink3, cursor: 'pointer' }}><Icon name="pencil" size={12} /></button>
                <button onClick={() => { setDevis(null); toast('Devis retiré.'); }} style={{ height: 26, padding: '0 8px', borderRadius: T.rSm, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `500 11px/1 ${T.font}`, color: '#d64a40', cursor: 'pointer' }}>×</button>
              </span>
            </div>
          )}
        </>)}
      </div>
    </div>
  );
}

// ─── Composant principal ────────────────────────────────────────────
export default function FicheAffaire() {
  const [searchParams] = useSearchParams();
  const initTab = searchParams.get('tab') || 'temps';
  const [tab, setTab] = useState(initTab);
  const { role } = useRole();
  const [users, setUsers] = useState(QUSERS.map((u) => ({ ...u })));
  const [hours, setHours] = useState(QUSERS.map((u) => u.h.slice()));
  const [overrides, setOverrides] = useState({});
  const addUser = (ud) => {
    const nom = `${ud.prenom[0]}. ${ud.nom}`;
    setUsers((prev) => [...prev, { nom, me: false, h: [0, 0, 0, 0], taux: ud.taux, week: 0 }]);
    setHours((prev) => [...prev, [0, 0, 0, 0]]);
    fire(`${ud.prenom} ${ud.nom} affecté à l'affaire.`);
  };
  const removeUser = (idx) => {
    const name = users[idx].nom;
    setUsers((prev) => prev.filter((_, i) => i !== idx));
    setHours((prev) => prev.filter((_, i) => i !== idx));
    setOverrides((prev) => { const n = { ...prev }; delete n[idx]; return n; });
    fire(`${name} retiré de l'affaire.`);
  };
  const [fact, setFact] = useState(INIT_FACT);
  const [st, setST] = useState(INIT_ST);
  const [dep, setDep] = useState(INIT_DEP);
  const [devis, setDevis] = useState(null);
  const [affaire, setAffaire] = useState({ ...QAFFAIRE, dateOuv: '2025-10-24', finEtudes: '2026-12-15', typeBat: 'Bâtiment sportif', architecte: 'Cabinet Ravel & Associés', description: 'Réaménagement complet du lot CVC du siège.' });
  const [editOpen, setEditOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const tRef = useRef();
  const fire = (m) => { setToastMsg(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToastMsg(null), 2200); };

  const metrics = compute(hours, fact, st, dep, devis, users);
  const hasOver = users.some((u, ui) => {
    const total = hours[ui].reduce((a, b) => a + (+b || 0), 0);
    const weekH = u.week - u.h.reduce((a, b) => a + b, 0) + total;
    return weekH >= 39 && !overrides[ui];
  });

  const kpiValues = [
    { l: 'CA total', v: eur0(metrics.ca), s: 'HT facturé' },
    { l: 'Coût total', v: eur0(metrics.coutTotal), s: 'calculé' },
    { l: 'Marge', v: eur0(metrics.marge), s: metrics.marge >= 0 ? `Favorable · ${(metrics.marge / (metrics.ca || 1) * 100).toFixed(1)} %` : 'Défavorable', pos: metrics.marge >= 0, neg: metrics.marge < 0 },
    { l: 'Reste à facturer', v: metrics.reste != null ? eur0(metrics.reste) : '—', s: metrics.reste != null ? 'devis − CA' : 'Aucun devis' },
  ];

  const label = QSECTIONS.find((s) => s.id === tab)?.label || '';

  const band = (
    <div style={{ background: T.cardBg, borderBottom: `1px solid ${T.border}`, padding: '22px 32px 0' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 13 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: T.rSm, font: `600 12px/1 ${T.font}`, background: T.accentSoft, color: T.accentText }}>
          <Icon name="package" size={13} />{affaire.type}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: T.rSm, font: `500 12px/1 ${T.font}`, background: T.sunken, color: T.ink2 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: T.ink3 }} />{affaire.statut}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ font: `${T.titleWeight} ${T.titleSize}px/1.18 ${T.font}`, color: T.ink, letterSpacing: '-0.015em' }}>{affaire.nom}</h1>
          <p style={{ font: `400 14px/1 ${T.font}`, color: T.ink3, marginTop: 7 }}>{affaire.id} · Client : {affaire.client} · Chargé : {affaire.charge}</p>
          {/* Barre d'avancement masquée — info disponible dans la modale Modifier.
             Décommenter si besoin d'un indicateur visuel dans le header.
          {affaire.avancement != null && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 340, marginTop: 8 }}>
              <span style={{ font: `500 11.5px/1 ${T.font}`, color: T.ink3, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Avancement</span>
              <div style={{ flex: 1, height: 6, borderRadius: 999, background: T.track, overflow: 'hidden' }}><div style={{ width: affaire.avancement + '%', height: '100%', background: T.accent, borderRadius: 999, transition: 'width .3s' }} /></div>
              <span className="num" style={{ font: `600 12px/1 ${T.font}`, color: T.ink, whiteSpace: 'nowrap' }}>{affaire.avancement} %</span>
            </div>
          )} */}
        </div>
        <button onClick={() => setEditOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px', borderRadius: T.rMd, font: `500 14px/1 ${T.font}`, cursor: 'pointer', background: T.cardBg, color: T.ink, border: `1px solid ${T.borderInput}` }}>
          <Icon name="pencil" size={16} />Modifier
        </button>
        <button onClick={() => fire('Export PDF — action de démonstration')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 16px', borderRadius: T.rMd, font: `600 14px/1 ${T.font}`, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}` }}>
          <Icon name="printer" size={16} />Éditer PDF
        </button>
      </div>
      <div style={{ margin: '20px 0 0' }}><ExpKpis values={kpiValues} /></div>
      <div style={{ height: 20 }} />
      <ExpTabs value={tab} onChange={setTab} over={hasOver} />
    </div>
  );

  let body;
  if (tab === 'temps') {
    body = <><SecTitle icon="clock" extra={<TempsBudgetBar hours={hours} users={users} />}>Saisie des temps — semaine courante</SecTitle><TempsGrid hours={hours} setHours={setHours} overrides={overrides} setOverrides={setOverrides} profile={role} users={users} onAddUser={addUser} onRemoveUser={removeUser} /></>;
  } else if (tab === 'phases') {
    body = <><SecTitle icon="folder-kanban">Phases & Équipe</SecTitle><LivePhases toast={fire} /></>;
  } else if (tab === 'facturation') {
    body = <><SecTitle icon="receipt">Facturation</SecTitle><LiveFacturation fact={fact} setFact={setFact} st={st} setST={setST} dep={dep} setDep={setDep} toast={fire} affaireClient={affaire.client} /></>;
  } else {
    body = <><SecTitle icon="bar-chart">Synthèse détaillée</SecTitle><LiveSynthese metrics={metrics} devis={devis} setDevis={setDevis} toast={fire} /></>;
  }

  return (
    <AppLayout crumbs={[{ label: 'Affaires', to: '/affaires' }, affaire.nomCourt, label]} band={band}>
      <div style={{ padding: '24px 32px 40px' }}>{body}</div>
      <Toast msg={toastMsg} />
      {editOpen && <AffaireEditDialog affaire={affaire} onClose={() => setEditOpen(false)} onSave={(a) => { setAffaire(a); setEditOpen(false); fire('Informations de l\u2019affaire enregistrées.'); }} />}
    </AppLayout>
  );
}
