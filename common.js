

/* ---------- Pages de destination après connexion (à adapter) ---------- */
const PAGE_LOGIN = "index.html";
const PAGE_ADMIN = "dashboard.html";   // tableau de bord administrateur
const PAGE_STUDENT = "student.html";   // espace étudiant

/* ---------- Storage : lecture / écriture des entités ---------- */
const Storage = {
    PREFIX: "stagelink_",

    getAll(entity) {
        try {
            return JSON.parse(localStorage.getItem(this.PREFIX + entity) || "[]");
        } catch (e) {
            return [];
        }
    },

    saveAll(entity, items) {
        try {
            localStorage.setItem(this.PREFIX + entity, JSON.stringify(items));
        } catch (e) {
            // stockage indisponible
        }
    },

    // Ajoute un enregistrement avec l'id numérique suivant (1, 2, 3...)
    add(entity, item) {
        const items = this.getAll(entity);
        const maxId = items.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0);
        const created = Object.assign({ id: maxId + 1 }, item);
        items.push(created);
        this.saveAll(entity, items);
        return created;
    },

    update(entity, id, newItem) {
        const items = this.getAll(entity).map(x => String(x.id) === String(id) ? newItem : x);
        this.saveAll(entity, items);
    },

    remove(entity, id) {
        this.saveAll(entity, this.getAll(entity).filter(x => String(x.id) !== String(id)));
    }
};

/* ---------- Auth : session et droits ---------- */
const Auth = {
    SESSION_KEY: "stagelink_session",

    // Droits par rôle : c = créer, u = modifier, d = supprimer ("*" = toutes les entités)
    PERMISSIONS: {
        admin: { "*": "cud" },
        student: { candidatures: "c" }
    },

    login(account) {
        // On ne garde jamais le mot de passe dans la session
        const session = {
            email: account.email,
            role: account.role,
            firstname: account.firstname,
            lastname: account.lastname
        };
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    },

    currentUser() {
        try {
            return JSON.parse(localStorage.getItem(this.SESSION_KEY) || "null");
        } catch (e) {
            return null;
        }
    },

    logout() {
        localStorage.removeItem(this.SESSION_KEY);
        window.location.href = PAGE_LOGIN;
    },

    // À appeler en haut des pages protégées. Ex : Auth.requireLogin("admin")
    requireLogin(role) {
        const user = this.currentUser();
        if (!user || (role && user.role !== role)) {
            window.location.href = PAGE_LOGIN;
            return null;
        }
        return user;
    },

    // Utilisé par CrudEngine : Auth.can("etudiants", "c")
    can(entity, action) {
        const user = this.currentUser();
        if (!user) return false;
        const rules = this.PERMISSIONS[user.role] || {};
        const allowed = (rules[entity] || "") + (rules["*"] || "");
        return allowed.includes(action);
    }
};