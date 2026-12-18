const Layout={
    order:['students', 'companies', 'offers' , 'applications' , 'supervisors' , 'evaluations'],
    init(activeKey){
        Auth.requireAuth();
        const user = Auth.getUser();
        if (!user) return;
        this.renderSidebar(activeKey, user);
        this.renderNavbar(activeKey, user);
    },
    renderSidebar(activeKey , user){
        if (user.role !== 'admin') {
            document.getElementById('sidebar').innerHTML =
                '<div class="brand">StageLink</div><nav><a href="student.html" class="active">Offres de stage</a></nav>';
        return;
        }
        const links= [`<a href="dashboard.html" class="${activeKey==='dashboard' ? 'active': ''}">Dashboard</a>`];

        this.order.forEach(key=>{
            const config=ENTITIES[key];
            if(!config) return;
            if(!Auth.can(key,'r')) return;
            const cls=key===activeKey?'active' : '';
            links.push(`<a href="entity.html?e=${key}" class="${cls}">${config.label}</a>`);
        });
        document.getElementById('sidebar').innerHTML=`<div class="brand">StageLink</div><nav>${links.join('')}</nav>`;
    },
    renderNavbar(activeKey, user){
        const title = activeKey === 'dashboard' ? 'Tableau de bord' : activeKey === 'student' ? 'Offres de stage': (ENTITIES[activeKey] ? ENTITIES[activeKey].label : 'StageLink');
        const roleLabel = user.role === 'admin' ? 'Responsable' : 'Etudiant';
        document.getElementById('navbar').innerHTML=`
         <div style="display:flex;align-items:center;gap:12px;">
           <button type="button" id="burger" class="btn btn-sm" aria-label="Ouvrir le menu">Menu</button>
           <h1 class="nav-title">${title}</h1>
         </div>
         <div class="nav-user">
           <span class="nav-name">${user.name} . ${roleLabel}</span>
           <button type="button" id="logoutBtn" class="btn btn-sm" >Deconnexion</button>
         </div>`;
        document.getElementById('logoutBtn').addEventListener('click', ()=>{
            Auth.logout();
            window.location.href='index2.html';
        });
        const sidebar = document.getElementById('sidebar');
        let overlay = document.getElementById('sidebarOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'sidebarOverlay';
            overlay.className = 'sidebar-overlay';
            document.body.appendChild(overlay);
        }
        const toggleMenu = open => {
            sidebar.classList.toggle('open', open);
            overlay.classList.toggle('show', open);
        };
        document.getElementById('burger').addEventListener('click', () => toggleMenu(!sidebar.classList.contains('open')));
        overlay.addEventListener('click', () => toggleMenu(false));
        sidebar.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
    }
};
