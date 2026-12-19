async function loadExpenses() {
    const token = sessionStorage.getItem("token");
    if (token === null) {
        window.location.href = "login.html";
        return;
    }
    const response = await fetch("/expenses", {
        method: "GET",
        headers: { "Authorization": "Bearer " + token }
    });
    if (response.ok) {
        const expenses = await response.json();
        for (const expense of expenses) {
            const list = document.getElementById("expenses-list");
            const item = document.createElement("li");
            item.textContent = expense.category + " - " + expense.amount + " - " + expense.date;
            list.appendChild(item);
        }
    }
    else {
        console.log("Failed with status " + response.status);
        if(response.status === 401){
            sessionStorage.removeItem("token");
            window.location.href = "login.html";
        }


    }
    }
    loadExpenses();

const logoutButton = document.getElementById("logout-button");
logoutButton.addEventListener("click",  function (){
    sessionStorage.removeItem("token");
    window.location.href = "login.html";
})
