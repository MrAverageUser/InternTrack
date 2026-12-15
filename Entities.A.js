/* StageLink - entities-A.js (membre A)
   Entités : students (étudiants) et applications (candidatures)
   Dépend de : ENTITIES, déclaré dans common.js (membre A) */

ENTITIES.students = {
    key: 'students',
    label: 'Étudiants',
    fields: [
        { name: 'nom',          label: 'Nom',        type: 'text',   rules: ['required', 'min:2'] },
        { name: 'prenom',       label: 'Prénom',     type: 'text',   rules: ['required', 'min:2'] },
        { name: 'email',        label: 'E-mail',     type: 'email',  rules: ['required', 'email'] },
        { name: 'telephone',    label: 'Téléphone',  type: 'tel',    rules: ['required', 'phone'] },
        { name: 'filiere',      label: 'Filière',    type: 'select', rules: ['required'],
          options: ['Informatique', 'Génie civil', 'Gestion', 'Marketing', 'Électronique'] },
        { name: 'niveau',       label: 'Niveau',     type: 'select', rules: ['required'],
          options: ['1ère année', '2ème année', '3ème année', '4ème année', '5ème année'] },
        { name: 'ville',        label: 'Ville',      type: 'select', rules: ['required'],
          options: ['Casablanca', 'Rabat', 'Tanger', 'Marrakech', 'Fès', 'Agadir'] },
        { name: 'supervisorId', label: 'Encadrant',  type: 'relation', rules: [],
          relation: { entity: 'supervisors', display: 'nom' } }
    ],
    columns: ['nom', 'prenom', 'email', 'filiere', 'niveau', 'ville'],
    filters: ['filiere', 'niveau'],
    searchable: ['nom', 'prenom', 'email'],
    related: [
        { entity: 'applications', fk: 'studentId', display: 'date', label: 'Candidatures de cet étudiant' }
    ],
    permissions: { admin: ['c', 'r', 'u', 'd'], user: ['r'] },
    seed: [
        { id: 1,  nom: 'Alaoui',   prenom: 'Sara',    email: 'sara.alaoui@stagelink.ma',    telephone: '0623456701', filiere: 'Informatique', niveau: '3ème année', ville: 'Casablanca', supervisorId: 1 },
        { id: 2,  nom: 'Benani',   prenom: 'Youssef', email: 'youssef.benani@stagelink.ma', telephone: '0623456702', filiere: 'Génie civil',  niveau: '4ème année', ville: 'Rabat',      supervisorId: 3 },
        { id: 3,  nom: 'Chraibi',  prenom: 'Imane',   email: 'imane.chraibi@stagelink.ma',  telephone: '0623456703', filiere: 'Gestion',      niveau: '2ème année', ville: 'Casablanca', supervisorId: 2 },
        { id: 4,  nom: 'Drissi',   prenom: 'Omar',    email: 'omar.drissi@stagelink.ma',    telephone: '0623456704', filiere: 'Informatique', niveau: '5ème année', ville: 'Tanger',     supervisorId: 4 },
        { id: 5,  nom: 'El Fassi', prenom: 'Lina',    email: 'lina.elfassi@stagelink.ma',   telephone: '0623456705', filiere: 'Marketing',    niveau: '3ème année', ville: 'Fès',        supervisorId: 2 },
        { id: 6,  nom: 'Haddad',   prenom: 'Karim',   email: 'karim.haddad@stagelink.ma',   telephone: '0623456706', filiere: 'Électronique', niveau: '1ère année', ville: 'Marrakech',  supervisorId: 3 },
        { id: 7,  nom: 'Amrani',   prenom: 'Salma',   email: 'salma.amrani@stagelink.ma',   telephone: '0623456707', filiere: 'Informatique', niveau: '4ème année', ville: 'Casablanca', supervisorId: 5 },
        { id: 8,  nom: 'Berrada',  prenom: 'Mehdi',   email: 'mehdi.berrada@stagelink.ma',  telephone: '0623456708', filiere: 'Informatique', niveau: '5ème année', ville: 'Rabat',      supervisorId: 5 },
        { id: 9,  nom: 'Tahiri',   prenom: 'Nour',    email: 'nour.tahiri@stagelink.ma',    telephone: '0623456709', filiere: 'Gestion',      niveau: '3ème année', ville: 'Agadir',     supervisorId: 4 },
        { id: 10, nom: 'Zniber',   prenom: 'Adam',    email: 'adam.zniber@stagelink.ma',    telephone: '0623456710', filiere: 'Électronique', niveau: '4ème année', ville: 'Casablanca', supervisorId: 1 },
        { id: 11, nom: 'Lahlou',   prenom: 'Ghita',   email: 'ghita.lahlou@stagelink.ma',   telephone: '0623456711', filiere: 'Marketing',    niveau: '2ème année', ville: 'Tanger',     supervisorId: 2 },
        { id: 12, nom: 'Ouali',    prenom: 'Reda',    email: 'reda.ouali@stagelink.ma',     telephone: '0623456712', filiere: 'Génie civil',  niveau: '3ème année', ville: 'Fès',        supervisorId: 3 }
    ]
};

ENTITIES.applications = {
    key: 'applications',
    label: 'Candidatures',
    fields: [
        { name: 'studentId',        label: 'Étudiant',             type: 'relation', rules: ['required'],
          relation: { entity: 'students', display: 'nom' } },
        { name: 'offerId',          label: 'Offre',                type: 'relation', rules: ['required'],
          relation: { entity: 'offers', display: 'titre' } },
        { name: 'date',             label: 'Date de candidature',  type: 'date',     rules: ['required', 'date'] },
        { name: 'lettreMotivation', label: 'Lettre de motivation', type: 'textarea', rules: ['required', 'min:20'] },
        { name: 'noteCv',           label: 'Note du CV (/20)',     type: 'number',   rules: ['required', 'range:0,20'] },
        { name: 'statut',           label: 'Statut',               type: 'select',   rules: ['required'],
          options: ['En attente', 'Acceptée', 'Refusée'] }
    ],
    columns: ['studentId', 'offerId', 'date', 'statut', 'noteCv'],
    filters: ['statut', 'offerId'],
    searchable: ['lettreMotivation'],
    related: [],
    permissions: { admin: ['c', 'r', 'u', 'd'], user: ['r'] },
    // studentId : 1 à 12 (étudiants ci-dessus), offerId : 1 à 24 (offres de entities-B.js)
    seed: [
        { id: 1,  studentId: 1,  offerId: 22, date: '2026-12-03', lettreMotivation: 'Passionnée par le développement web, je souhaite rejoindre votre équipe pour mon projet de fin d’études.', noteCv: 16, statut: 'En attente' },
        { id: 2,  studentId: 1,  offerId: 2,  date: '2026-11-10', lettreMotivation: 'Mon parcours en Java et Spring correspond au profil recherché pour ce stage.',                            noteCv: 14, statut: 'Refusée' },
        { id: 3,  studentId: 2,  offerId: 14, date: '2026-11-12', lettreMotivation: 'Je souhaite appliquer mes compétences en modélisation à des projets de suivi de consommation.',            noteCv: 17, statut: 'Acceptée' },
        { id: 4,  studentId: 3,  offerId: 6,  date: '2026-11-18', lettreMotivation: 'Étudiante en gestion, je suis intéressée par l’analyse des risques dans le secteur bancaire.',          noteCv: 12, statut: 'En attente' },
        { id: 5,  studentId: 4,  offerId: 3,  date: '2026-09-30', lettreMotivation: 'Mon goût pour l’analyse de données et mon expérience en Python me motivent pour ce poste.',             noteCv: 18, statut: 'Acceptée' },
        { id: 6,  studentId: 5,  offerId: 19, date: '2026-11-20', lettreMotivation: 'Je souhaite contribuer à la communication d’une application de santé mobile.',                            noteCv: 9,  statut: 'Refusée' },
        { id: 7,  studentId: 6,  offerId: 11, date: '2026-10-28', lettreMotivation: 'Étudiant en électronique, je souhaite découvrir le travail sur les infrastructures réseau.',             noteCv: 13, statut: 'Refusée' },
        { id: 8,  studentId: 7,  offerId: 23, date: '2026-12-04', lettreMotivation: 'Mon projet de fin d’études en data engineering correspond parfaitement à cette offre.',                  noteCv: 17, statut: 'En attente' },
        { id: 9,  studentId: 8,  offerId: 12, date: '2026-11-05', lettreMotivation: 'La cybersécurité est mon domaine de prédilection, et ce stage est l’occasion de le pratiquer.',          noteCv: 15, statut: 'Acceptée' },
        { id: 10, studentId: 9,  offerId: 17, date: '2026-11-14', lettreMotivation: 'Je souhaite mettre mes compétences en gestion au service de l’optimisation logistique.',                  noteCv: 11, statut: 'En attente' },
        { id: 11, studentId: 10, offerId: 13, date: '2026-11-06', lettreMotivation: 'Mes connaissances en électronique embarquée me permettront de contribuer au monitoring IoT.',             noteCv: 16, statut: 'Acceptée' },
        { id: 12, studentId: 11, offerId: 20, date: '2026-11-22', lettreMotivation: 'Je suis motivée par la promotion d’une plateforme d’apprentissage en ligne.',                             noteCv: 12, statut: 'En attente' },
        { id: 13, studentId: 12, offerId: 16, date: '2026-11-11', lettreMotivation: 'Étudiant en génie civil, je souhaite m’initier à l’optimisation de tournées de transport.',              noteCv: 10, statut: 'Refusée' },
        { id: 14, studentId: 4,  offerId: 8,  date: '2026-10-20', lettreMotivation: 'Ma formation en informatique me prépare à une mission d’audit des systèmes d’information.',             noteCv: 15, statut: 'Acceptée' },
        { id: 15, studentId: 7,  offerId: 10, date: '2026-11-02', lettreMotivation: 'Les réseaux 5G sont au cœur de mon projet professionnel et de mes études.',                              noteCv: 14, statut: 'Refusée' },
        { id: 16, studentId: 8,  offerId: 24, date: '2026-12-06', lettreMotivation: 'Je souhaite me spécialiser dans l’assurance qualité logicielle grâce à ce stage.',                         noteCv: 13, statut: 'En attente' }
    ]
};
