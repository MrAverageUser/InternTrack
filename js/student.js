/* ==========================================================
   StageLink - student.js  (membre A)
   Espace étudiant :
     - consulter les offres de stage
     - POSTULER à l'offre choisie en déposant son CV
     - suivre ses candidatures
   Dépend de : common.js (Auth, Storage, ENTITIES), crud-engine.js
   ========================================================== */

const StudentSpace = {

    MAX_SIZE: 2 * 1024 * 1024,                 // 2 Mo (le CV est gardé dans le navigateur)
    ALLOWED_EXT: ['pdf', 'doc', 'docx'],
    TITLES: { offres: 'Offres de stage', candidatures: 'Mes candidatures' },
    STATUS_BADGES: { 'En attente': 'badge-warning', 'Acceptée': 'badge-success', 'Refusée': 'badge-danger' },

    /* ---------- Outils ---------- */
    escapeHtml(value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    },

    formatSize(bytes) {
        return bytes < 1024 * 1024
            ? Math.max(1, Math.round(bytes / 1024)) + ' Ko'
            : (bytes / (1024 * 1024)).toFixed(1).replace('.', ',') + ' Mo';
    },

    // Retourne un message d'erreur, ou null si le CV est valide
    validate(file) {
        if (!file) return 'Veuillez choisir votre CV.';
        const ext = String(file.name || '').split('.').pop().toLowerCase();
        if (this.ALLOWED_EXT.indexOf(ext) === -1) return 'Format non accepté. Utilisez un fichier PDF, DOC ou DOCX.';
        if (file.size === 0) return 'Le fichier est vide.';
        if (file.size > this.MAX_SIZE) return 'Le fichier est trop volumineux (maximum 2 Mo).';
        return null;
    },

    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('lecture impossible'));
            reader.readAsDataURL(file);
        });
    },

    /* ---------- Données : étudiant, candidatures, CV ---------- */
    // Le CV est rangé à part (clé propre à la candidature) pour ne pas alourdir la liste des candidatures
    cvFileKey(applicationId) {
        return 'stagelink_cvfile_' + applicationId;
    },

    getCvFile(applicationId) {
        try {
            return JSON.parse(localStorage.getItem(this.cvFileKey(applicationId)) || 'null');
        } catch (e) {
            return null;
        }
    },

    // Fiche étudiant liée au compte connecté (même e-mail), ou undefined
    findStudent() {
        const user = Auth.getUser();
        if (!user) return undefined;
        const email = String(user.email).toLowerCase();
        return Storage.getAll('students').find(s => String(s.email || '').toLowerCase() === email);
    },

    // Retourne l'id de la fiche étudiant du compte ; la crée au premier dépôt si elle n'existe pas
    ensureStudent() {
        const existing = this.findStudent();
        if (existing) return existing.id;

        const user = Auth.getUser();
        const account = Auth.getStoredAccounts().find(a => String(a.email).toLowerCase() === String(user.email).toLowerCase());
        const parts = String(user.name || user.email).trim().split(/\s+/);

        const created = Storage.add('students', {
            nom: account ? account.lastname : (parts.slice(1).join(' ') || parts[0]),
            prenom: account ? account.firstname : parts[0],
            email: user.email,
            telephone: account ? account.phone : '',
            filiere: account && account.branch ? account.branch : '',
            niveau: account && account.year ? account.year : '',
            ville: '',
            supervisorId: ''
        });
        return created.id;
    },

    myApplications() {
        const student = this.findStudent();
        if (!student) return [];
        return Storage.getAll('applications').filter(a => String(a.studentId) === String(student.id));
    },

    hasApplied(offerId) {
        return this.myApplications().some(a => String(a.offerId) === String(offerId));
    },

    // Envoie la candidature + le CV. Retourne une promesse { ok, message }
    async apply(offerId, file, letter) {
        const error = this.validate(file);
        if (error) return { ok: false, message: error };

        const text = String(letter || '').trim();
        if (text && text.length < 20) {
            return { ok: false, message: 'Votre message doit contenir au moins 20 caractères (ou laissez ce champ vide).' };
        }

        const offer = Storage.getById('offers', offerId);
        if (!offer) return { ok: false, message: 'Cette offre n\'existe plus.' };
        if (offer.statut === 'Clôturée') return { ok: false, message: 'Cette offre est clôturée.' };
        if (this.hasApplied(offerId)) return { ok: false, message: 'Vous avez déjà postulé à cette offre.' };

        let data;
        try {
            data = await this.readFile(file);
        } catch (e) {
            return { ok: false, message: 'Impossible de lire le fichier.' };
        }

        const application = Storage.add('applications', {
            studentId: this.ensureStudent(),
            offerId: Number(offerId),
            date: new Date().toISOString().slice(0, 10),
            lettreMotivation: text || 'Lettre non fournie (CV joint).',
            noteCv: '',                 // la note est donnée plus tard par l'administrateur
            statut: 'En attente',
            cvName: file.name
        });

        try {
            localStorage.setItem(this.cvFileKey(application.id), JSON.stringify({
                name: file.name,
                size: file.size,
                date: new Date().toLocaleDateString('fr-FR', {
                    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
                }),
                data: data
            }));
        } catch (e) {
            Storage.remove('applications', application.id);   // pas de candidature sans CV
            return { ok: false, message: 'Espace de stockage insuffisant : essayez un fichier plus léger.' };
        }

        if (typeof CrudEngine !== 'undefined' && CrudEngine.logActivity) {
            CrudEngine.logActivity('Candidature (' + (offer.titre || 'offre') + ') : ' + (Auth.getUser().name || ''));
        }
        return { ok: true, message: 'Votre candidature a été envoyée avec votre CV.' };
    },

    /* ---------- Page ---------- */
    init() {
        const user = Auth.getUser();
        if (!user) {
            window.location.href = PAGE_LOGIN;
            return;
        }

        this.content = document.getElementById('content');
        document.getElementById('user-name').textContent = user.name + ' · Étudiant';

        document.getElementById('logout-btn').addEventListener('click', () => {
            Auth.logout();
            window.location.href ='index2.html';
        });
        document.getElementById('burger').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('open');
        });

        window.addEventListener('hashchange', () => this.showView());
        this.showView();
    },

    showView() {
        this.closeModal();
        const view = (window.location.hash || '#offres').slice(1) === 'candidatures' ? 'candidatures' : 'offres';

        document.getElementById('page-title').textContent = this.TITLES[view];
        document.getElementById('sidebar').classList.remove('open');
        document.querySelectorAll('#sidebar nav a').forEach(a => {
            a.classList.toggle('active', a.dataset.view === view);
        });

        if (view === 'candidatures') this.renderCandidatures();
        else this.renderOffres();
    },

    flash(text) {
        const old = document.getElementById('flash');
        if (old) old.remove();
        this.content.insertAdjacentHTML('afterbegin',
            '<div class="card" id="flash" role="status" style="border-color:#20B8A8; color:#0F6B62; padding:14px 20px;">' +
            this.escapeHtml(text) + '</div>');
        setTimeout(() => {
            const el = document.getElementById('flash');
            if (el) el.remove();
        }, 6000);
    },

    /* ---------- Vue 1 : offres + bouton « Postuler » ---------- */
    renderOffres() {
        if (typeof ENTITIES === 'undefined' || !ENTITIES.offers || typeof CrudEngine === 'undefined') {
            this.content.innerHTML = '<div class="card"><div class="empty">Les offres de stage ne sont pas disponibles pour le moment.</div></div>';
            return;
        }

        // Le moteur fournit recherche, filtres, tri et pagination ; l'étudiant n'a que le droit de lecture
        CrudEngine.render(ENTITIES.offers, this.content);

        const title = this.content.querySelector('.page-header h2');
        if (title) title.textContent = 'Offres disponibles';
        const header = this.content.querySelector('.page-header');
        if (header) {
            header.insertAdjacentHTML('afterend',
                '<p style="margin:0; color:var(--muted);">Choisissez une offre, puis cliquez sur « Postuler » pour y déposer votre CV.</p>');
        }

        const wrap = document.getElementById('crudTableWrap');
        if (!wrap) return;

        // Le moteur redessine le tableau à chaque recherche, filtre ou changement de page :
        // on réajoute alors les boutons « Postuler ».
        new MutationObserver(() => this.addApplyButtons(wrap)).observe(wrap, { childList: true, subtree: true });
        wrap.addEventListener('click', event => {
            const button = event.target.closest('.btn-apply');
            if (button && !button.disabled) this.openApplyModal(button.dataset.id);
        });
        this.addApplyButtons(wrap);
    },

    addApplyButtons(wrap) {
        wrap.querySelectorAll('td.actions').forEach(cell => {
            if (cell.querySelector('.btn-apply')) return;
            const detailsButton = cell.querySelector('button[data-action="view"]');
            if (!detailsButton) return;

            const id = detailsButton.dataset.id;
            const offer = Storage.getById('offers', id);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-sm btn-apply';
            button.dataset.id = id;

            if (offer && offer.statut === 'Clôturée') {
                button.textContent = 'Clôturée';
                button.disabled = true;
            } else if (this.hasApplied(id)) {
                button.textContent = 'Déjà postulé';
                button.disabled = true;
            } else {
                button.textContent = 'Postuler';
                button.className += ' btn-primary';
            }
            detailsButton.insertAdjacentElement('afterend', button);
        });
    },

    refreshApplyButtons() {
        const wrap = document.getElementById('crudTableWrap');
        if (!wrap) return;
        wrap.querySelectorAll('.btn-apply').forEach(b => b.remove());
        this.addApplyButtons(wrap);
    },

    /* ---------- Fenêtre « Postuler » : dépôt du CV pour CETTE offre ---------- */
    openApplyModal(offerId) {
        const offer = Storage.getById('offers', offerId);
        if (!offer) return;

        this.showModal(`
            <h2>Postuler à cette offre</h2>
            <p style="margin:0 0 16px;"><strong>${this.escapeHtml(offer.titre || 'Offre de stage')}</strong></p>
            <form id="applyForm" novalidate>
                <div class="form-field">
                    <label for="applyCv">Votre CV * (PDF, DOC ou DOCX, 2 Mo maximum)</label>
                    <input type="file" id="applyCv" accept=".pdf,.doc,.docx">
                </div>
                <div class="form-field">
                    <label for="applyLetter">Message au recruteur (facultatif)</label>
                    <textarea id="applyLetter" placeholder="Présentez-vous en quelques lignes…"></textarea>
                </div>
                <p id="applyMessage" class="alert-error" role="alert" hidden></p>
                <div class="modal-actions">
                    <button type="button" class="btn" id="applyCancel">Annuler</button>
                    <button type="submit" class="btn btn-primary" id="applySubmit">Envoyer ma candidature</button>
                </div>
            </form>`);

        document.getElementById('applyCancel').addEventListener('click', () => this.closeModal());
        document.getElementById('applyForm').addEventListener('submit', event => {
            event.preventDefault();

            const message = document.getElementById('applyMessage');
            const submit = document.getElementById('applySubmit');
            message.hidden = true;
            submit.disabled = true;

            const file = document.getElementById('applyCv').files[0];
            const letter = document.getElementById('applyLetter').value;

            this.apply(offerId, file, letter).then(result => {
                if (result.ok) {
                    this.closeModal();
                    this.refreshApplyButtons();
                    this.flash(result.message);
                } else {
                    message.textContent = result.message;
                    message.hidden = false;
                    submit.disabled = false;
                }
            });
        });
    },

    /* ---------- Vue 2 : mes candidatures ---------- */
    renderCandidatures() {
        const applications = this.myApplications().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));

        if (!applications.length) {
            this.content.innerHTML = '<div class="card"><div class="empty">Vous n\'avez pas encore postulé. ' +
                'Rendez-vous dans « Offres de stage » pour déposer votre CV sur une offre.</div></div>';
            return;
        }

        const rows = applications.map(a => {
            const offer = Storage.getById('offers', a.offerId);
            const cv = this.getCvFile(a.id);
            const badge = this.STATUS_BADGES[a.statut] || 'badge-muted';
            return `
                <tr>
                    <td>${this.escapeHtml(offer ? offer.titre : 'Offre supprimée')}</td>
                    <td>${this.escapeHtml(a.date)}</td>
                    <td><span class="badge ${badge}">${this.escapeHtml(a.statut)}</span></td>
                    <td>${this.escapeHtml(cv ? cv.name : (a.cvName || '—'))}</td>
                    <td class="actions">${cv ? `<a class="btn btn-sm cv-download" data-app="${a.id}" style="display:inline-flex; align-items:center; text-decoration:none;">Télécharger mon CV</a>` : ''}</td>
                </tr>`;
        }).join('');

        this.content.innerHTML = `
            <div class="page-header"><h2>Mes candidatures</h2></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th style="cursor:default;">Offre</th><th style="cursor:default;">Date</th><th style="cursor:default;">Statut</th><th style="cursor:default;">CV envoyé</th><th style="cursor:default;">Actions</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`;

        this.content.querySelectorAll('.cv-download').forEach(link => {
            const cv = this.getCvFile(link.dataset.app);
            if (cv) {
                link.setAttribute('href', cv.data);
                link.setAttribute('download', cv.name);
            }
        });
    },

    /* ---------- Fenêtre modale ---------- */
    showModal(innerHtml) {
        this.closeModal();
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.id = 'studentModalBackdrop';
        backdrop.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + innerHtml + '</div>';
        backdrop.addEventListener('click', event => {
            if (event.target === backdrop) this.closeModal();
        });
        document.body.appendChild(backdrop);
    },

    closeModal() {
        const existing = document.getElementById('studentModalBackdrop');
        if (existing) existing.remove();
    }
};
