export const QAFFAIRE = {
  nom: 'Réaménagement Siège — Lot CVC',
  nomCourt: 'Réam. Siège — CVC',
  id: 'AF-26-04-01083',
  client: 'Groupe Mercier',
  famille: 'INGENIERIE',
  type: 'Maîtrise d\u2019œuvre',
  statut: 'En cours',
  agence: 'Agence Lyon',
  charge: 'É. Pratt',
  avancement: 64,
};

export const QPHASES = ['P1 · Études', 'P2 · Conception', 'P3 · Exécution', 'P4 · Suivi'];

export const QUSERS = [
  { nom: 'M. Lefèvre', me: true, h: [12, 8, 0, 4], taux: 52, week: 24 },
  { nom: 'C. Dubois', me: false, h: [6, 14, 11, 8], taux: 61, week: 39 },
  { nom: 'A. Bernard', me: false, h: [4, 6, 18, 2], taux: 48, week: 30 },
  { nom: 'S. Morel', me: false, h: [0, 5, 9, 6], taux: 55, week: 20 },
];

export const QSECTIONS = [
  { id: 'phases', label: 'Phases & Équipe', icon: 'folder-kanban' },
  { id: 'temps', label: 'Temps', icon: 'clock' },
  { id: 'facturation', label: 'Facturation', icon: 'receipt' },
  { id: 'synthese', label: 'Synthèse détaillée', icon: 'bar-chart' },
];

export const USERS_DATA = [
  { nom: 'Lefèvre', prenom: 'Marc', email: 'm.lefevre@qsb.fr', agence: 'Lyon', role: 'Utilisateur', taux: 52, actif: true },
  { nom: 'Dubois', prenom: 'Claire', email: 'c.dubois@qsb.fr', agence: 'Lyon', role: 'Utilisateur', taux: 61, actif: true },
  { nom: 'Bernard', prenom: 'Alain', email: 'a.bernard@qsb.fr', agence: 'Villeurbanne', role: 'Utilisateur', taux: 48, actif: true },
  { nom: 'Morel', prenom: 'Sophie', email: 's.morel@qsb.fr', agence: 'Lyon', role: 'Utilisateur', taux: 55, actif: true },
  { nom: 'Pratt', prenom: 'Élise', email: 'e.pratt@qsb.fr', agence: 'Lyon', role: 'Administrateur', taux: 78, actif: true },
  { nom: 'Garnier', prenom: 'Thomas', email: 't.garnier@qsb.fr', agence: 'Grenoble', role: 'Administrateur', taux: 72, actif: true },
  { nom: 'Rousseau', prenom: 'Hélène', email: 'h.rousseau@qsb.fr', agence: 'Lyon', role: 'Super administrateur', taux: 95, actif: true },
  { nom: 'Petit', prenom: 'Julien', email: 'j.petit@qsb.fr', agence: 'Villeurbanne', role: 'Utilisateur', taux: 47, actif: false },
  { nom: 'Faure', prenom: 'Nadia', email: 'n.faure@qsb.fr', agence: 'Grenoble', role: 'Utilisateur', taux: 50, actif: false },
];

export const CONTACTS_DATA = [
  { raison: 'Groupe Mercier', type: 'Client', ref: 'Paul Mercier', email: 'p.mercier@groupe-mercier.fr', tel: '04 72 11 22 33', ville: 'Lyon', actif: true },
  { raison: 'Région Auvergne-Rhône-Alpes', type: 'Client', ref: 'Service bâti', email: 'bati@auvergnerhonealpes.fr', tel: '04 26 73 40 00', ville: 'Lyon', actif: true },
  { raison: 'Ville de Bron', type: 'Client', ref: 'M. Carel', email: 'technique@ville-bron.fr', tel: '04 72 36 13 13', ville: 'Bron', actif: true },
  { raison: 'Aménageur SPL Lyon', type: 'Client', ref: 'A. Roussel', email: 'a.roussel@spl-lyon.fr', tel: '04 78 92 55 10', ville: 'Lyon', actif: true },
  { raison: 'Bureau Études Thermiques', type: 'Fournisseur', ref: 'C. Vidal', email: 'contact@bet-thermique.fr', tel: '04 78 44 90 12', ville: 'Villeurbanne', actif: true },
  { raison: 'Sous-traitant Élec Pro', type: 'Fournisseur', ref: 'J. Marin', email: 'devis@elecpro.fr', tel: '04 72 60 18 40', ville: 'Vénissieux', actif: true },
  { raison: 'Transports Régionaux SARL', type: 'Fournisseur', ref: 'Accueil', email: 'logistique@transreg.fr', tel: '04 74 05 22 88', ville: 'Grenoble', actif: false },
  { raison: 'SIVU Est Lyonnais', type: 'Client', ref: 'Secrétariat', email: 'contact@sivu-est.fr', tel: '04 78 03 44 21', ville: 'Décines', actif: true },
];

export const AFFAIRES_DATA = [
  { nom: 'Réaménagement Siège — Lot CVC', client: 'Groupe Mercier', mission: 'Maîtrise d\u2019œuvre', cat: 'moe', statut: 'En cours', agence: 'Lyon', ca: '84 200', cout: '61 450', marge: '22 750', reste: null },
  { nom: 'Extension Ateliers — Lycée Nord', client: 'Région AURA', mission: 'Études', cat: 'etudes', statut: 'En cours', agence: 'Lyon', ca: '142 000', cout: '118 300', marge: '23 700', reste: null },
  { nom: 'Audit énergétique Tertiaire', client: 'Ville de Bron', mission: 'Diagnostic', cat: 'diag', statut: 'En cours', agence: 'Lyon', ca: '38 600', cout: '41 200', marge: '-2 600', reste: '9 400' },
  { nom: 'Suivi chantier — École Pasteur', client: 'Mairie de Vaulx', mission: 'Suivi de chantier', cat: 'suivi', statut: 'En cours', agence: 'Lyon', ca: '67 500', cout: '52 300', marge: '15 200', reste: '8 700' },
  { nom: 'Mission OPC — ZAC Sud', client: 'Aménageur SPL', mission: 'OPC', cat: 'opc', statut: 'En attente', agence: 'Villeurbanne', ca: '0', cout: '2 400', marge: '-2 400', reste: null },
  { nom: 'Réfection toiture — Gymnase Est', client: 'SIVU Est Lyonnais', mission: 'Maîtrise d\u2019œuvre', cat: 'moe', statut: 'Clôturée', agence: 'Lyon', ca: '56 900', cout: '44 100', marge: '12 800', reste: '0', closed: true },
];

export const RATES_BY_YEAR = {
  2026: [
    { type: 'Maîtrise d\u2019œuvre', fg: 22, mission: 8, used: 12 },
    { type: 'Études', fg: 18, mission: 6, used: 5 },
    { type: 'Diagnostic', fg: 15, mission: 5, used: 0 },
    { type: 'OPC', fg: 20, mission: 7, used: 3 },
    { type: 'Suivi de chantier', fg: 19, mission: 6, used: 4 },
  ],
  2025: [
    { type: 'Maîtrise d\u2019œuvre', fg: 21, mission: 8, used: 14 },
    { type: 'Études', fg: 18, mission: 6, used: 7 },
    { type: 'Diagnostic', fg: 14, mission: 5, used: 2 },
    { type: 'OPC', fg: 19, mission: 7, used: 4 },
    { type: 'Suivi de chantier', fg: 18, mission: 6, used: 5 },
  ],
  2024: [
    { type: 'Maîtrise d\u2019œuvre', fg: 20, mission: 7, used: 11 },
    { type: 'Études', fg: 17, mission: 6, used: 6 },
    { type: 'Diagnostic', fg: 14, mission: 5, used: 3 },
    { type: 'OPC', fg: 19, mission: 6, used: 2 },
    { type: 'Suivi de chantier', fg: 17, mission: 5, used: 4 },
  ],
};

export const FG_BY_TYPE = {
  'Maîtrise d\u2019œuvre': 22,
  'Études': 18,
  'Diagnostic': 15,
  'OPC': 20,
  'Suivi de chantier': 19,
};

export const CAT_COLORS = {
  etudes: '#60a5fa',
  moe: '#9cc33d',
  diag: '#a78bfa',
  opc: '#fb923c',
  suivi: '#fb923c',
};

export const NEG_COLOR = '#e0564e';

export const ROLE_USER = {
  user: { initials: 'ML', name: 'M. Lefèvre', role: 'Utilisateur' },
  admin: { initials: 'EP', name: 'E. Pratt', role: 'Administrateur' },
  superadmin: { initials: 'EP', name: 'E. Pratt', role: 'Super administrateur' },
};

export const ROLE_ADMIN_ONLY = ['collaborateurs', 'parametrage', 'contacts'];

export const eur = (n) => n.toLocaleString('fr-FR') + ' €';
export const eur0 = (n) => Math.round(n).toLocaleString('fr-FR') + ' €';
export const eur2 = (n) => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
