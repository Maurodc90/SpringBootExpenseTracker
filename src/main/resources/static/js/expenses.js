// Start the function of loading the expense when opening the file
async function loadExpenses() {

    // get the token if null redirect to login
    const token = sessionStorage.getItem("token");
    if (token === null) {
        window.location.href = "login.html";
        return;
    }

    // it authenticate with the token
    const response = await fetch("/expenses", {
        method: "GET",
        headers: { "Authorization": "Bearer " + token }
    });

    // if authenticated
    if (response.ok) {
        // await the json file from the server use the expense list in html to populate but before it empty the list in html
        const expenses = await response.json();
        const list = document.getElementById("expenses-list");
        list.textContent = "";
        for (const expense of expenses) {
            const item = document.createElement("li");
            const editButton = document.createElement("button");
            const deleteButton = document.createElement("button");

            editButton.textContent = "Edit expense";
            deleteButton.textContent = "Delete";

            editButton.addEventListener("click", function (){
                console.log(expense);
            })

            deleteButton.addEventListener("click", function (){
                console.log(expense);
            });
            item.textContent = expense.category + " - " + expense.amount + " - " + expense.date;
            list.appendChild(item);
            item.appendChild(editButton);
            item.appendChild(deleteButton);


        }
    }
    else {
        // it case it fails with status code
        console.log("Failed with status " + response.status);
        if(response.status === 401){
            sessionStorage.removeItem("token");
            window.location.href = "login.html";
        }


    }
    }
    loadExpenses();


// add expense functionality
const addExpenseButton = document.getElementById("add-button");

// importing the element of the page
const dateInput = document.getElementById("date");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const accountInput = document.getElementById("account");
const noteInput = document.getElementById("note");
const message = document.getElementById("message");

addExpenseButton.addEventListener("click", async function(){
    const date = dateInput.value;
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const account = accountInput.value;
    const note = noteInput.value;

    const expense = {date: date, amount: amount, category: category, account: account, note: note};

    const token = sessionStorage.getItem("token");
    const addExpense = await fetch("/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify(expense)
    });
    if (addExpense.ok) {
        dateInput.value = "";
        amountInput.value = "";
        noteInput.value = "";
        categoryInput.value = "";
        accountInput.value = "";
        message.textContent = "";

        loadExpenses();
    } else {
        if (addExpense.status === 400) {
            const errors = await addExpense.json();
            message.textContent = Object.values(errors).join(", ");
        }
    }
})


// Delete Expense


// log out button functionality
const logoutButton = document.getElementById("logout-button");
logoutButton.addEventListener("click",  function (){
    sessionStorage.removeItem("token");
    window.location.href = "login.html";
})
