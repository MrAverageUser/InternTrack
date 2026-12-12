const CrudEngine = {
    state: {
        config: null,
        container: null,
        search: '',
        filters: {},
        sortKey: null,
        sortDir: 'asc',
        page: 1,
        perPage: 10
    },

    render(config, container) {
        this.state = {
            config,
            container,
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

    renderShell() {
        const { config, container } = this.state;
        const canCreate = Auth.can(config.key, 'c');

        const filterHtml = (config.filters || []).map((f, idx) => {
            const options = this.getFilterOptions(f);
            return `
                <select id="crudFilter_${idx}" data-filter-key="${f.key}" class="input" aria-label="${f.label}">
                    <option value="">Tous : ${f.label}</option>
                    ${options.map(opt => `<option value="${this.escapeHtml(opt.value)}">${this.escapeHtml(opt.label)}</option>`).join('')}
                </select>
            `;
        }).join('');

        container.innerHTML = `
            <div class="page-header">
                <h2>Gestion : ${this.escapeHtml(config.label)}</h2>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" id="btnExportCsv" class="btn">Exporter CSV</button>
                    ${canCreate ? `<button type="button" id="btnAddEntity" class="btn btn-primary">+ Ajouter</button>` : ''}
                </div>
            </div>

            <div class="toolbar">
                <input type="search" id="crudSearch" class="input" placeholder="Rechercher dans ${this.escapeHtml(config.label.toLowerCase())}...">
                ${filterHtml}
                <select id="crudPerPage" class="input" aria-label="Lignes par page">
                    <option value="10">10 lignes</option>
                    <option value="25">25 lignes</option>
                    <option value="50">50 lignes</option>
                </select>
            </div>

            <div class="table-wrap" id="crudTableWrap"></div>
            <div class="pagination" id="crudPagination"></div>
        `;

        document.getElementById('crudSearch').addEventListener('input', (e) => {
            this.state.search = e.target.value.trim().toLowerCase();
            this.state.page = 1;
            this.updateTable();
        });

        (config.filters || []).forEach((f, idx) => {
            const el = document.getElementById(`crudFilter_${idx}`);
            if (el) {
                el.addEventListener('change', (e) => {
                    this.state.filters[f.key] = e.target.value;
                    this.state.page = 1;
                    this.updateTable();
                });
            }
        });

        document.getElementById('crudPerPage').addEventListener('change', (e) => {
            this.state.perPage = parseInt(e.target.value, 10) || 10;
            this.state.page = 1;
            this.updateTable();
        });

        document.getElementById('btnExportCsv').addEventListener('click', () => this.exportCsv());

        const btnAdd = document.getElementById('btnAddEntity');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => this.openFormModal(null));
        }
    },

    getFilterOptions(filterDef) {
        if (Array.isArray(filterDef.options)) {
            return filterDef.options.map(o => typeof o === 'object' ? o : { value: String(o), label: String(o) });
        }
        if (filterDef.refEntity && typeof ENTITIES !== 'undefined' && ENTITIES[filterDef.refEntity]) {
            const refItems = Storage.getAll(filterDef.refEntity) || [];
            const labelKey = filterDef.refLabel || 'name';
            return refItems.map(item => ({
                value: String(item.id),
                label: String(item[labelKey] || item.title || item.id)
            }));
        }
        const items = Storage.getAll(this.state.config.key) || [];
        const unique = [...new Set(items.map(i => i[filterDef.key]).filter(v => v !== undefined && v !== null && v !== ''))];
        return unique.map(v => ({ value: String(v), label: String(v) }));
    },

    getFilteredAndSortedData() {
        const { config, search, filters, sortKey, sortDir } = this.state;
        let items = [...(Storage.getAll(config.key) || [])];

        Object.entries(filters).forEach(([key, val]) => {
            if (val !== '') {
                items = items.filter(item => String(item[key] ?? '') === val);
            }
        });

        if (search) {
            items = items.filter(item => {
                return config.columns.some(col => {
                    const displayVal = this.resolveCellValue(item, col, true);
                    return String(displayVal).toLowerCase().includes(search);
                });
            });
        }

        if (sortKey) {
            const colDef = config.columns.find(c => c.key === sortKey);
            items.sort((a, b) => {
                const valA = colDef ? this.resolveCellValue(a, colDef, true) : (a[sortKey] ?? '');
                const valB = colDef ? this.resolveCellValue(b, colDef, true) : (b[sortKey] ?? '');

                if (typeof valA === 'number' && typeof valB === 'number') {
                    return sortDir === 'asc' ? valA - valB : valB - valA;
                }
                const cmp = String(valA).localeCompare(String(valB), 'fr', { numeric: true, sensitivity: 'base' });
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }

        return items;
    },

    updateTable() {
        const { config, page, perPage, sortKey, sortDir } = this.state;
        const tableWrap = document.getElementById('crudTableWrap');
        const paginationWrap = document.getElementById('crudPagination');

        const allFiltered = this.getFilteredAndSortedData();
        const total = allFiltered.length;
        const totalPages = Math.max(1, Math.ceil(total / perPage));
        const currentPage = Math.min(Math.max(1, page), totalPages);
        this.state.page = currentPage;

        const startIdx = (currentPage - 1) * perPage;
        const pageItems = allFiltered.slice(startIdx, startIdx + perPage);

        if (total === 0) {
            tableWrap.innerHTML = `<div class="empty">Aucun enregistrement trouvé.</div>`;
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
                </tr>
            `;
        }).join('');

        tableWrap.innerHTML = `
            <table>
                <thead>
                    <tr>
                        ${theadHtml}
                        <th style="cursor:default;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${tbodyHtml}
                </tbody>
            </table>
        `;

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
                const id = btn.dataset.id;
                const action = btn.dataset.action;
                const record = typeof Storage.getById === 'function'
                    ? Storage.getById(config.key, id)
                    : (Storage.getAll(config.key) || []).find(x => String(x.id) === String(id));
                if (!record) return;

                if (action === 'view') this.openViewModal(record);
                if (action === 'edit') this.openFormModal(record);
                if (action === 'delete') this.openDeleteModal(record);
            });
        });

        this.renderPagination(paginationWrap, total, startIdx, pageItems.length, currentPage, totalPages);
    },

    renderPagination(container, total, startIdx, count, currentPage, totalPages) {
        const from = startIdx + 1;
        const to = startIdx + count;

        let pagesHtml = `
            <button
                type="button"
                class="btn btn-sm"
                data-page="${currentPage - 1}"
                ${currentPage === 1 ? 'disabled' : ''}
            >
                Préc.
            </button>
        `;

        for (let page = 1; page <= totalPages; page++) {
            pagesHtml += `
                <button
                    type="button"
                    class="btn btn-sm ${page === currentPage ? 'current' : ''}"
                    data-page="${page}"
                >
                    ${page}
                </button>
            `;
        }

        pagesHtml += `
            <button
                type="button"
                class="btn btn-sm"
                data-page="${currentPage + 1}"
                ${currentPage === totalPages ? 'disabled' : ''}
            >
                Suiv.
            </button>
        `;

        container.innerHTML = `
            <div>Affichage de ${from} à ${to} sur ${total} entrées</div>
            <div class="pages">${pagesHtml}</div>
        `;

        container.querySelectorAll('button[data-page]').forEach((button) => {
            button.addEventListener('click', () => {
                const targetPage = parseInt(button.dataset.page, 10);

                if (targetPage >= 1 && targetPage <= totalPages) {
                    this.state.page = targetPage;
                    this.updateTable();
                }
            });
        });
    },

    resolveCellValue(item, column, plainText = false) {
        let rawValue = item[column.key];

        // Resolve a foreign-key value into its display label.
        if (column.refEntity) {
            const references = Storage.getAll(column.refEntity) || [];
            const match = references.find(
                (entry) => String(entry.id) === String(rawValue)
            );

            rawValue = match
                ? (match[column.refLabel || 'name'] || match.title || rawValue)
                : (rawValue || '—');
        }

        // Apply a custom formatter when one is provided.
        if (typeof column.format === 'function') {
            const formatted = column.format(rawValue, item);

            return plainText
                ? String(formatted).replace(/<[^>]*>/g, '')
                : formatted;
        }

        // Render badges only in the HTML table, not in plain-text output.
        if (column.badge && !plainText) {
            const badgeClass = typeof column.badge === 'function'
                ? column.badge(rawValue)
                : (column.badge[rawValue] || 'badge-muted');

            return `
                <span class="badge ${badgeClass}">
                    ${this.escapeHtml(rawValue ?? '—')}
                </span>
            `;
        }

        return plainText
            ? (rawValue ?? '')
            : this.escapeHtml(rawValue ?? '—');
    },

    openViewModal(record) {
        const { config } = this.state;
        const fieldsToShow = config.fields || config.columns;

        const rowsHtml = fieldsToShow.map((field) => {
            const value = this.resolveCellValue(record, field, false);

            return `
                <dl class="detail-row">
                    <dt>${this.escapeHtml(field.label)}</dt>
                    <dd>${value}</dd>
                </dl>
            `;
        }).join('');

        this.showModal(`
            <h2>Détails — ${this.escapeHtml(config.singular || config.label)}</h2>
            <div>${rowsHtml}</div>
            <div class="modal-actions">
                <button
                    type="button"
                    class="btn btn-primary"
                    id="modalCloseBtn"
                >
                    Fermer
                </button>
            </div>
        `);

        document
            .getElementById('modalCloseBtn')
            .addEventListener('click', () => this.closeModal());
    },

    openFormModal(record) {
        const { config } = this.state;
        const isEdit = Boolean(record);
        const fields = config.fields || [];

        const fieldsHtml = fields.map((field) => {
            const value = isEdit
                ? (record[field.key] ?? '')
                : (field.default ?? '');

            const requiredMark = field.required ? ' *' : '';
            let inputHtml = '';

            if (field.type === 'select') {
                const options = this.getFieldOptions(field);

                inputHtml = `
                    <select
                        id="field_${field.key}"
                        name="${field.key}"
                    >
                        <option value="">-- Sélectionner --</option>
                        ${options.map((option) => `
                            <option
                                value="${this.escapeHtml(option.value)}"
                                ${String(option.value) === String(value) ? 'selected' : ''}
                            >
                                ${this.escapeHtml(option.label)}
                            </option>
                        `).join('')}
                    </select>
                `;
            } else if (field.type === 'textarea') {
                inputHtml = `
                    <textarea
                        id="field_${field.key}"
                        name="${field.key}"
                        placeholder="${this.escapeHtml(field.placeholder || '')}"
                    >${this.escapeHtml(value)}</textarea>
                `;
            } else {
                const type = field.type || 'text';
                const minAttribute = field.min !== undefined
                    ? `min="${field.min}"`
                    : '';
                const maxAttribute = field.max !== undefined
                    ? `max="${field.max}"`
                    : '';
                const stepAttribute = field.step !== undefined
                    ? `step="${field.step}"`
                    : '';

                inputHtml = `
                    <input
                        type="${type}"
                        id="field_${field.key}"
                        name="${field.key}"
                        value="${this.escapeHtml(value)}"
                        placeholder="${this.escapeHtml(field.placeholder || '')}"
                        ${minAttribute}
                        ${maxAttribute}
                        ${stepAttribute}
                    >
                `;
            }

            return `
                <div class="form-group" id="wrap_${field.key}">
                    <label for="field_${field.key}">
                        ${this.escapeHtml(field.label)}${requiredMark}
                    </label>
                    ${inputHtml}
                    <small class="error-message" id="err_${field.key}"></small>
                </div>
            `;
        }).join('');

        this.showModal(`
            <h2>
                ${isEdit ? 'Modifier' : 'Ajouter'} —
                ${this.escapeHtml(config.singular || config.label)}
            </h2>

            <form id="crudEntityForm" novalidate>
                ${fieldsHtml}

                <div class="modal-actions">
                    <button type="button" class="btn" id="modalCancelBtn">
                        Annuler
                    </button>
                    <button type="submit" class="btn btn-primary">
                        ${isEdit ? 'Enregistrer' : 'Créer'}
                    </button>
                </div>
            </form>
        `);

        document
            .getElementById('modalCancelBtn')
            .addEventListener('click', () => this.closeModal());

        document
            .getElementById('crudEntityForm')
            .addEventListener('submit', (event) => {
                event.preventDefault();

                if (this.handleFormSubmit(fields, record)) {
                    this.closeModal();
                    this.updateTable();
                }
            });
    },

    getFieldOptions(fieldDef) {
        if (Array.isArray(fieldDef.options)) {
            return fieldDef.options.map((option) => (
                typeof option === 'object'
                    ? option
                    : { value: String(option), label: String(option) }
            ));
        }

        if (fieldDef.refEntity) {
            const items = Storage.getAll(fieldDef.refEntity) || [];
            const labelKey = fieldDef.refLabel || 'name';

            return items.map((item) => ({
                value: String(item.id),
                label: String(item[labelKey] || item.title || item.id)
            }));
        }

        return [];
    },

    handleFormSubmit(fields, existingRecord) {
        const { config } = this.state;
        const payload = {};
        let isValid = true;

        fields.forEach((field) => {
            const wrapper = document.getElementById(`wrap_${field.key}`);
            const errorElement = document.getElementById(`err_${field.key}`);
            const input = document.getElementById(`field_${field.key}`);

            wrapper.classList.remove('invalid');
            errorElement.textContent = '';

            let rawValue = input.value.trim();
            let errorMessage = '';

            if (field.required && !rawValue) {
                errorMessage = 'Ce champ est obligatoire.';
            } else if (rawValue) {
                if (field.type === 'email') {
                    const isValidEmail = (
                        typeof Validators !== 'undefined'
                        && typeof Validators.email === 'function'
                    )
                        ? Validators.email(rawValue)
                        : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawValue);

                    if (!isValidEmail) {
                        errorMessage = 'Adresse email invalide.';
                    }
                } else if (field.type === 'number') {
                    const numberValue = Number(rawValue);

                    if (Number.isNaN(numberValue)) {
                        errorMessage = 'Valeur numérique invalide.';
                    } else if (
                        field.min !== undefined
                        && numberValue < field.min
                    ) {
                        errorMessage = `La valeur minimale est ${field.min}.`;
                    } else if (
                        field.max !== undefined
                        && numberValue > field.max
                    ) {
                        errorMessage = `La valeur maximale est ${field.max}.`;
                    }

                    rawValue = numberValue;
                } else if (typeof field.validate === 'function') {
                    errorMessage = field.validate(rawValue, payload) || '';
                }
            }

            if (errorMessage) {
                wrapper.classList.add('invalid');
                errorElement.textContent = errorMessage;
                isValid = false;
            } else {
                payload[field.key] = rawValue;
            }
        });

        if (!isValid) {
            return false;
        }

        if (existingRecord) {
            const updatedRecord = {
                ...existingRecord,
                ...payload,
                updatedAt: new Date().toISOString()
            };

            if (typeof Storage.update === 'function') {
                Storage.update(config.key, existingRecord.id, updatedRecord);
            } else {
                const items = Storage.getAll(config.key) || [];
                const index = items.findIndex(
                    (item) => String(item.id) === String(existingRecord.id)
                );

                if (index !== -1) {
                    items[index] = updatedRecord;
                    Storage.saveAll(config.key, items);
                }
            }

            this.logActivity(
                `Modification (${config.singular || config.label}) : ${
                    payload.name || payload.title || existingRecord.id
                }`
            );
        } else {
            const createdRecord = {
                id: `${config.key}_${Date.now()}`,
                ...payload,
                createdAt: new Date().toISOString()
            };

            if (typeof Storage.add === 'function') {
                Storage.add(config.key, createdRecord);
            } else {
                const items = Storage.getAll(config.key) || [];
                items.unshift(createdRecord);
                Storage.saveAll(config.key, items);
            }

            this.logActivity(
                `Ajout (${config.singular || config.label}) : ${
                    payload.name || payload.title || createdRecord.id
                }`
            );
        }

        return true;
    },

    openDeleteModal(record) {
        const { config } = this.state;
        const displayName = record.name || record.title || record.id;

        this.showModal(`
            <h2>Confirmer la suppression</h2>
            <p>
                Voulez-vous vraiment supprimer
                <strong>${this.escapeHtml(displayName)}</strong> ?
                Cette action est irréversible.
            </p>

            <div class="modal-actions">
                <button type="button" class="btn" id="cancelDelBtn">
                    Annuler
                </button>
                <button
                    type="button"
                    class="btn btn-danger"
                    id="confirmDelBtn"
                >
                    Supprimer
                </button>
            </div>
        `);

        document
            .getElementById('cancelDelBtn')
            .addEventListener('click', () => this.closeModal());

        document
            .getElementById('confirmDelBtn')
            .addEventListener('click', () => {
                if (typeof Storage.remove === 'function') {
                    Storage.remove(config.key, record.id);
                } else {
                    const items = (Storage.getAll(config.key) || []).filter(
                        (item) => String(item.id) !== String(record.id)
                    );

                    Storage.saveAll(config.key, items);
                }

                this.logActivity(
                    `Suppression (${config.singular || config.label}) : ${displayName}`
                );

                this.closeModal();
                this.updateTable();
            });
    },

    exportCsv() {
        const { config } = this.state;
        const rows = this.getFilteredAndSortedData();

        if (!rows.length) {
            return;
        }

        const escapeCsvValue = (value) => (
            `"${String(value).replace(/"/g, '""')}"`
        );

        const headers = config.columns
            .map((column) => escapeCsvValue(column.label))
            .join(';');

        const body = rows.map((item) => (
            config.columns.map((column) => {
                const value = this.resolveCellValue(item, column, true);
                return escapeCsvValue(value);
            }).join(';')
        )).join('\n');

        const csvContent = '\uFEFF' + headers + '\n' + body;
        const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `interntrack_${config.key}_${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    logActivity(message) {
        try {
            const storageKey = 'interntrack_activity';
            const logs = JSON.parse(
                localStorage.getItem(storageKey) || '[]'
            );

            logs.unshift({
                text: message,
                date: new Date().toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })
            });

            localStorage.setItem(
                storageKey,
                JSON.stringify(logs.slice(0, 15))
            );
        } catch (_) {
            // Activity logging must not interrupt the CRUD operation.
        }
    },

    showModal(innerHtml) {
        this.closeModal();

        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.id = 'crudModalBackdrop';

        backdrop.innerHTML = `
            <div class="modal" role="dialog" aria-modal="true">
                ${innerHtml}
            </div>
        `;

        backdrop.addEventListener('click', (event) => {
            if (event.target === backdrop) {
                this.closeModal();
            }
        });

        document.body.appendChild(backdrop);
    },

    closeModal() {
        const existingModal = document.getElementById('crudModalBackdrop');

        if (existingModal) {
            existingModal.remove();
        }
    },

    escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
};
