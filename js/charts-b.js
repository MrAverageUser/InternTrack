function renderChartsB(){
    const companies = Storage.getAll('companies');
    const offers =Storage.getAll('offers');
    const COLORS =   ['#142B4A', '#245B78', '#20B8A8', '#7FB7C9', '#A8D8D2', '#5C7A99', '#D6E2EC'];

    const bySector ={};
    offers.forEach(function(offer){
        const company = companies.find(function(c){return c.id=== offer.companyId});
        const sector = company ? company.secteur : 'Inconnu';
        bySector[sector]=(bySector[sector] || 0)+1;
    });
    const sectorCanvas = document.getElementById('chartSectors');
    if(sectorCanvas){
        new Chart(sectorCanvas , {
            type:'pie', 
            data:{
                labels: Object.keys(bySector),
                datasets: [{data: Object.values(bySector),backgroundColor :COLORS}]
            },
            options : {
                responsive : true,
                maintainAspectRatio: false,
                plugins: { legend:{ position:'bottom'}}
            }
        });
    }
    const MONTHS =[ 'janv.' , 'févr.' , 'mars.', 'avr.', 'mai.' , 'juin','juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    const byMonth={};
    offers.forEach(function(offer){
        if(!offer.datePublication)return;
        const key = offer.datePublication.slice(0, 7);
        byMonth[key]=(byMonth[key] || 0) +1;
    });
    const keys = Object.keys(byMonth).sort();
    const labels =keys.map(function(k){
        const parts= k.split('-');
        return MONTHS[parseInt(parts[1], 10)-1]+' '+parts[0];
    });
    const monthCanvas = document.getElementById('chartOffers');
    if(monthCanvas){
        new Chart(monthCanvas, {
            type:'line',
            data:{
                labels: labels,
                datasets:[{
                    label:'Offres publiées',
                    data: keys.map(function(k){ return byMonth[k];}),
                    borderColor: '#245B78',
                    backgroundColor:'#20B8A8',
                    tension: 0.3,
                    pointRadius:4
                }]
            },
            options:{
                responsive:true,
                maintainAspectRatio:false,
                scales: {y:{beginAtZero : true, ticks:{ precision:0}}},
                plugins: {legend:{ display:false }}
            }
        });
    }
}