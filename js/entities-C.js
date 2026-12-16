/* StageLink - entities-C.js (membre C)
   Entités : supervisors (encadrants) et evaluations
   Dépend de : ENTITIES, déclaré dans common.js (membre A) */

ENTITIES.supervisors = {
    key: 'supervisors',
    label: 'Encadrants',
    fields: [
        { name: 'nom',        label: 'Nom',            type: 'text',   rules: ['required', 'min:2'] },
        { name: 'prenom',     label: 'Prénom',         type: 'text',   rules: ['required', 'min:2'] },
        { name: 'email',      label: 'Email',          type: 'email',  rules: ['required', 'email'] },
        { name: 'telephone',  label: 'Téléphone',      type: 'tel',    rules: ['required', 'phone'] },
        { name: 'type',       label: 'Type',           type: 'select', rules: ['required'],
          options: ['Académique', 'Professionnel'] },
        { name: 'specialite', label: 'Spécialité',     type: 'text',   rules: ['required', 'min:3'] }
    ],
    columns: ['nom', 'prenom', 'email', 'type', 'specialite'],
    filters: ['type', 'specialite'],
    searchable: ['nom', 'prenom', 'email'],
    related: [
        { entity: 'students', fk: 'supervisorId', display: 'nom', label: 'Étudiants encadrés' }
    ],
    permissions: { admin: ['c', 'r', 'u', 'd'], user: ['r'] },
    seed: [
        { id: 1, nom: 'Mansouri',   prenom: 'Karim',  email: 'k.mansouri@emsi-edu.ma',      telephone: '0661234510', type: 'Académique',    specialite: 'Génie logiciel et web' },
        { id: 2, nom: 'El Idrissi', prenom: 'Salma',  email: 'salma.elidrissi@techcorp.ma', telephone: '0662881942', type: 'Professionnel', specialite: 'Développement fullstack' },
        { id: 3, nom: 'Chraibi',    prenom: 'Nadia',  email: 'n.chraibi@emsi-edu.ma',       telephone: '0664109233', type: 'Académique',    specialite: 'Réseaux et sécurité' },
        { id: 4, nom: 'Tazi',       prenom: 'Mehdi',  email: 'm.tazi@dataflow.ma',          telephone: '0670451108', type: 'Professionnel', specialite: 'Architecture de données' },
        { id: 5, nom: 'Berrada',    prenom: 'Omar',   email: 'o.berrada@emsi-edu.ma',       telephone: '0661990471', type: 'Académique',    specialite: 'Intelligence artificielle' }
    ]
};

ENTITIES.evaluations = {
    key: 'evaluations',
    label: 'Évaluations',
    fields: [
        { name: 'studentId',    label: 'Étudiant',      type: 'relation', rules: ['required'],
          relation: { entity: 'students', display: 'nom' } },
        { name: 'supervisorId', label: 'Encadrant',     type: 'relation', rules: ['required'],
          relation: { entity: 'supervisors', display: 'nom' } },
        { name: 'date',         label: 'Date',          type: 'date',     rules: ['required', 'date'] },
        { name: 'note',         label: 'Note (/20)',    type: 'number',   rules: ['required', 'range:0,20'] },
        { name: 'appreciation', label: 'Appréciation',  type: 'select',   rules: ['required'],
          options: ['Excellent', 'Très bien', 'Bien', 'Passable', 'Insuffisant'] },
        { name: 'remarques',    label: 'Remarques',     type: 'textarea', rules: [] }
    ],
    columns: ['studentId', 'supervisorId', 'date', 'note', 'appreciation'],
    filters: ['appreciation', 'supervisorId'],
    searchable: ['remarques'],
    related: [],
    permissions: { admin: ['c', 'r', 'u', 'd'], user: ['r'] },
    // Les studentId (1 à 12) doivent exister dans les étudiants de A
    seed: [
        { id: 1,  studentId: 1,  supervisorId: 1, date: '2026-11-28', note: 17.5, appreciation: 'Excellent',   remarques: 'Excellent travail d’architecture front-end et bonne autonomie.' },
        { id: 2,  studentId: 2,  supervisorId: 2, date: '2026-12-01', note: 15,   appreciation: 'Très bien',   remarques: 'Bonne intégration dans l’équipe technique, livrables respectés.' },
        { id: 3,  studentId: 3,  supervisorId: 3, date: '2026-12-04', note: 13.5, appreciation: 'Bien',        remarques: 'Rapport intermédiaire reçu, soutenance finale à venir.' },
        { id: 4,  studentId: 4,  supervisorId: 4, date: '2026-12-06', note: 9.5,  appreciation: 'Insuffisant', remarques: 'Cahier des charges partiellement couvert, compléments demandés.' },
        { id: 5,  studentId: 5,  supervisorId: 1, date: '2026-12-09', note: 18,   appreciation: 'Excellent',   remarques: 'Très bonne maîtrise technique et présentation claire.' },
        { id: 6,  studentId: 6,  supervisorId: 2, date: '2026-12-10', note: 14,   appreciation: 'Très bien',   remarques: 'Travail sérieux, bonne communication avec le tuteur.' },
        { id: 7,  studentId: 7,  supervisorId: 3, date: '2026-12-11', note: 11,   appreciation: 'Passable',    remarques: 'Résultats corrects mais manque d’initiative.' },
        { id: 8,  studentId: 8,  supervisorId: 5, date: '2026-12-12', note: 16.5, appreciation: 'Excellent',   remarques: 'Modèle de classification bien documenté.' },
        { id: 9,  studentId: 9,  supervisorId: 4, date: '2026-12-13', note: 12.5, appreciation: 'Bien',        remarques: 'Bonne progression sur la partie données.' },
        { id: 10, studentId: 10, supervisorId: 5, date: '2026-12-14', note: 15.5, appreciation: 'Très bien',   remarques: 'Présentation structurée et résultats probants.' },
        { id: 11, studentId: 11, supervisorId: 1, date: '2026-12-15', note: 10,   appreciation: 'Passable',    remarques: 'Livrables fournis avec retard.' },
        { id: 12, studentId: 12, supervisorId: 2, date: '2026-12-16', note: 13,   appreciation: 'Bien',        remarques: 'Autonomie satisfaisante sur le projet.' }
    ]
};