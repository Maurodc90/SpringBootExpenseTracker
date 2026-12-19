const signupButton = document.getElementById("signup-button");
signupButton.addEventListener("click", async function(){
    const fullName = document.getElementById("fullName").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const credentials = {fullName: fullName, username: username, password: password };
    const response = await fetch("/signup", {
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

        if(response.status === 409){
            message.textContent = "That username is already taken. Please choose another one.";
        }
        else if (response.status === 400) {
            const errors = await response.json();
            message.textContent = Object.values(errors).join(", ");
        }
        else{
            message.textContent = "Something went wrong.";
        }

    }
})