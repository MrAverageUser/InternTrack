const ChartsC = {
    instances: {},

    render() {
        const supervisors = (typeof Storage !== 'undefined' && Storage.getAll('supervisors')) || [];
        const evaluations = (typeof Storage !== 'undefined' && Storage.getAll('evaluations')) || [];

        this.ensureCanvases();
        this.renderSupervisorsByType(supervisors);
        this.renderEvaluationsDistribution(evaluations);
    },

    ensureCanvases() {
        if (document.getElementById('chartC1') && document.getElementById('chartC2')) return;

        let grid = document.querySelector('.chart-grid');
        if (!grid) {
            const content = document.querySelector('main.content');
            const activitySection = document.getElementById('recentActivity')?.closest('section');
            if (!content) return;

            grid = document.createElement('section');
            grid.className = 'chart-grid';
            grid.setAttribute('aria-label', 'Graphiques analytiques');
            if (activitySection) {
                content.insertBefore(grid, activitySection);
            } else {
                content.appendChild(grid);
            }
        }

        const createCard = (id, title) => {
            if (document.getElementById(id)) return;
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h2>${title}</h2>
                <div class="chart-box">
                    <canvas id="${id}"></canvas>
                </div>
            `;
            grid.appendChild(card);
        };

        createCard('chartC1', 'Encadrants par type & disponibilité');
        createCard('chartC2', 'Répartition des notes d\'évaluation');
    },

    renderSupervisorsByType(supervisors) {
        const canvas = document.getElementById('chartC1');
        if (!canvas || typeof Chart === 'undefined') return;

        if (this.instances.c1) {
            this.instances.c1.destroy();
        }

        const acadCount = supervisors.filter(s => s.type === 'Académique').length;
        const proCount = supervisors.filter(s => s.type === 'Professionnel').length;
        const otherCount = supervisors.filter(s => s.type && s.type !== 'Académique' && s.type !== 'Professionnel').length;

        const labels = ['Académique', 'Professionnel'];
        const data = [acadCount, proCount];
        const colors = ['#142B4A', '#20B8A8'];

        if (otherCount > 0) {
            labels.push('Autre');
            data.push(otherCount);
            colors.push('#245B78');
        }

        this.instances.c1 = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [{
                    data,
                    backgroundColor: colors,
                    borderColor: '#FFFFFF',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '62%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#142B4A',
                            padding: 16,
                            font: { family: 'Inter, sans-serif', size: 13 }
                        }
                    }
                }
            }
        });
    },

    renderEvaluationsDistribution(evaluations) {
        const canvas = document.getElementById('chartC2');
        if (!canvas || typeof Chart === 'undefined') return;

        if (this.instances.c2) {
            this.instances.c2.destroy();
        }

        const buckets = {
            '< 10 (Insuffisant)': 0,
            '10 - 12 (Passable)': 0,
            '12 - 14 (Assez bien)': 0,
            '14 - 16 (Bien)': 0,
            '16 - 20 (Très bien)': 0
        };

        evaluations.forEach(ev => {
            const g = Number(ev.grade);
            if (Number.isNaN(g)) return;
            if (g < 10) buckets['< 10 (Insuffisant)']++;
            else if (g < 12) buckets['10 - 12 (Passable)']++;
            else if (g < 14) buckets['12 - 14 (Assez bien)']++;
            else if (g < 16) buckets['14 - 16 (Bien)']++;
            else buckets['16 - 20 (Très bien)']++;
        });

        this.instances.c2 = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: Object.keys(buckets),
                datasets: [{
                    label: 'Nombre d\'étudiants',
                    data: Object.values(buckets),
                    backgroundColor: [
                        '#B91C1C',
                        '#D97706',
                        '#4A6078',
                        '#245B78',
                        '#20B8A8'
                    ],
                    borderRadius: 6,
                    maxBarThickness: 42
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1,
                            color: '#4A6078',
                            font: { family: 'Inter, sans-serif', size: 12 }
                        },
                        grid: { color: '#DCE5EC' }
                    },
                    x: {
                        ticks: {
                            color: '#142B4A',
                            font: { family: 'Inter, sans-serif', size: 11 }
                        },
                        grid: { display: false }
                    }
                }
            }
        });
    }
};
