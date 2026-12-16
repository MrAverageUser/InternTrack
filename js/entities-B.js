/* entités : entreprises & offres*/
ENTITIES.companies={
    key:'companies',
    label:'Entreprises',
    fields: [
        {name : 'nom',  label:'Nom', type:'text' , rules:['required' , 'min:2'] },
        { name : 'secteur' , label:'Secteur' ,  type:'select', rules : ['required'], options: ['Informatique','Banque & Finance', 'Télécommunications', 'Énergie' , 'Logistique', 'Santé', 'Éducation']},
        {name:'ville' , label:'Ville' , type :'select',rules:['required'], options:['Casablanca', 'Rabat','Tanger', 'Marrakech' , 'Fès','Agadir']},
        { name : 'email', label: 'Email', type :'email' , rules:['required' , 'email'] },
        {name: 'telephone', label:'Téléphone', type:'tel', rules:['required', 'phone'] },
        { name: 'siteWeb', label:'Site Web', type:'text',rules: [] },
    ],
    columns:['nom', 'secteur', 'ville', 'email','telephone'],
    filters:['secteur','ville'],
    searchable:['nom','email'],
    related:[
        {entity: 'offers', fk:'companyId', display:'titre', label:'Offres de cette entreprise'}
    ],
    permissions: {admin:['c' , 'r' , 'u' , 'd'], user:['r']},
    seed:[
        { id: 1,  nom: 'TechNova',         secteur: 'Informatique',       ville: 'Casablanca', email: 'contact@technova.ma',   telephone: '0612345601', siteWeb: 'https://technova.ma' },
    { id: 2,  nom: 'AtlasSoft',        secteur: 'Informatique',       ville: 'Rabat',      email: 'info@atlassoft.ma',     telephone: '0612345602', siteWeb: 'https://atlassoft.ma' },
    { id: 3,  nom: 'DataPulse',        secteur: 'Informatique',       ville: 'Casablanca', email: 'rh@datapulse.ma',       telephone: '0612345603', siteWeb: 'https://datapulse.ma' },
    { id: 4,  nom: 'CasaBank Digital', secteur: 'Banque & Finance',   ville: 'Casablanca', email: 'stages@casabank.ma',    telephone: '0612345604', siteWeb: 'https://casabank.ma' },
    { id: 5,  nom: 'FinTrust',         secteur: 'Banque & Finance',   ville: 'Rabat',      email: 'carrieres@fintrust.ma', telephone: '0612345605', siteWeb: 'https://fintrust.ma' },
    { id: 6,  nom: 'TeleMaroc Services', secteur: 'Télécommunications', ville: 'Rabat',    email: 'rh@telemaroc.ma',       telephone: '0612345606', siteWeb: 'https://telemaroc.ma' },
    { id: 7,  nom: 'NetConnect',       secteur: 'Télécommunications', ville: 'Tanger',     email: 'jobs@netconnect.ma',    telephone: '0612345607', siteWeb: 'https://netconnect.ma' },
    { id: 8,  nom: 'EnergiePlus',      secteur: 'Énergie',            ville: 'Marrakech',  email: 'contact@energieplus.ma', telephone: '0612345608', siteWeb: 'https://energieplus.ma' },
    { id: 9,  nom: 'SolarAtlas',       secteur: 'Énergie',            ville: 'Agadir',     email: 'rh@solaratlas.ma',      telephone: '0612345609', siteWeb: 'https://solaratlas.ma' },
    { id: 10, nom: 'LogiTrans',        secteur: 'Logistique',         ville: 'Tanger',     email: 'stages@logitrans.ma',   telephone: '0612345610', siteWeb: 'https://logitrans.ma' },
    { id: 11, nom: 'SanteCare',        secteur: 'Santé',              ville: 'Casablanca', email: 'rh@santecare.ma',       telephone: '0612345611', siteWeb: 'https://santecare.ma' },
    { id: 12, nom: 'EduLearn',         secteur: 'Éducation',          ville: 'Fès',        email: 'contact@edulearn.ma',   telephone: '0612345612', siteWeb: 'https://edulearn.ma' }
    ]
};
 
ENTITIES.offers = {
    key: 'offers',
    label: 'Offres de stage',
    fields: [
        {name:'titre', label:'Titre',  type:'text', rules: ['required','min:5']},
        { name : 'companyId', label: 'Entreprise', type:'relation' , rules: ['required'], relation: {entity: 'companies', display : 'nom'} },
        { name: 'type' , label: 'Type de stage', type:'select' ,rules: ['required'], options : ['PFA', 'PFE', 'Observation','Été'] },
        { name: 'duree', label : 'Durée (mois)', type : 'number', rules :['required', 'range:1,12']},
        { name: 'datePublication' , label:'Date de publication', type:'date' , rules: ['required', 'date']},
        { name: 'dateLimite' , label: 'Date limite', type: 'date', rules: ['required', 'date']},
        { name: 'statut', label:'Statut', type:'select', rules: ['required'], options: ['Publiée', 'Clôturée', 'Brouillon']}
    ],
    columns:['titre','companyId', 'type' , 'dateLimite', 'statut'],
    filters:['type' , 'statut'],
    searchable:['titre'],
    related:[],
    permissions:{admin: ['c','r' ,'u','d'], user:['r']},
    seed:[
         { id: 1,  titre: 'Développeur web front-end',          companyId: 1,  type: 'PFA',         duree: 2, datePublication: '2026-09-05', dateLimite: '2026-10-15', statut: 'Clôturée' },
         { id: 2,  titre: 'Développeur Java Spring',            companyId: 2,  type: 'PFE',         duree: 6, datePublication: '2026-09-12', dateLimite: '2026-11-30', statut: 'Publiée' },
         { id: 3,  titre: 'Analyste de données',                companyId: 3,  type: 'PFE',         duree: 6, datePublication: '2026-09-20', dateLimite: '2026-12-15', statut: 'Publiée' },
         { id: 4,  titre: 'Stage Power BI et reporting',        companyId: 3,  type: 'Été',         duree: 2, datePublication: '2026-10-02', dateLimite: '2027-05-30', statut: 'Publiée' },
         { id: 5,  titre: 'Développeur mobile Flutter',         companyId: 1,  type: 'PFA',         duree: 3, datePublication: '2026-10-05', dateLimite: '2026-11-20', statut: 'Clôturée' },
         { id: 6,  titre: 'Analyste risques',                   companyId: 4,  type: 'PFE',         duree: 6, datePublication: '2026-10-08', dateLimite: '2027-01-31', statut: 'Publiée' },
         { id: 7,  titre: 'Support applicatif bancaire',        companyId: 4,  type: 'Observation', duree: 1, datePublication: '2026-10-10', dateLimite: '2026-12-20', statut: 'Publiée' },
         { id: 8,  titre: 'Audit informatique',                 companyId: 5,  type: 'PFE',         duree: 5, datePublication: '2026-10-14', dateLimite: '2027-01-15', statut: 'Publiée' },
         { id: 9,  titre: 'Administrateur réseaux',             companyId: 6,  type: 'PFA',         duree: 3, datePublication: '2026-10-18', dateLimite: '2026-12-10', statut: 'Clôturée' },
         { id: 10, titre: 'Ingénieur réseaux 5G',               companyId: 6,  type: 'PFE',         duree: 6, datePublication: '2026-10-22', dateLimite: '2027-02-28', statut: 'Publiée' },
         { id: 11, titre: 'Technicien infrastructure',          companyId: 7,  type: 'Observation', duree: 1, datePublication: '2026-10-25', dateLimite: '2026-11-25', statut: 'Clôturée' },
         { id: 12, titre: 'Cybersécurité et supervision SOC',   companyId: 7,  type: 'PFE',         duree: 6, datePublication: '2026-11-01', dateLimite: '2027-03-15', statut: 'Publiée' },
         { id: 13, titre: 'Monitoring énergétique IoT',         companyId: 8,  type: 'PFE',         duree: 6, datePublication: '2026-11-03', dateLimite: '2027-02-15', statut: 'Publiée' },
         { id: 14, titre: 'Tableau de bord de consommation',    companyId: 9,  type: 'PFA',         duree: 2, datePublication: '2026-11-05', dateLimite: '2026-12-30', statut: 'Publiée' },
         { id: 15, titre: 'Suivi de maintenance solaire',       companyId: 9,  type: 'Été',         duree: 2, datePublication: '2026-11-08', dateLimite: '2027-06-01', statut: 'Brouillon' },
         { id: 16, titre: 'Optimisation de tournées',           companyId: 10, type: 'PFE',         duree: 5, datePublication: '2026-11-10', dateLimite: '2027-01-20', statut: 'Publiée' },
         { id: 17, titre: 'ERP logistique',                     companyId: 10, type: 'PFA',         duree: 3, datePublication: '2026-11-12', dateLimite: '2026-12-25', statut: 'Publiée' },
         { id: 18, titre: "Système d'information hospitalier",  companyId: 11, type: 'PFE',         duree: 6, datePublication: '2026-11-15', dateLimite: '2027-02-10', statut: 'Publiée' },
         { id: 19, titre: 'Application de santé mobile',        companyId: 11, type: 'PFA',         duree: 3, datePublication: '2026-11-18', dateLimite: '2027-01-05', statut: 'Publiée' },
         { id: 20, titre: 'Plateforme e-learning',              companyId: 12, type: 'PFE',         duree: 6, datePublication: '2026-11-20', dateLimite: '2027-03-01', statut: 'Publiée' },
         { id: 21, titre: 'Développeur Moodle',                 companyId: 12, type: 'Été',         duree: 2, datePublication: '2026-11-22', dateLimite: '2027-05-15', statut: 'Brouillon' },
         { id: 22, titre: 'Développeur full-stack JavaScript',  companyId: 1,  type: 'PFE',         duree: 6, datePublication: '2026-12-01', dateLimite: '2027-03-31', statut: 'Publiée' },
         { id: 23, titre: 'Data engineer',                      companyId: 2,  type: 'PFE',         duree: 6, datePublication: '2026-12-02', dateLimite: '2027-03-20', statut: 'Publiée' },
         { id: 24, titre: 'Test logiciel et assurance qualité', companyId: 5,  type: 'PFA',         duree: 2, datePublication: '2026-12-05', dateLimite: '2027-02-05', statut: 'Publiée' }
    ]
};