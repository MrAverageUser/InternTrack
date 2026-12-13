const welcomesection=document.getElementById("welcome-section");
const loginsection=document.getElementById("login-section");
const registersection=document.getElementById("register-section");

//boutons de navigation
const showloginbtn=document.getElementById("show-login");
const showregisterbtn=document.getElementById("show-register");
const backtowelcomebtn=document.getElementById("back-to-welcome");
const logintoregisterbtn=document.getElementById("login-to-register");
const registertologin=document.getElementById("register-to-login");

//fonction pour afficher une section
function showSection(section){
    welcomesection.hidden=true;
    loginsection.hidden=true;
    registersection.hidden=true;

     section.hidden=false;
}
 
  //afficher la connexion
  showloginbtn.addEventListener("click",function(){
    showSection(loginsection);
  });
  //afficher l'inscription
  showregisterbtn.addEventListener("click",function(){
    showSection(registersection);
  });
  //retour à l'acceuil
  backtowelcomebtn.addEventListener("click",function(){
    showSection(welcomesection);
  });
  //passer de la connexion à l'inscription
  logintoregisterbtn.addEventListener("click",function(){
    showSection(loginsection);
  });
   
  