/* ==========================================================
   StageLink - login.js  (index.html)
   Accueil + connexion + inscription, dans un seul fichier.
   Dépend de : common.js (Auth). À charger APRÈS common.js.
   ========================================================== */

// Déjà connecté : on va directement au tableau de bord
if (Auth.getUser()) {
    window.location.href = "dashboard.html";
}

const ADMIN_ACCESS_CODE = "SL-ADMIN-2026";   // lisible dans le navigateur (limite connue, sans backend)

const sections = {
    "welcome-section": document.getElementById("welcome-section"),
    "login-section": document.getElementById("login-section"),
    "register-section": document.getElementById("register-section")
};

/* ---------- Navigation entre accueil, connexion et inscription ---------- */
function showSection(id) {
    Object.keys(sections).forEach(function (key) {
        sections[key].hidden = key !== id;
    });
    window.scrollTo(0, 0);
}

document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-goto]");
    if (button && sections[button.dataset.goto]) {
        showSection(button.dataset.goto);
    }
});

/* ---------- Connexion ---------- */
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginEmailError = document.getElementById("email-error");
const loginPasswordError = document.getElementById("password-error");
const loginError = document.getElementById("login-error");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    loginEmailError.textContent = "";
    loginPasswordError.textContent = "";
    loginError.textContent = "";
    loginError.hidden = true;

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (!email) {
        loginEmailError.textContent = "Veuillez saisir votre adresse e-mail.";
        loginEmail.focus();
        return;
    }
    if (!password) {
        loginPasswordError.textContent = "Veuillez saisir votre mot de passe.";
        loginPassword.focus();
        return;
    }

    // Auth.login cherche dans les 2 comptes du sujet puis dans les comptes inscrits
    if (Auth.login(email, password)) {
        window.location.href = "dashboard.html";
    } else {
        loginError.textContent = "Adresse e-mail ou mot de passe incorrect.";
        loginError.hidden = false;
    }
});

/* ---------- Inscription ---------- */
const registerForm = document.getElementById("register-form");
const userRole = document.getElementById("user-role");
const studentFields = document.getElementById("student-fields");
const adminFields = document.getElementById("admin-fields");
const studentYear = document.getElementById("student-year");
const studyBranch = document.getElementById("study-branch");
const adminCode = document.getElementById("admin-code");
const registerEmailError = document.getElementById("register-email-error");
const registerPasswordError = document.getElementById("register-password-error");
const registerError = document.getElementById("register-error");

function saveAccounts(list) {
    try {
        localStorage.setItem(Auth.ACCOUNTS_KEY, JSON.stringify(list));
    } catch (e) {
        // stockage indisponible
    }
}

function updateRoleFields() {
    const isStudent = userRole.value === "student";
    const isAdmin = userRole.value === "admin";

    studentFields.hidden = !isStudent;
    studentYear.disabled = !isStudent;
    studyBranch.disabled = !isStudent;

    adminFields.hidden = !isAdmin;
    adminCode.disabled = !isAdmin;

    registerEmailError.textContent = "";
}

userRole.addEventListener("change", updateRoleFields);

function registerFail(message, field) {
    registerError.textContent = message;
    registerError.hidden = false;
    if (field) field.focus();
}

registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    registerEmailError.textContent = "";
    registerPasswordError.textContent = "";
    registerError.textContent = "";
    registerError.hidden = true;

    const role = userRole.value;
    const lastname = document.getElementById("register-lastname").value.trim();
    const firstname = document.getElementById("register-firstname").value.trim();
    const phone = document.getElementById("register-phone").value.trim();
    const emailInput = document.getElementById("register-email");
    const email = emailInput.value.trim().toLowerCase();
    const password = document.getElementById("register-password").value;
    const confirmInput = document.getElementById("confirm-password");

    if (role !== "student" && role !== "admin") {
        return registerFail("Veuillez choisir votre profil.", userRole);
    }
    if (!lastname || !firstname || !phone) {
        return registerFail("Veuillez remplir le nom, le prénom et le téléphone.");
    }
    if (role === "student" && (!studentYear.value || !studyBranch.value.trim())) {
        return registerFail("Veuillez indiquer votre année d'étude et votre filière.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        registerEmailError.textContent = "Adresse e-mail invalide.";
        emailInput.focus();
        return;
    }
    if (role === "student" && !email.includes("-etu")) {
        registerEmailError.textContent = "Veuillez ressaisir votre adresse e-mail. Elle doit contenir -etu.";
        emailInput.focus();
        return;
    }
    if (role === "admin" && !email.includes("@admin")) {
        registerEmailError.textContent = "Veuillez ressaisir votre adresse e-mail. Elle doit contenir @admin.";
        emailInput.focus();
        return;
    }
    if (role === "admin" && adminCode.value !== ADMIN_ACCESS_CODE) {
        return registerFail("Le code d'autorisation est incorrect.", adminCode);
    }
    if (password.length < 6) {
        registerPasswordError.textContent = "Le mot de passe doit contenir au moins 6 caractères.";
        return;
    }
    if (password !== confirmInput.value) {
        registerPasswordError.textContent = "Les deux mots de passe ne correspondent pas.";
        confirmInput.focus();
        return;
    }

    // Adresse déjà utilisée : par un compte inscrit ou par un des 2 comptes du sujet
    const accounts = Auth.getStoredAccounts();
    const alreadyUsed = accounts.some(function (a) { return a.email === email; })
        || USERS.some(function (u) { return u.email === email; });
    if (alreadyUsed) {
        registerEmailError.textContent = "Cette adresse e-mail possède déjà un compte.";
        emailInput.focus();
        return;
    }

    accounts.push({
        role: role,
        lastname: lastname,
        firstname: firstname,
        phone: phone,
        email: email,
        password: password,
        year: role === "student" ? studentYear.value : null,
        branch: role === "student" ? studyBranch.value.trim() : null
    });
    saveAccounts(accounts);

    alert("Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.");

    registerForm.reset();
    updateRoleFields();
    showSection("login-section");
    loginEmail.value = email;
    loginPassword.value = "";
    loginPassword.focus();
});

// État initial cohérent des champs selon le rôle
updateRoleFields();
