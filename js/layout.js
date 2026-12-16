const Layout={
    order:['students', 'companies', 'offers' , 'applications' , 'supervisors' , 'evaluations'],
    init(activeKey){
        Auth.requireAuth();
        const user=Auth.getUser();
        this.renderSidebar(activeKey, user);
        this.renderNavbar(activeKey,user);
    },
    renderSidebar(activeKey , user){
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
        const title = activeKey ==='dashboard' ? 'Tableau de bord' : (ENTITIES[activeKey] ? ENTITIES[activeKey].label : 'StageLink');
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
        document.getElementById('burger').addEventListener('click', ()=>{
            document.getElementById('sidebar').classList.toggle('open');
        }); 
    }
};