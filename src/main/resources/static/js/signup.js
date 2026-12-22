const signupButton = document.getElementById("signup-button");
const message = document.getElementById("message");

/**
 * Sends the new account details to the server.
 * On success saves the token and opens the expenses page, otherwise shows an error message.
 */
async function signup() {
    const fullName = document.getElementById("fullName").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const credentials = { fullName: fullName, username: username, password: password };

    const response = await fetch("/signup", {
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
    if (response.status === 409) {
        message.textContent = "That username is already taken. Please choose another one.";
        return;
    }
    if (response.status === 400) {
        const errors = await response.json();
        message.textContent = Object.values(errors).join(", ");
        return;
    }
    message.textContent = "Something went wrong.";
}

signupButton.addEventListener("click", signup);
