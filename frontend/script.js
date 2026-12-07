// script.js
// Handles the sign up form, the login form, and the welcome screen.

// The page and the API come from the same server, so the address is empty.
const API_URL = "";

// The name we use to save the login token in the browser.
const TOKEN_KEY = "access_token";

// 1. Select the HTML elements we need.
const authSection = document.getElementById("auth-section");
const welcomeSection = document.getElementById("welcome-section");

const tabLogin = document.getElementById("tab-login");
const tabSignup = document.getElementById("tab-signup");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const message = document.getElementById("message");

const userName = document.getElementById("user-name");
const userEmail = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");


// 2. Small helper functions.

// Show a message. type is "success" or "error".
function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}

function clearMessage() {
  message.className = "message hidden";
}

// Show either the "login" form or the "signup" form.
function showForm(formName) {
  const showLogin = formName === "login";

  loginForm.classList.toggle("hidden", !showLogin);
  signupForm.classList.toggle("hidden", showLogin);
  tabLogin.classList.toggle("active", showLogin);
  tabSignup.classList.toggle("active", !showLogin);
  clearMessage();
}

// Show the welcome screen for a logged-in user.
function showWelcome(user) {
  userName.textContent = user.name;
  userEmail.textContent = user.email;
  authSection.classList.add("hidden");
  welcomeSection.classList.remove("hidden");
}

// Show the login / sign up screen.
function showAuth() {
  welcomeSection.classList.add("hidden");
  authSection.classList.remove("hidden");
}

// Turn an error into text the user can read.
function getErrorText(error) {
  // fetch() fails with a TypeError when the server cannot be reached.
  if (error instanceof TypeError) {
    return "Cannot reach the server. Is it running?";
  }
  return error.message;
}


// 3. Talk to the API.

// Send a request to the API and return the JSON answer.
async function apiRequest(path, options = {}) {
  const response = await fetch(API_URL + path, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // FastAPI sends errors as { "detail": "..." } or, for invalid
    // form data, as a list of problems.
    if (Array.isArray(data.detail)) {
      const problems = data.detail.map((item) => item.loc[item.loc.length - 1] + ": " + item.msg);
      throw new Error(problems.join(". "));
    }
    throw new Error(data.detail || "Something went wrong. Please try again.");
  }

  return data;
}

// Options for sending JSON data with POST.
function postJson(data) {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

// Ask the API who is logged in, using the saved token.
async function loadProfile() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    showAuth();
    return;
  }

  try {
    const user = await apiRequest("/me", {
      headers: { Authorization: "Bearer " + token },
    });
    showWelcome(user);
  } catch (error) {
    // The token is wrong or has expired, so forget it.
    localStorage.removeItem(TOKEN_KEY);
    showAuth();
  }
}


// 4. Connect the buttons and forms to the code.

tabLogin.addEventListener("click", () => showForm("login"));
tabSignup.addEventListener("click", () => showForm("signup"));

// Sign up
signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();   // stop the page from reloading

  const button = signupForm.querySelector("button[type='submit']");
  const email = document.getElementById("signup-email").value.trim();

  button.disabled = true;   // stops double clicks while we wait
  try {
    await apiRequest("/register", postJson({
      name: document.getElementById("signup-name").value.trim(),
      email: email,
      password: document.getElementById("signup-password").value,
    }));

    signupForm.reset();
    showForm("login");
    document.getElementById("login-email").value = email;
    showMessage("Account created! You can log in now.", "success");
  } catch (error) {
    showMessage(getErrorText(error), "error");
  } finally {
    button.disabled = false;
  }
});

// Log in
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = loginForm.querySelector("button[type='submit']");

  button.disabled = true;
  try {
    const data = await apiRequest("/login", postJson({
      email: document.getElementById("login-email").value.trim(),
      password: document.getElementById("login-password").value,
    }));

    localStorage.setItem(TOKEN_KEY, data.access_token);   // remember the login
    loginForm.reset();
    clearMessage();
    await loadProfile();
  } catch (error) {
    showMessage(getErrorText(error), "error");
  } finally {
    button.disabled = false;
  }
});

// Log out
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem(TOKEN_KEY);
  showAuth();
  showForm("login");
  showMessage("You have been logged out.", "success");
});

// When the page opens, check if the user is already logged in.
loadProfile();
