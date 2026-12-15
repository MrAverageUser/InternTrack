/* StageLink - charts-c.js (membre C)
   2 graphiques : note moyenne par encadrant (barres) et distribution des notes (histogramme)
   Canvas : #chartSupervisors et #chartGrades (déjà dans dashboard.html) */

const ChartsC = {
    instances: {},

    render() {
        if (typeof Storage.getAll !== 'function') return;
        const supervisors = Storage.getAll('supervisors') || [];
        const evaluations = Storage.getAll('evaluations') || [];

        this.renderAverageBySupervisor(supervisors, evaluations);
        this.renderGradesDistribution(evaluations);
    },

    /* ---------- Graphique 1 : note moyenne par encadrant (barres) ---------- */
    renderAverageBySupervisor(supervisors, evaluations) {
        const canvas = document.getElementById('chartSupervisors');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.instances.supervisors) this.instances.supervisors.destroy();

        const labels = [];
        const averages = [];
        supervisors.forEach(s => {
            const notes = evaluations
                .filter(ev => String(ev.supervisorId) === String(s.id))
                .map(ev => Number(ev.note))
                .filter(n => !Number.isNaN(n));
            if (notes.length === 0) return;
            const avg = notes.reduce((sum, n) => sum + n, 0) / notes.length;
            labels.push(s.prenom + ' ' + s.nom);
            averages.push(Math.round(avg * 10) / 10);
        });

        this.instances.supervisors = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Note moyenne /20',
                    data: averages,
                    backgroundColor: '#245B78',
                    borderRadius: 6,
                    maxBarThickness: 42
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, max: 20, grid: { color: '#DCE5EC' } },
                    x: { grid: { display: false } }
                }
            }
        });
    },

    /* ---------- Graphique 2 : distribution des notes (histogramme) ---------- */
    renderGradesDistribution(evaluations) {
        const canvas = document.getElementById('chartGrades');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.instances.grades) this.instances.grades.destroy();

        const buckets = {
            '0 – 10': 0,
            '10 – 12': 0,
            '12 – 14': 0,
            '14 – 16': 0,
            '16 – 20': 0
        };
        evaluations.forEach(ev => {
            const g = Number(ev.note);
            if (Number.isNaN(g)) return;
            if (g < 10) buckets['0 – 10']++;
            else if (g < 12) buckets['10 – 12']++;
            else if (g < 14) buckets['12 – 14']++;
            else if (g < 16) buckets['14 – 16']++;
            else buckets['16 – 20']++;
        });

        this.instances.grades = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: Object.keys(buckets),
                datasets: [{
                    label: 'Nombre d’évaluations',
                    data: Object.values(buckets),
                    backgroundColor: ['#B91C1C', '#D97706', '#4A6078', '#245B78', '#20B8A8'],
                    borderRadius: 6,
                    maxBarThickness: 42
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: '#DCE5EC' } },
                    x: { grid: { display: false } }
                }
            }
        });
    }
};

// Fonction appelée par dashboard.js, comme renderChartsA() et renderChartsB()
function renderChartsC() {
    ChartsC.render();
}
