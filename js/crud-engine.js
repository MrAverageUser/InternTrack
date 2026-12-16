const CrudEngine = {
    state: {},

    // Classe de badge selon la valeur du statut
    BADGES: {
        'Publiée': 'badge-success',
        'Clôturée': 'badge-muted',
        'Brouillon': 'badge-warning',
        'En attente': 'badge-warning',
        'Acceptée': 'badge-success',
        'Refusée': 'badge-danger'
    },

    /* ---------- Point d'entrée ---------- */
    render(config, container) {
        this.state = {
            config: this.normalizeConfig(config),
            container: container,
            search: '',
            filters: {},
            sortKey: null,
            sortDir: 'asc',
            page: 1,
            perPage: 10
        };
        this.renderShell();
        this.updateTable();
    },

    // Convertit la config du README en structure interne
    normalizeConfig(raw) {
        const fields = (raw.fields || []).map(f => ({
            key: f.name,
            label: f.label,
            type: f.type === 'relation' ? 'select' : f.type,
            options: f.options,
            rules: f.rules || [],
            required: (f.rules || []).includes('required'),
            isRelation: f.type === 'relation',
            refEntity: f.relation ? f.relation.entity : undefined,
            refLabel: f.relation ? f.relation.display : undefined
        }));

        const columns = (raw.columns || []).map(name => {
            const f = fields.find(x => x.key === name) || { key: name, label: name };
            const col = { key: name, label: f.label, refEntity: f.refEntity, refLabel: f.refLabel };
            if (name === 'statut') col.badge = v => this.BADGES[v] || 'badge-muted';
            return col;
        });

        const filters = (raw.filters || []).map(name => {
            const f = fields.find(x => x.key === name) || { key: name, label: name };
            return { key: name, label: f.label, options: f.options, refEntity: f.refEntity, refLabel: f.refLabel };
        });

        return Object.assign({}, raw, { fields: fields, columns: columns, filters: filters });
    },

    /* ---------- Structure de la page ---------- */
    renderShell() {
        const { config, container } = this.state;
        const canCreate = Auth.can(config.key, 'c');

        const filterHtml = config.filters.map((f, idx) => {
            const options = this.getFilterOptions(f);
            return `
                <select id="crudFilter_${idx}" class="input" aria-label="${this.escapeHtml(f.label)}">
                    <option value="">${this.escapeHtml(f.label)} : tous</option>
                    ${options.map(o => `<option value="${this.escapeHtml(o.value)}">${this.escapeHtml(o.label)}</option>`).join('')}
                </select>`;
        }).join('');

        container.innerHTML = `
            <div class="page-header">
                <h2>Gestion : ${this.escapeHtml(config.label)}</h2>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" id="btnExportCsv" class="btn">Exporter CSV</button>
                    ${canCreate ? '<button type="button" id="btnAddEntity" class="btn btn-primary">+ Ajouter</button>' : ''}
                </div>
            </div>

            <div class="toolbar">
                <input type="search" id="crudSearch" class="input" placeholder="Rechercher dans ${this.escapeHtml(config.label.toLowerCase())}…">
                ${filterHtml}
                <select id="crudPerPage" class="input" aria-label="Lignes par page">
                    <option value="10">10 lignes</option>
                    <option value="25">25 lignes</option>
                    <option value="50">50 lignes</option>
                </select>
            </div>

            <div class="table-wrap" id="crudTableWrap"></div>
            <div class="pagination" id="crudPagination"></div>`;

        document.getElementById('crudSearch').addEventListener('input', e => {
            this.state.search = e.target.value.trim().toLowerCase();
            this.state.page = 1;
            this.updateTable();
        });

        config.filters.forEach((f, idx) => {
            document.getElementById('crudFilter_' + idx).addEventListener('change', e => {
                this.state.filters[f.key] = e.target.value;
                this.state.page = 1;
                this.updateTable();
            });
        });

        document.getElementById('crudPerPage').addEventListener('change', e => {
            this.state.perPage = parseInt(e.target.value, 10) || 10;
            this.state.page = 1;
            this.updateTable();
        });

        document.getElementById('btnExportCsv').addEventListener('click', () => this.exportCsv());

        const btnAdd = document.getElementById('btnAddEntity');
        if (btnAdd) btnAdd.addEventListener('click', () => this.openFormModal(null));
    },

    getFilterOptions(filterDef) {
        if (Array.isArray(filterDef.options)) {
            return filterDef.options.map(o => ({ value: String(o), label: String(o) }));
        }
        if (filterDef.refEntity) {
            const items = Storage.getAll(filterDef.refEntity) || [];
            const labelKey = filterDef.refLabel || 'nom';
            return items.map(item => ({ value: String(item.id), label: String(item[labelKey] || item.id) }));
        }
        const items = Storage.getAll(this.state.config.key) || [];
        const unique = Array.from(new Set(items.map(i => i[filterDef.key]).filter(v => v !== undefined && v !== null && v !== '')));
        return unique.map(v => ({ value: String(v), label: String(v) }));
    },

    /* ---------- Données : filtres, recherche, tri ---------- */
    getFilteredAndSortedData() {
        const { config, search, filters, sortKey, sortDir } = this.state;
        let items = (Storage.getAll(config.key) || []).slice();

        Object.keys(filters).forEach(key => {
            const val = filters[key];
            if (val !== '' && val !== undefined) {
                items = items.filter(item => String(item[key] === undefined || item[key] === null ? '' : item[key]) === val);
            }
        });

        if (search) {
            items = items.filter(item => config.columns.some(col => {
                return String(this.resolveCellValue(item, col, true)).toLowerCase().includes(search);
            }));
        }

        if (sortKey) {
            const colDef = config.columns.find(c => c.key === sortKey);
            items.sort((a, b) => {
                const valA = this.resolveCellValue(a, colDef, true);
                const valB = this.resolveCellValue(b, colDef, true);
                if (typeof valA === 'number' && typeof valB === 'number') {
                    return sortDir === 'asc' ? valA - valB : valB - valA;
                }
                const cmp = String(valA).localeCompare(String(valB), 'fr', { numeric: true, sensitivity: 'base' });
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }
        return items;
    },

    findRecord(id) {
        return (Storage.getAll(this.state.config.key) || []).find(x => String(x.id) === String(id));
    },

    /* ---------- Tableau ---------- */
    updateTable() {
        const { config, page, perPage, sortKey, sortDir } = this.state;
        const tableWrap = document.getElementById('crudTableWrap');
        const paginationWrap = document.getElementById('crudPagination');

        const all = this.getFilteredAndSortedData();
        const total = all.length;
        const totalPages = Math.max(1, Math.ceil(total / perPage));
        const currentPage = Math.min(Math.max(1, page), totalPages);
        this.state.page = currentPage;

        const startIdx = (currentPage - 1) * perPage;
        const pageItems = all.slice(startIdx, startIdx + perPage);

        if (total === 0) {
            tableWrap.innerHTML = '<div class="empty">Aucun enregistrement trouvé.</div>';
            paginationWrap.innerHTML = '';
            return;
        }

        const canUpdate = Auth.can(config.key, 'u');
        const canDelete = Auth.can(config.key, 'd');

        const theadHtml = config.columns.map(col => {
            const indicator = sortKey === col.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '';
            return `<th data-sort-key="${col.key}">${this.escapeHtml(col.label)}${indicator}</th>`;
        }).join('');

        const tbodyHtml = pageItems.map(item => {
            const tds = config.columns.map(col => `<td>${this.resolveCellValue(item, col, false)}</td>`).join('');
            return `
                <tr>
                    ${tds}
                    <td class="actions">
                        <button type="button" class="btn btn-sm" data-action="view" data-id="${item.id}">Détails</button>
                        ${canUpdate ? `<button type="button" class="btn btn-sm" data-action="edit" data-id="${item.id}">Modifier</button>` : ''}
                        ${canDelete ? `<button type="button" class="btn btn-sm btn-danger" data-action="delete" data-id="${item.id}">Supprimer</button>` : ''}
                    </td>
                </tr>`;
        }).join('');

        tableWrap.innerHTML = `
            <table>
                <thead><tr>${theadHtml}<th style="cursor:default;">Actions</th></tr></thead>
                <tbody>${tbodyHtml}</tbody>
            </table>`;

        tableWrap.querySelectorAll('th[data-sort-key]').forEach(th => {
            th.addEventListener('click', () => {
                const key = th.dataset.sortKey;
                if (this.state.sortKey === key) {
                    this.state.sortDir = this.state.sortDir === 'asc' ? 'desc' : 'asc';
                } else {
                    this.state.sortKey = key;
                    this.state.sortDir = 'asc';
                }
                this.updateTable();
            });
        });

        tableWrap.querySelectorAll('button[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const record = this.findRecord(btn.dataset.id);
                if (!record) return;
                const action = btn.dataset.action;
                if (action === 'view') this.openViewModal(record);
                if (action === 'edit') this.openFormModal(record);
                if (action === 'delete') this.openDeleteModal(record);
            });
        });

        this.renderPagination(paginationWrap, total, startIdx, pageItems.length, currentPage, totalPages);
    },

    renderPagination(container, total, startIdx, count, currentPage, totalPages) {
        let pagesHtml = `<button type="button" class="btn btn-sm" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>Préc.</button>`;
        for (let p = 1; p <= totalPages; p++) {
            pagesHtml += `<button type="button" class="btn btn-sm ${p === currentPage ? 'current' : ''}" data-page="${p}">${p}</button>`;
        }
        pagesHtml += `<button type="button" class="btn btn-sm" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Suiv.</button>`;

        container.innerHTML = `
            <div>Affichage de ${startIdx + 1} à ${startIdx + count} sur ${total} entrées</div>
            <div class="pages">${pagesHtml}</div>`;

        container.querySelectorAll('button[data-page]').forEach(button => {
            button.addEventListener('click', () => {
                const target = parseInt(button.dataset.page, 10);
                if (target >= 1 && target <= totalPages) {
                    this.state.page = target;
                    this.updateTable();
                }
            });
        });
    },

    // Valeur affichée d'une cellule (clé étrangère -> nom, badge, texte brut pour recherche/tri/CSV)
    resolveCellValue(item, column, plainText) {
        let rawValue = item[column.key];

        if (column.refEntity) {
            const refs = Storage.getAll(column.refEntity) || [];
            const match = refs.find(r => String(r.id) === String(rawValue));
            rawValue = match ? (match[column.refLabel || 'nom'] || match.titre || rawValue) : (rawValue || '—');
        }

        if (typeof column.format === 'function') {
            const formatted = column.format(rawValue, item);
            return plainText ? String(formatted).replace(/<[^>]*>/g, '') : formatted;
        }

        if (column.badge && !plainText) {
            const cls = typeof column.badge === 'function' ? column.badge(rawValue) : (column.badge[rawValue] || 'badge-muted');
            return `<span class="badge ${cls}">${this.escapeHtml(rawValue === undefined || rawValue === null ? '—' : rawValue)}</span>`;
        }

        if (plainText) return rawValue === undefined || rawValue === null ? '' : rawValue;
        return this.escapeHtml(rawValue === undefined || rawValue === null || rawValue === '' ? '—' : rawValue);
    },

    displayName(record) {
        const full = [record.prenom, record.nom].filter(Boolean).join(' ');
        return full || record.titre || record.id;
    },

    /* ---------- Modal : Voir les détails ---------- */
    openViewModal(record) {
        const { config } = this.state;

        const rowsHtml = config.fields.map(field => {
            const value = this.resolveCellValue(record, field, false);
            return `<dl class="detail-row"><dt>${this.escapeHtml(field.label)}</dt><dd>${value}</dd></dl>`;
        }).join('');

        // Éléments liés (ex. offres d'une entreprise)
        const relatedHtml = (config.related || []).map(rel => {
            const items = (Storage.getAll(rel.entity) || []).filter(x => String(x[rel.fk]) === String(record.id));
            const list = items.length
                ? items.map(x => `<li>${this.escapeHtml(x[rel.display])}</li>`).join('')
                : '<li>Aucun élément</li>';
            return `<h3 style="margin:16px 0 8px;font-size:15px">${this.escapeHtml(rel.label)}</h3><ul>${list}</ul>`;
        }).join('');

        this.showModal(`
            <h2>Détails : ${this.escapeHtml(config.label)}</h2>
            <div>${rowsHtml}</div>
            ${relatedHtml}
            <div class="modal-actions">
                <button type="button" class="btn btn-primary" id="modalCloseBtn">Fermer</button>
            </div>`);

        document.getElementById('modalCloseBtn').addEventListener('click', () => this.closeModal());
    },

    /* ---------- Modal : Créer / Modifier ---------- */
    openFormModal(record) {
        const { config } = this.state;
        const isEdit = Boolean(record);

        const fieldsHtml = config.fields.map(field => {
            const raw = isEdit ? record[field.key] : '';
            const value = raw === undefined || raw === null ? '' : raw;
            const mark = field.required ? ' *' : '';
            let inputHtml;

            if (field.type === 'select') {
                const options = this.getFieldOptions(field);
                inputHtml = `
                    <select id="field_${field.key}" name="${field.key}">
                        <option value="">-- Sélectionner --</option>
                        ${options.map(o => `<option value="${this.escapeHtml(o.value)}" ${String(o.value) === String(value) ? 'selected' : ''}>${this.escapeHtml(o.label)}</option>`).join('')}
                    </select>`;
            } else if (field.type === 'textarea') {
                inputHtml = `<textarea id="field_${field.key}" name="${field.key}">${this.escapeHtml(value)}</textarea>`;
            } else {
                inputHtml = `<input type="${field.type || 'text'}" id="field_${field.key}" name="${field.key}" value="${this.escapeHtml(value)}">`;
            }

            return `
                <div class="form-field" id="wrap_${field.key}">
                    <label for="field_${field.key}">${this.escapeHtml(field.label)}${mark}</label>
                    ${inputHtml}
                    <span class="field-error" id="err_${field.key}"></span>
                </div>`;
        }).join('');

        this.showModal(`
            <h2>${isEdit ? 'Modifier' : 'Ajouter'} : ${this.escapeHtml(config.label)}</h2>
            <form id="crudEntityForm" novalidate>
                ${fieldsHtml}
                <div class="modal-actions">
                    <button type="button" class="btn" id="modalCancelBtn">Annuler</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Enregistrer' : 'Créer'}</button>
                </div>
            </form>`);

        document.getElementById('modalCancelBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('crudEntityForm').addEventListener('submit', event => {
            event.preventDefault();
            if (this.handleFormSubmit(config.fields, record)) {
                this.closeModal();
                this.updateTable();
            }
        });
    },

    getFieldOptions(field) {
        if (Array.isArray(field.options)) {
            return field.options.map(o => ({ value: String(o), label: String(o) }));
        }
        if (field.refEntity) {
            const items = Storage.getAll(field.refEntity) || [];
            const labelKey = field.refLabel || 'nom';
            return items.map(item => ({ value: String(item.id), label: String(item[labelKey] || item.titre || item.id) }));
        }
        return [];
    },

    /* ---------- Validation (règles du README) ---------- */
    validateField(field, value) {
        const rules = field.rules || [];
        if (rules.includes('required') && value === '') return 'Ce champ est obligatoire.';
        if (value === '') return '';

        for (let i = 0; i < rules.length; i++) {
            const parts = rules[i].split(':');
            const name = parts[0];
            const arg = parts[1];

            if (name === 'min' && value.length < Number(arg)) return 'Minimum ' + arg + ' caractères.';
            if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Adresse e-mail invalide.';
            if (name === 'phone' && !/^(0|\+212)[5-7]\d{8}$/.test(value.replace(/[\s.-]/g, ''))) return 'Numéro de téléphone invalide.';
            if (name === 'date' && Number.isNaN(Date.parse(value))) return 'Date invalide.';
            if (name === 'range') {
                const bounds = arg.split(',').map(Number);
                const n = Number(value);
                if (Number.isNaN(n) || n < bounds[0] || n > bounds[1]) {
                    return 'La valeur doit être comprise entre ' + bounds[0] + ' et ' + bounds[1] + '.';
                }
            }
        }
        return '';
    },

    // Nombres et clés étrangères restent des nombres (pour que id === companyId fonctionne)
    castValue(field, value) {
        if (value === '') return value;
        if (field.type === 'number' || field.isRelation) {
            const n = Number(value);
            return Number.isNaN(n) ? value : n;
        }
        return value;
    },

    handleFormSubmit(fields, existingRecord) {
        const { config } = this.state;
        const payload = {};
        let isValid = true;

        fields.forEach(field => {
            const wrapper = document.getElementById('wrap_' + field.key);
            const errorElement = document.getElementById('err_' + field.key);
            const input = document.getElementById('field_' + field.key);

            wrapper.classList.remove('invalid');
            errorElement.textContent = '';

            const rawValue = input.value.trim();
            const errorMessage = this.validateField(field, rawValue);

            if (errorMessage) {
                wrapper.classList.add('invalid');
                errorElement.textContent = errorMessage;
                isValid = false;
            } else {
                payload[field.key] = this.castValue(field, rawValue);
            }
        });

        if (!isValid) return false;

        if (existingRecord) {
            const updated = Object.assign({}, existingRecord, payload);
            Storage.update(config.key, existingRecord.id, updated);
            this.logActivity('Modification (' + config.label + ') : ' + this.displayName(updated));
        } else {
            const created = Storage.add(config.key, payload);   // Storage.add attribue l'id numérique suivant
            this.logActivity('Ajout (' + config.label + ') : ' + this.displayName(created || payload));
        }
        return true;
    },

    /* ---------- Suppression avec confirmation ---------- */
    openDeleteModal(record) {
        const { config } = this.state;
        const name = this.displayName(record);

        this.showModal(`
            <h2>Confirmer la suppression</h2>
            <p>Voulez-vous vraiment supprimer <strong>${this.escapeHtml(name)}</strong> ? Cette action est irréversible.</p>
            <div class="modal-actions">
                <button type="button" class="btn" id="cancelDelBtn">Annuler</button>
                <button type="button" class="btn btn-danger" id="confirmDelBtn">Supprimer</button>
            </div>`);

        document.getElementById('cancelDelBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('confirmDelBtn').addEventListener('click', () => {
            Storage.remove(config.key, record.id);
            this.logActivity('Suppression (' + config.label + ') : ' + name);
            this.closeModal();
            this.updateTable();
        });
    },

    /* ---------- Export CSV (données filtrées) ---------- */
    exportCsv() {
        const { config } = this.state;
        const rows = this.getFilteredAndSortedData();
        if (!rows.length) return;

        const esc = value => '"' + String(value).replace(/"/g, '""') + '"';
        const headers = config.columns.map(c => esc(c.label)).join(';');
        const body = rows.map(item => config.columns.map(c => esc(this.resolveCellValue(item, c, true))).join(';')).join('\n');

        const blob = new Blob(['\uFEFF' + headers + '\n' + body], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'stagelink_' + config.key + '_' + new Date().toISOString().slice(0, 10) + '.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    /* ---------- Journal d'activité (lu par dashboard.js) ---------- */
    logActivity(message) {
        try {
            const storageKey = 'interntrack_activity';
            const logs = JSON.parse(localStorage.getItem(storageKey) || '[]');
            logs.unshift({
                text: message,
                date: new Date().toLocaleDateString('fr-FR', {
                    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
                })
            });
            localStorage.setItem(storageKey, JSON.stringify(logs.slice(0, 15)));
        } catch (e) {
            // Le journal ne doit jamais bloquer une opération CRUD
        }
    },

    /* ---------- Modal générique ---------- */
    showModal(innerHtml) {
        this.closeModal();
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.id = 'crudModalBackdrop';
        backdrop.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${innerHtml}</div>`;
        backdrop.addEventListener('click', event => {
            if (event.target === backdrop) this.closeModal();
        });
        document.body.appendChild(backdrop);
    },

    closeModal() {
        const existing = document.getElementById('crudModalBackdrop');
        if (existing) existing.remove();
    },

    escapeHtml(value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
};