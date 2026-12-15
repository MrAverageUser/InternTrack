

const ChartsA = {
    
    // Couleurs alignées sur la charte du site (style.css)
    COLORS: {
        'Cherche':    '#F59E0B',
        'En stage':   '#245B78',
        'Terminé':    '#20B8A8',
        'En attente': '#F59E0B',
        'Entretien':  '#245B78',
        'Acceptée':   '#20B8A8',
        'Refusée':    '#B91C1C'
    },

    // Graphiques déjà créés (pour les détruire avant de les redessiner)
    charts: {},

    /* ---------- Point d'entrée ---------- */
    // Ajoute les deux cartes dans le conteneur puis dessine les graphiques
    render(container) {
        container.insertAdjacentHTML('beforeend', `
            <div class="chart-grid">
                <div class="card">
                    <h2>Étudiants par statut</h2>
                    <div class="chart-box" id="chartBoxEtudiants"><canvas id="chartEtudiants"></canvas></div>
                </div>
                <div class="card">
                    <h2>Candidatures par statut</h2>
                    <div class="chart-box" id="chartBoxCandidatures"><canvas id="chartCandidatures"></canvas></div>
                </div>
            </div>`);

        this.drawEtudiants();
        this.drawCandidatures();
    },

    /* ---------- Graphique 1 : étudiants par statut (anneau) ---------- */
    drawEtudiants() {
        const data = EntitiesA.etudiantsParStatut();
        this.draw('chartEtudiants', 'chartBoxEtudiants', 'doughnut', data, 'Étudiants');
    },

    /* ---------- Graphique 2 : candidatures par statut (barres) ---------- */
    drawCandidatures() {
        const data = EntitiesA.candidaturesParStatut();
        this.draw('chartCandidatures', 'chartBoxCandidatures', 'bar', data, 'Candidatures');
    },

    /* ---------- Redessine les deux graphiques (après une modification) ---------- */
    refresh() {
        if (document.getElementById('chartEtudiants')) this.drawEtudiants();
        if (document.getElementById('chartCandidatures')) this.drawCandidatures();
    },

    /* ---------- Dessin générique ---------- */
    draw(canvasId, boxId, type, data, datasetLabel) {
        const canvas = document.getElementById(canvasId);
        const box = document.getElementById(boxId);
        if (!canvas || !box) return;

        // Chart.js non chargé (pas de connexion, mauvais ordre des scripts…)
        if (typeof Chart === 'undefined') {
            box.innerHTML = '<div class="empty">Graphique indisponible : Chart.js n\'est pas chargé.</div>';
            return;
        }

        // Aucune donnée à afficher
        const total = data.values.reduce((sum, v) => sum + v, 0);
        if (total === 0) {
            box.innerHTML = '<div class="empty">Aucune donnée à afficher.</div>';
            return;
        }

        // Évite l'erreur « Canvas is already in use »
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
            delete this.charts[canvasId];
        }

        const colors = data.labels.map(label => this.COLORS[label] || '#4A6078');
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
                    y: { beginAtZero: true, ticks: { precision: 0 } }   // nombres entiers
                } : {}
            }
        });
    }
};
