
const EntitiesA = {

    /* ---------- Valeurs autorisées (doivent correspondre EXACTEMENT
       aux clés de CrudEngine.BADGES pour avoir les bonnes couleurs) ---------- */
    NIVEAUX: ['1ère année', '2ème année', '3ème année', '4ème année', '5ème année'],
    STATUTS_ETUDIANT: ['Cherche', 'En stage', 'Terminé'],
    STATUTS_CANDIDATURE: ['En attente', 'Entretien', 'Acceptée', 'Refusée'],

    /* ---------- Entité 1 : Étudiants ---------- */
    etudiants: {
        key: 'etudiants',
        label: 'Étudiants',
        columns: ['nom', 'prenom', 'email', 'niveau', 'filiere', 'statut'],
        filters: ['niveau', 'filiere', 'statut'],
        fields: [
            { name: 'nom',       label: 'Nom',       type: 'text',  rules: ['required', 'min:2'] },
            { name: 'prenom',    label: 'Prénom',    type: 'text',  rules: ['required', 'min:2'] },
            { name: 'email',     label: 'E-mail',    type: 'email', rules: ['required', 'email'] },
            { name: 'telephone', label: 'Téléphone', type: 'tel',   rules: ['required', 'phone'] },
            { name: 'niveau',    label: 'Niveau',    type: 'select', rules: ['required'],
              options: ['1ère année', '2ème année', '3ème année', '4ème année', '5ème année'] },
            { name: 'filiere',   label: 'Filière',   type: 'text',  rules: ['required', 'min:2'] },
            { name: 'statut',    label: 'Statut',    type: 'select', rules: ['required'],
              options: ['Cherche', 'En stage', 'Terminé'] }
        ],
        // Affiché dans la fenêtre « Détails » d'un étudiant
        related: [
            { entity: 'candidatures', fk: 'etudiant', display: 'date', label: 'Candidatures' }
        ]
    },

    /* ---------- Entité 2 : Candidatures ---------- */
    candidatures: {
        key: 'candidatures',
        label: 'Candidatures',
        columns: ['etudiant', 'offreId', 'date', 'statut', 'noteCv'],
        filters: ['statut', 'offreId'],
        fields: [
            { name: 'etudiant', label: 'Étudiant', type: 'relation', rules: ['required'],
              relation: { entity: 'etudiants', display: 'nom' } },
            { name: 'offreId',  label: 'Offre',    type: 'relation', rules: ['required'],
              relation: { entity: 'offres', display: 'titre' } },
            { name: 'date',     label: 'Date de candidature', type: 'date', rules: ['required', 'date'] },
            { name: 'statut',   label: 'Statut',   type: 'select', rules: ['required'],
              options: ['En attente', 'Entretien', 'Acceptée', 'Refusée'] },
            { name: 'noteCv',   label: 'Note du CV (sur 20)', type: 'number', rules: ['required', 'range:0,20'] }
        ]
    },

    /* ---------- Données de démonstration ---------- */
    SEED_ETUDIANTS: [
        { nom: 'Alaoui',  prenom: 'Sara',    email: 'sara.alaoui-etu@stagelink.ma',  telephone: '0612345678', niveau: '3ème année', filiere: 'Informatique',      statut: 'Cherche' },
        { nom: 'Benani',  prenom: 'Youssef', email: 'youssef.benani-etu@stagelink.ma', telephone: '0623456789', niveau: '4ème année', filiere: 'Génie civil',       statut: 'En stage' },
        { nom: 'Chraibi', prenom: 'Imane',   email: 'imane.chraibi-etu@stagelink.ma', telephone: '0634567890', niveau: '2ème année', filiere: 'Gestion',           statut: 'Cherche' },
        { nom: 'Drissi',  prenom: 'Omar',    email: 'omar.drissi-etu@stagelink.ma',   telephone: '0645678901', niveau: '5ème année', filiere: 'Informatique',      statut: 'Terminé' },
        { nom: 'El Fassi', prenom: 'Lina',   email: 'lina.elfassi-etu@stagelink.ma',  telephone: '0656789012', niveau: '3ème année', filiere: 'Marketing',         statut: 'En stage' },
        { nom: 'Haddad',  prenom: 'Karim',   email: 'karim.haddad-etu@stagelink.ma',  telephone: '0667890123', niveau: '1ère année', filiere: 'Électronique',      statut: 'Cherche' }
    ],

    // etudiant = id de l'étudiant (1 à 6), offreId = id d'une offre (1 à 4)
    SEED_CANDIDATURES: [
        { etudiant: 1, offreId: 1, date: '2026-11-03', statut: 'Entretien',  noteCv: 16 },
        { etudiant: 1, offreId: 2, date: '2026-11-10', statut: 'En attente', noteCv: 14 },
        { etudiant: 2, offreId: 3, date: '2026-10-21', statut: 'Acceptée',   noteCv: 17 },
        { etudiant: 3, offreId: 4, date: '2026-11-18', statut: 'En attente', noteCv: 12 },
        { etudiant: 4, offreId: 1, date: '2026-09-30', statut: 'Acceptée',   noteCv: 18 },
        { etudiant: 5, offreId: 2, date: '2026-10-05', statut: 'Refusée',    noteCv: 9 },
        { etudiant: 6, offreId: 3, date: '2026-12-01', statut: 'En attente', noteCv: 13 },
        { etudiant: 3, offreId: 1, date: '2026-12-04', statut: 'Refusée',    noteCv: 10 }
    ],

    /* Charge les données de démo seulement si les tableaux sont vides.
       Storage.add attribue les ids 1, 2, 3… dans l'ordre : les liens
       etudiant -> id restent donc cohérents. */
    init() {
        // Couleurs des badges pour les statuts propres à nos entités
        if (typeof CrudEngine !== 'undefined') {
            Object.assign(CrudEngine.BADGES, {
                'Cherche': 'badge-warning',
                'En stage': 'badge-info',
                'Terminé': 'badge-success',
                'Entretien': 'badge-info'
            });
        }

        if (!(Storage.getAll('etudiants') || []).length) {
            this.SEED_ETUDIANTS.forEach(e => Storage.add('etudiants', Object.assign({}, e)));
        }
        if (!(Storage.getAll('candidatures') || []).length) {
            this.SEED_CANDIDATURES.forEach(c => Storage.add('candidatures', Object.assign({}, c)));
        }
    },

    /* ---------- Opérations utiles ---------- */
    getEtudiant(id) {
        return (Storage.getAll('etudiants') || []).find(e => String(e.id) === String(id));
    },

    nomComplet(id) {
        const e = this.getEtudiant(id);
        return e ? e.prenom + ' ' + e.nom : '—';
    },

    candidaturesDe(etudiantId) {
        return (Storage.getAll('candidatures') || []).filter(c => String(c.etudiant) === String(etudiantId));
    },

    // Supprime un étudiant ET ses candidatures (évite les candidatures orphelines)
    supprimerEtudiant(id) {
        this.candidaturesDe(id).forEach(c => Storage.remove('candidatures', c.id));
        Storage.remove('etudiants', id);
    },

    /* ---------- Statistiques (pour charts-a.js) ---------- */
    // Retourne { labels: [...], values: [...] }
    compter(entityKey, field, ordre) {
        const items = Storage.getAll(entityKey) || [];
        const labels = ordre.slice();
        const values = labels.map(l => items.filter(i => i[field] === l).length);
        return { labels: labels, values: values };
    },

    etudiantsParStatut() {
        return this.compter('etudiants', 'statut', this.STATUTS_ETUDIANT);
    },

    candidaturesParStatut() {
        return this.compter('candidatures', 'statut', this.STATUTS_CANDIDATURE);
    },

    // Moyenne des notes de CV (0 s'il n'y a aucune candidature)
    moyenneNoteCv() {
        const items = Storage.getAll('candidatures') || [];
        if (!items.length) return 0;
        const somme = items.reduce((s, c) => s + (Number(c.noteCv) || 0), 0);
        return Math.round((somme / items.length) * 10) / 10;
    }
};

// Les données de démo sont chargées dès que la page est prête
document.addEventListener('DOMContentLoaded', () => EntitiesA.init());