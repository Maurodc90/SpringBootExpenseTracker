const loginButton = document.getElementById("login-button");
const message = document.getElementById("message");

/**
 * Sends the username and password to the server.
 * On success saves the token and opens the expenses page, otherwise shows an error message.
 */
async function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const credentials = { username: username, password: password };

    const response = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
    });

    if (response.ok) {
        const data = await response.json();
        sessionStorage.setItem("token", data.token);
        window.location.href = "expenses.html";
        return;
    }
    if (response.status === 400) {
        const errors = await response.json();
        message.textContent = Object.values(errors).join(", ");
        return;
    }
    if (response.status === 401) {
        message.textContent = "Wrong username or password.";
        return;
    }
    message.textContent = "Something went wrong.";
}

loginButton.addEventListener("click", login);
