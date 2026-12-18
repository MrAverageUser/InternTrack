/* ==========================================================
   StageLink - common.js  (membre A)
   Blocs : 1 ENTITIES · 2 Auth · 3 Storage · 4 Validators
   Doit être chargé EN PREMIER (avant entities-*.js et layout.js).
   ========================================================== */

/* ===== 1. ENTITIES : registre rempli par entities-A/B/C.js ===== */
const ENTITIES = {};

/* ===== 2. AUTH : les 2 comptes du sujet, comptes inscrits, session, droits ===== */
const PAGE_LOGIN = 'index.html';
const PAGE_ADMIN = 'dashboard.html';   // espace administrateur
const PAGE_STUDENT = 'student.html';  // espace étudiant (offres + dépôt du CV)

const USERS = [
    { email: 'admin@app.com', password: 'admin123', role: 'admin', name: 'Responsable' },
    { email: 'user@app.com',  password: 'user123',  role: 'user',  name: 'Étudiant' }
];

const Auth = {
    SESSION_KEY: 'stagelink_session',
    ACCOUNTS_KEY: 'accounts',

    // Comptes créés avec le formulaire d'inscription (clé "accounts", écrite par login.js)
    getStoredAccounts() {
        try {
            return JSON.parse(localStorage.getItem(this.ACCOUNTS_KEY) || '[]');
        } catch (e) {
            return [];
        }
    },

    // Vérifie les identifiants dans les 2 comptes du sujet, puis dans les comptes inscrits.
    // Retourne true / false (la redirection se fait dans login.js)
    login(email, password) {
        const wanted = String(email || '').trim().toLowerCase();
        let user = USERS.find(u => u.email === wanted && u.password === password);

        if (!user) {
            const account = this.getStoredAccounts().find(a => a.email === wanted && a.password === password);
            if (account) {
                user = {
                    email: account.email,
                    // Les permissions des entités connaissent seulement "admin" et "user"
                    role: account.role === 'admin' ? 'admin' : 'user',
                    name: ((account.firstname || '') + ' ' + (account.lastname || '')).trim() || account.email
                };
            }
        }
        if (!user) return false;

        // On ne garde jamais le mot de passe dans la session
        sessionStorage.setItem(this.SESSION_KEY, JSON.stringify({
            email: user.email,
            role: user.role,
            name: user.name
        }));
        return true;
    },

    // Supprime la session (la redirection est faite par layout.js)
    logout() {
        sessionStorage.removeItem(this.SESSION_KEY);
    },

    // { email, role, name } ou null
    getUser() {
        try {
            return JSON.parse(sessionStorage.getItem(this.SESSION_KEY) || 'null');
        } catch (e) {
            return null;
        }
    },

    // En haut de chaque page protégée : redirige vers la connexion si personne n'est connecté
       homePage(user) {
        return user && user.role === 'admin' ? 'dashboard.html' : 'student.html';
    },

    requireAuth(role) {
        const user = this.getUser();
        if (!user) {
            window.location.href = PAGE_LOGIN;
            return;
        }
        if (role && user.role !== role) {
            window.location.href = this.homePage(user);
        }
    },

    // Page d'accueil selon le rôle : l'administrateur va au tableau de bord, l'étudiant à son espace
    homePage() {
        const user = this.getUser();
        return user && user.role === 'admin' ? PAGE_ADMIN : PAGE_STUDENT;
    },

    // En haut d'une page réservée à un rôle : non connecté -> connexion, mauvais rôle -> sa propre page
    requireRole(role) {
        const user = this.getUser();
        if (!user) {
            window.location.href = PAGE_LOGIN;
        } else if (user.role !== role) {
            window.location.href = this.homePage();
        }
    },

    // Droits lus dans la config de l'entité : permissions: { admin: ['c','r','u','d'], user: ['r'] }
    // action : 'c' créer, 'r' lire, 'u' modifier, 'd' supprimer
    can(entityKey, action) {
        const user = this.getUser();
        const config = ENTITIES[entityKey];
        if (!user || !config || !config.permissions) return false;
        return (config.permissions[user.role] || []).includes(action);
    }
};

/* ===== 3. STORAGE : lecture / écriture dans le localStorage ===== */
const Storage = {
    PREFIX: 'stagelink_',

    getAll(entity) {
        try {
            return JSON.parse(localStorage.getItem(this.PREFIX + entity) || '[]');
        } catch (e) {
            return [];
        }
    },

    getById(entity, id) {
        return this.getAll(entity).find(x => String(x.id) === String(id));
    },

    saveAll(entity, items) {
        try {
            localStorage.setItem(this.PREFIX + entity, JSON.stringify(items));
        } catch (e) {
            // stockage indisponible
        }
    },

    // Ajoute un enregistrement avec l'id numérique suivant (1, 2, 3...) et le retourne
    add(entity, item) {
        const items = this.getAll(entity);
        const maxId = items.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0);
        const created = Object.assign({}, item, { id: maxId + 1 });
        items.push(created);
        this.saveAll(entity, items);
        return created;
    },

    // Remplace l'enregistrement (l'id d'origine est conservé)
    update(entity, id, newItem) {
        const items = this.getAll(entity).map(x =>
            String(x.id) === String(id) ? Object.assign({}, newItem, { id: x.id }) : x
        );
        this.saveAll(entity, items);
    },

    remove(entity, id) {
        this.saveAll(entity, this.getAll(entity).filter(x => String(x.id) !== String(id)));
    },

    // Charge les données de départ (propriété "seed" de chaque entité) au premier lancement.
    // Une entité dont on a supprimé toutes les lignes reste vide : seule une clé absente est remplie.
    seed() {
        Object.keys(ENTITIES).forEach(key => {
            if (localStorage.getItem(this.PREFIX + key) === null) {
                const data = (ENTITIES[key].seed || []).map(x => Object.assign({}, x));
                this.saveAll(key, data);
            }
        });
    },

    // Remet les données de départ (bouton « Réinitialiser » pour la démo)
    reset() {
        Object.keys(ENTITIES).forEach(key => localStorage.removeItem(this.PREFIX + key));
        localStorage.removeItem('StageLink_activity');
        this.seed();
    }
};

/* ===== 4. VALIDATORS : règles de validation (null = valide, sinon message d'erreur) ===== */
const Validators = {
    required(v) {
        return v === undefined || v === null || String(v).trim() === '' ? 'Ce champ est obligatoire.' : null;
    },
    email(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : 'Adresse e-mail invalide.';
    },
    phone(v) {
        return /^(0|\+212)[5-7]\d{8}$/.test(String(v).replace(/[\s.-]/g, '')) ? null : 'Numéro de téléphone invalide.';
    },
    date(v) {
        return Number.isNaN(Date.parse(v)) ? 'Date invalide.' : null;
    },
    min(v, n) {
        return String(v).length >= Number(n) ? null : 'Minimum ' + n + ' caractères.';
    },
    range(v, a, b) {
        const x = Number(v);
        return !Number.isNaN(x) && x >= Number(a) && x <= Number(b)
            ? null
            : 'La valeur doit être comprise entre ' + a + ' et ' + b + '.';
    },

    // Applique une liste de règles du README (['required', 'min:2', 'range:0,20']) à une valeur
    check(rules, value) {
        const list = rules || [];
        if (list.includes('required')) {
            const err = this.required(value);
            if (err) return err;
        } else if (value === '' || value === undefined || value === null) {
            return null;
        }
        for (let i = 0; i < list.length; i++) {
            const parts = list[i].split(':');
            const name = parts[0];
            const args = parts[1] ? parts[1].split(',') : [];
            if (name === 'required' || typeof this[name] !== 'function') continue;
            const err = this[name].apply(this, [value].concat(args));
            if (err) return err;
        }
        return null;
    }
};
