
const welcomeSection = document.getElementById("welcome-section");
const loginSection = document.getElementById("login-section");
const registerSection = document.getElementById("register-section");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

const userRole = document.getElementById("user-role");

const studentFields = document.getElementById("student-fields");
const adminFields = document.getElementById("admin-fields");

const studentYear = document.getElementById("student-year");
const studyBranch = document.getElementById("study-branch");
const adminCode = document.getElementById("admin-code");

const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");
const loginError = document.getElementById("login-error");

const ADMIN_ACCESS_CODE = "SL-ADMIN-2026";

// Les comptes sont conservés dans le navigateur (localStorage)
let accounts = [];
try {
    accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
} catch (e) {
    accounts = [];
}

function saveAccounts() {
    try {
        localStorage.setItem("accounts", JSON.stringify(accounts));
    } catch (e) {
        // stockage indisponible : les comptes restent en mémoire
    }
}

function showSection(section) {
    welcomeSection.hidden = true;
    loginSection.hidden = true;
    registerSection.hidden = true;

    section.hidden = false;
}

// Navigation entre les pages : un seul écouteur pour tous les boutons [data-goto]
document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-goto]");
    if (!button) return;

    const target = document.getElementById(button.dataset.goto);
    if (target) {
        showSection(target);
        window.scrollTo(0, 0);
    }
});

function updateRoleFields() {
    const role = userRole.value;

    const isStudent = role === "student";
    const isAdmin = role === "admin";

    studentFields.hidden = !isStudent;
    studentYear.disabled = !isStudent;
    studyBranch.disabled = !isStudent;

    adminFields.hidden = !isAdmin;
    adminCode.disabled = !isAdmin;

    emailError.textContent = "";
}

userRole.addEventListener("change", updateRoleFields);

registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    emailError.textContent = "";
    passwordError.textContent = "";

    const role = userRole.value;

    const lastname = document.getElementById("register-lastname").value.trim();
    const firstname = document.getElementById("register-firstname").value.trim();
    const phone = document.getElementById("register-phone").value.trim();

    const emailInput = document.getElementById("register-email");
    const email = emailInput.value.trim().toLowerCase();

    const password = document.getElementById("register-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (role !== "student" && role !== "admin") {
        alert("Veuillez choisir votre profil.");
        userRole.focus();
        return;
    }

    if (role === "student" && !email.includes("-etu")) {
        emailError.textContent = "Veuillez ressaisir votre adresse e-mail. Elle doit contenir -etu.";
        emailInput.focus();
        return;
    }

    if (role === "admin" && !email.includes("@admin")) {
        emailError.textContent = "Veuillez ressaisir votre adresse e-mail. Elle doit contenir @admin.";
        emailInput.focus();
        return;
    }

    if (role === "admin" && adminCode.value !== ADMIN_ACCESS_CODE) {
        alert("Le code d'autorisation est incorrect.");
        adminCode.focus();
        return;
    }

    if (password.length < 6) {
        passwordError.textContent = "Le mot de passe doit contenir au moins 6 caractères.";
        return;
    }

    if (password !== confirmPassword) {
        passwordError.textContent = "Les deux mots de passe ne correspondent pas.";
        document.getElementById("confirm-password").focus();
        return;
    }

    const existingAccount = accounts.find(function (account) {
        return account.email === email;
    });

    if (existingAccount) {
        emailError.textContent = "Cette adresse e-mail possède déjà un compte.";
        emailInput.focus();
        return;
    }

    const newAccount = {
        role: role,
        lastname: lastname,
        firstname: firstname,
        phone: phone,
        email: email,
        password: password,
        year: role === "student" ? studentYear.value : null,
        branch: role === "student" ? studyBranch.value.trim() : null
    };

    accounts.push(newAccount);
    saveAccounts();

    alert("Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.");

    registerForm.reset();
    updateRoleFields();

    showSection(loginSection);

    document.getElementById("login-email").value = email;
    document.getElementById("login-password").value = "";
});

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    loginError.textContent = "";

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    const account = accounts.find(function (user) {
        return user.email === email && user.password === password;
    });

    if (!account) {
        loginError.textContent = "Adresse e-mail ou mot de passe incorrect.";
        return;
    }

    // On mémorise l'utilisateur connecté puis on l'envoie vers sa page
    Auth.login(account);
    window.location.href = account.role === "admin" ? PAGE_ADMIN : PAGE_STUDENT;
});

// État initial cohérent des champs selon le rôle
updateRoleFields();