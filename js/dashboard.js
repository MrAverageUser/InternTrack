const Dashboard = {
    init() {
        if (typeof Auth !== 'undefined' && typeof Auth.requireAuth === 'function') {
            Auth.requireAuth();
        }
        if (typeof Storage !== 'undefined' && typeof Storage.seed === 'function') {
            Storage.seed();
        }

        this.renderKPIs();
        this.renderRecentActivity();
        this.renderCharts();
    },

    renderKPIs() {
        const getCount = (key) => {
            if (typeof Storage !== 'undefined' && typeof Storage.getAll === 'function') {
                return (Storage.getAll(key) || []).length;
            }
            return 0;
        };

        const kpiMap = {
            kpiStudents: getCount('students'),
            kpiCompanies: getCount('companies'),
            kpiOffers: getCount('offers')
        };

        Object.entries(kpiMap).forEach(([id, value]) => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = value;
            }
        });
    },

    renderRecentActivity() {
        const listEl = document.getElementById('recentActivity');
        if (!listEl) return;

        let logs = [];
        try {
            logs = JSON.parse(localStorage.getItem('interntrack_activity') || '[]');
        } catch (_) {
            logs = [];
        }

        if (!logs.length) {
            logs = this.buildFallbackActivity();
        }

        if (!logs.length) {
            listEl.innerHTML = `<li><span>Aucune activité récente enregistrée.</span><span class="activity-date">—</span></li>`;
            return;
        }

        listEl.innerHTML = logs.slice(0, 8).map(item => `
            <li>
                <span>${this.escapeHtml(item.text)}</span>
                <span class="activity-date">${this.escapeHtml(item.date || '')}</span>
            </li>
        `).join('');
    },

    buildFallbackActivity() {
        const items = [];
        const safeGet = (key) => (typeof Storage !== 'undefined' && typeof Storage.getAll === 'function')
            ? (Storage.getAll(key) || [])
            : [];

        const evaluations = safeGet('evaluations');
        evaluations.slice(0, 2).forEach(ev => {
            items.push({
                text: `Évaluation enregistrée : ${ev.studentName || 'Étudiant'} (${Number(ev.grade || 0).toFixed(1)}/20)`,
                date: ev.date || 'Récent'
            });
        });

        const supervisors = safeGet('supervisors');
        supervisors.slice(0, 2).forEach(sup => {
            items.push({
                text: `Encadrant actif : ${sup.name} (${sup.type || 'Encadrant'})`,
                date: 'Initialisation'
            });
        });

        const offers = safeGet('offers');
        offers.slice(0, 2).forEach(off => {
            items.push({
                text: `Offre publiée : ${off.title || off.name || off.id}`,
                date: off.date || 'Récent'
            });
        });

        return items;
    },

    renderCharts() {
        [
            typeof ChartsA !== 'undefined' ? ChartsA : null,
            typeof ChartsB !== 'undefined' ? ChartsB : null,
            typeof ChartsC !== 'undefined' ? ChartsC : null
        ].forEach(chartModule => {
            if (!chartModule) return;
            if (typeof chartModule.render === 'function') {
                chartModule.render();
            } else if (typeof chartModule.init === 'function') {
                chartModule.init();
            }
        });
    },

    escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Dashboard.init();
});