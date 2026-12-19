const loginButton = document.getElementById("login-button");


loginButton.addEventListener("click", async function () {
    const password = document.getElementById("password").value;
    const username = document.getElementById("username").value;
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
    } else {
        const message = document.getElementById("message");

        if(response.status === 400){
            const errors = await response.json();
            message.textContent = Object.values(errors).join(", ");
        }
        else if(response.status === 401){
            message.textContent = "Wrong username or password.";
        }
        else{
            message.textContent = "Something went wrong.";
        }


    }
});