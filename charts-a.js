/* ==========================================================
   StageLink - charts-a.js  (membre A)
   Deux graphiques du tableau de bord :
     1. Candidatures par statut   (barres)   -> canvas #chartApplications
     2. Étudiants par filière     (anneau)   -> canvas #chartStudents
   Les canvas sont déjà dans dashboard.html.
   Dépend de : Chart.js, common.js (Storage, ENTITIES), entities-A.js
   Appelé par dashboard.js via renderChartsA().
   ========================================================== */

const ChartsA = {

    // Couleurs alignées sur la charte du site (style.css)
    STATUS_COLORS: {
        'En attente': '#F59E0B',
        'Acceptée':   '#20B8A8',
        'Refusée':/* ==========================================================
   StageLink - charts-a.js  (membre A)
   Deux graphiques du tableau de bord :
     1. Candidatures par statut   (barres)   -> canvas #chartApplications
     2. Étudiants par filière     (anneau)   -> canvas #chartStudents
   Les canvas sont déjà dans dashboard.html.
   Dépend de : Chart.js, common.js (Storage, ENTITIES), entities-A.js
   Appelé par dashboard.js via renderChartsA().
   ========================================================== */

const ChartsA = {

    // Couleurs alignées sur la charte du site (style.css)
    STATUS_COLORS: {
        'En attente': '#F59E0B',
        'Acceptée':   '#20B8A8',
        'Refusée':    '#B91C1C'
    },
    PALETTE: ['#245B78', '#20B8A8', '#F59E0B', '#142B4A', '#7C9CB5', '#B91C1C', '#8B5CF6'],

    // Graphiques déjà créés (pour les détruire avant de les redessiner)
    charts: {},

    /* ---------- Données ---------- */
    // Compte les lignes d'une entité par valeur d'un champ.
    // "ordre" fixe l'ordre des libellés ; les valeurs inattendues sont ajoutées à la fin.
    compter(entityKey, field, ordre) {
        const items = Storage.getAll(entityKey) || [];
        const labels = (ordre || []).slice();
        items.forEach(function (item) {
            const v = item[field];
            if (v !== undefined && v !== null && v !== '' && labels.indexOf(v) === -1) labels.push(v);
        });
        const values = labels.map(function (l) {
            return items.filter(function (i) { return i[field] === l; }).length;
        });
        return { labels: labels, values: values };
    },

    // Options d'un champ lues dans la config de l'entité (ex. les filières)
    optionsDuChamp(entityKey, fieldName) {
        const config = (typeof ENTITIES !== 'undefined') ? ENTITIES[entityKey] : null;
        const field = config ? config.fields.find(function (f) { return f.name === fieldName; }) : null;
        return field && Array.isArray(field.options) ? field.options : [];
    },

    candidaturesParStatut() {
        return this.compter('applications', 'statut', this.optionsDuChamp('applications', 'statut'));
    },

    etudiantsParFiliere() {
        return this.compter('students', 'filiere', this.optionsDuChamp('students', 'filiere'));
    },

    /* ---------- Point d'entrée ---------- */
    // Dessine (ou redessine) les deux graphiques dans les canvas du dashboard
    refresh() {
        const apps = this.candidaturesParStatut();
        this.draw('chartApplications', 'bar', apps,
            apps.labels.map(l => this.STATUS_COLORS[l] || '#4A6078'), 'Candidatures');

        const students = this.etudiantsParFiliere();
        this.draw('chartStudents', 'doughnut', students,
            students.labels.map((l, i) => this.PALETTE[i % this.PALETTE.length]), 'Étudiants');
    },

    render() {
        this.refresh();
    },

    /* ---------- Dessin générique ---------- */
    draw(canvasId, type, data, colors, datasetLabel) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const box = canvas.parentElement;   // le bloc .chart-box du dashboard

        // Chart.js non chargé (pas de connexion, mauvais ordre des scripts...)
        if (typeof Chart === 'undefined') {
            box.innerHTML = '<div class="empty">Graphique indisponible : Chart.js n’est pas chargé.</div>';
            return;
        }

        // Aucune donnée à afficher
        const total = data.values.reduce(function (sum, v) { return sum + v; }, 0);
        if (total === 0) {
            box.innerHTML = '<div class="empty">Aucune donnée à afficher.</div>';
            return;
        }

        // Évite l'erreur « Canvas is already in use »
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
            delete this.charts[canvasId];
        }

        const isBar = type === 'bar';

        this.charts[canvasId] = new Chart(canvas, {
            type: type,
            data: {
                labels: data.labels,
                datasets: [{
                    label: datasetLabel,
                    data: data.values,
                    backgroundColor: colors,
                    borderWidth: isBar ? 0 : 2,
                    borderColor: '#FFFFFF',
                    borderRadius: isBar ? 6 : 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,   // la hauteur vient de .chart-box (240px)
                plugins: {
                    legend: { display: !isBar, position: 'bottom' }
                },
                scales: isBar ? {
                    y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#DCE5EC' } },
                    x: { grid: { display: false } }
                } : {}
            }
        });
    }
};

// Fonction appelée par dashboard.js, comme renderChartsB() et renderChartsC()
function renderChartsA() {
    ChartsA.refresh();
}'#B91C1C'
    },
    PALETTE: ['#245B78', '#20B8A8', '#F59E0B', '#142B4A', '#7C9CB5', '#B91C1C', '#8B5CF6'],

    // Graphiques déjà créés (pour les détruire avant de les redessiner)
    charts: {},

    /* ---------- Données ---------- */
    // Compte les lignes d'une entité par valeur d'un champ.
    // "ordre" fixe l'ordre des libellés ; les valeurs inattendues sont ajoutées à la fin.
    compter(entityKey, field, ordre) {
        const items = Storage.getAll(entityKey) || [];
        const labels = (ordre || []).slice();
        items.forEach(function (item) {
            const v = item[field];
            if (v !== undefined && v !== null && v !== '' && labels.indexOf(v) === -1) labels.push(v);
        });
        const values = labels.map(function (l) {
            return items.filter(function (i) { return i[field] === l; }).length;
        });
        return { labels: labels, values: values };
    },

    // Options d'un champ lues dans la config de l'entité (ex. les filières)
    optionsDuChamp(entityKey, fieldName) {
        const config = (typeof ENTITIES !== 'undefined') ? ENTITIES[entityKey] : null;
        const field = config ? config.fields.find(function (f) { return f.name === fieldName; }) : null;
        return field && Array.isArray(field.options) ? field.options : [];
    },

    candidaturesParStatut() {
        return this.compter('applications', 'statut', this.optionsDuChamp('applications', 'statut'));
    },

    etudiantsParFiliere() {
        return this.compter('students', 'filiere', this.optionsDuChamp('students', 'filiere'));
    },

    /* ---------- Point d'entrée ---------- */
    // Dessine (ou redessine) les deux graphiques dans les canvas du dashboard
    refresh() {
        const apps = this.candidaturesParStatut();
        this.draw('chartApplications', 'bar', apps,
            apps.labels.map(l => this.STATUS_COLORS[l] || '#4A6078'), 'Candidatures');

        const students = this.etudiantsParFiliere();
        this.draw('chartStudents', 'doughnut', students,
            students.labels.map((l, i) => this.PALETTE[i % this.PALETTE.length]), 'Étudiants');
    },

    render() {
        this.refresh();
    },

    /* ---------- Dessin générique ---------- */
    draw(canvasId, type, data, colors, datasetLabel) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const box = canvas.parentElement;   // le bloc .chart-box du dashboard

        // Chart.js non chargé (pas de connexion, mauvais ordre des scripts...)
        if (typeof Chart === 'undefined') {
            box.innerHTML = '<div class="empty">Graphique indisponible : Chart.js n’est pas chargé.</div>';
            return;
        }

        // Aucune donnée à afficher
        const total = data.values.reduce(function (sum, v) { return sum + v; }, 0);
        if (total === 0) {
            box.innerHTML = '<div class="empty">Aucune donnée à afficher.</div>';
            return;
        }

        // Évite l'erreur « Canvas is already in use »
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
            delete this.charts[canvasId];
        }

        const isBar = type === 'bar';

        this.charts[canvasId] = new Chart(canvas, {
            type: type,
            data: {
                labels: data.labels,
                datasets: [{
                    label: datasetLabel,
                    data: data.values,
                    backgroundColor: colors,
                    borderWidth: isBar ? 0 : 2,
                    borderColor: '#FFFFFF',
                    borderRadius: isBar ? 6 : 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,   // la hauteur vient de .chart-box (240px)
                plugins: {
                    legend: { display: !isBar, position: 'bottom' }
                },
                scales: isBar ? {
                    y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#DCE5EC' } },
                    x: { grid: { display: false } }
                } : {}
            }
        });
    }
};

// Fonction appelée par dashboard.js, comme renderChartsB() et renderChartsC()
function renderChartsA() {
    ChartsA.refresh();
}
