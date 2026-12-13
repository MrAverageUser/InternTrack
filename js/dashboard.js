/* ==========================================================
   StageLink - dashboard.js  (membre C)
   3 KPIs, activité récente, appel des fonctions de graphiques.
   Dépend de : Auth, Storage (common.js), charts-a/b/c.js
   ========================================================== */

const Dashboard = {
    init() {
        Auth.requireAuth();
        Storage.seed();

        this.renderKPIs();
        this.renderRecentActivity();
        this.renderCharts();
    },

    /* ---------- KPIs ---------- */
    renderKPIs() {
        const kpiMap = {
            kpiStudents: this.getAll('students').length,
            kpiCompanies: this.getAll('companies').length,
            kpiOffers: this.getAll('offers').length
        };

        Object.keys(kpiMap).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = kpiMap[id];
        });
    },

    /* ---------- Activité récente ---------- */
    renderRecentActivity() {
        const listEl = document.getElementById('recentActivity');
        if (!listEl) return;

        // 1. Journal écrit par le moteur CRUD (ajouts, modifications, suppressions)
        let logs = [];
        try {
            logs = JSON.parse(localStorage.getItem('interntrack_activity') || '[]');
        } catch (e) {
            logs = [];
        }

        // 2. Sinon : derniers événements déduits des données
        if (!logs.length) {
            logs = this.buildFallbackActivity();
        }

        if (!logs.length) {
            listEl.innerHTML = '<li><span>Aucune activité récente enregistrée.</span><span class="activity-date">—</span></li>';
            return;
        }

        listEl.innerHTML = logs.slice(0, 8).map(item => `
            <li>
                <span>${this.escapeHtml(item.text)}</span>
                <span class="activity-date">${this.escapeHtml(item.date || '')}</span>
            </li>`).join('');
    },

    buildFallbackActivity() {
        const students = this.getAll('students');
        const offers = this.getAll('offers');
        const items = [];

        this.getAll('applications').forEach(a => {
            const s = students.find(x => String(x.id) === String(a.studentId));
            const o = offers.find(x => String(x.id) === String(a.offerId));
            items.push({
                text: 'Nouvelle candidature : ' + (s ? [s.prenom, s.nom].filter(Boolean).join(' ') : 'étudiant') +
                      ' → ' + (o ? o.titre : 'offre'),
                date: a.date
            });
        });

        offers.forEach(o => {
            items.push({ text: 'Offre publiée : ' + o.titre, date: o.datePublication });
        });

        this.getAll('evaluations').forEach(ev => {
            const s = students.find(x => String(x.id) === String(ev.studentId));
            items.push({
                text: 'Évaluation enregistrée : ' + (s ? [s.prenom, s.nom].filter(Boolean).join(' ') : 'étudiant') +
                      ' (' + Number(ev.note).toFixed(1) + '/20)',
                date: ev.date
            });
        });

        // Les plus récentes d'abord
        items.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
        return items.slice(0, 8).map(i => ({ text: i.text, date: this.formatDate(i.date) }));
    },

    /* ---------- Graphiques ---------- */
    renderCharts() {
        // Un graphique qui échoue ne doit pas empêcher les autres de s'afficher
        const calls = [
            typeof renderChartsA === 'function' ? renderChartsA : null,
            typeof renderChartsB === 'function' ? renderChartsB : null,
            typeof renderChartsC === 'function' ? renderChartsC : null
        ];

        calls.forEach(fn => {
            if (!fn) return;
            try {
                fn();
            } catch (e) {
                console.error('Erreur dans un graphique :', e);
            }
        });
    },

    /* ---------- Utilitaires ---------- */
    getAll(key) {
        return Storage.getAll(key) || [];
    },

    formatDate(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || '';
        const p = iso.slice(0, 10).split('-');
        return p[2] + '/' + p[1] + '/' + p[0];
    },

    escapeHtml(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Dashboard.init();
});
