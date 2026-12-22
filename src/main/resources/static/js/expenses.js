// ===== Page elements =====

const list = document.getElementById("expenses-list");
const logoutButton = document.getElementById("logout-button");

// add form
const addExpenseButton = document.getElementById("add-button");
const dateInput = document.getElementById("date");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const accountInput = document.getElementById("account");
const noteInput = document.getElementById("note");
const message = document.getElementById("message");

// edit dialog
const editDialog = document.getElementById("edit-dialog");
const editId = document.getElementById("edit-id");
const editDate = document.getElementById("edit-date");
const editAmount = document.getElementById("edit-amount");
const editCategory = document.getElementById("edit-category");
const editAccount = document.getElementById("edit-account");
const editNote = document.getElementById("edit-note");
const editMessage = document.getElementById("edit-message");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");


// ===== Functions =====

/**
 * Loads the logged-in user's expenses from the server and redraws the list.
 * Sends the user to the login page when the token is missing or rejected.
 */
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

    if (response.status === 401) {
        logout();
        return;
    }
    if (!response.ok) {
        message.textContent = "Could not load your expenses";
        return;
    }

    const expenses = await response.json();
    list.textContent = "";
    for (const expense of expenses) {
        list.appendChild(buildExpenseItem(expense));
    }
}

/**
 * Builds one list line for an expense, with its Edit and Delete buttons.
 *
 * @param expense the expense to show
 * @return the list item, ready to be added to the list
 */
function buildExpenseItem(expense) {
    const item = document.createElement("li");
    item.textContent = expense.category + " - " + expense.amount + " - " + expense.date;

    const editButton = document.createElement("button");
    editButton.textContent = "Edit expense";
    editButton.addEventListener("click", function () {
        editExpense(expense);
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
        const answer = confirm("Delete this expense?");
        if (answer === false) {
            return;
        }
        deleteExpense(expense.id);
    });

    item.appendChild(editButton);
    item.appendChild(deleteButton);
    return item;
}

/**
 * Fills the edit dialog with the values of an expense and opens it.
 *
 * @param expense the expense the user wants to change
 */
function editExpense(expense) {
    editId.value = expense.id;
    editDate.value = expense.date;
    editAmount.value = expense.amount;
    editCategory.value = expense.category;
    editAccount.value = expense.account;
    editNote.value = expense.note;
    editMessage.textContent = "";
    editDialog.showModal();

}

async function saveEdit(){

    const date = editDate.value;
    const amount = Number(editAmount.value);
    const category = editCategory.value;
    const account = editAccount.value;
    const note = editNote.value;

    const expense = {date: date, amount: amount, category: category, account: account, note: note};
    const token = sessionStorage.getItem("token");

    const edited = await fetch("/expenses/" + editId.value, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify(expense)
    });

    if (edited.ok) {
        loadExpenses();
        editDialog.close();
        return;
    }
    if (edited.status === 400) {
        const errors = await edited.json();
        editMessage.textContent = Object.values(errors).join(", ");
        return;
    }
    if (edited.status === 401) {
        logout();
        return;
    }
    if (edited.status === 404) {
        editMessage.textContent = "This expense no longer exists";
        loadExpenses();
        return;
    }
    editMessage.textContent = "Something went wrong";

}

/**
 * Deletes one expense on the server, then reloads the list.
 *
 * @param expenseId the id of the expense to delete
 */
async function deleteExpense(expenseId) {
    const token = sessionStorage.getItem("token");
    const deleted = await fetch("/expenses/" + expenseId, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token }

    });


    if (deleted.ok) {
        loadExpenses();
        return;
    }
    if (deleted.status === 401) {
        logout();
        return;
    }
    if (deleted.status === 404) {
        message.textContent = "The expense was already deleted";
        loadExpenses();
        return;
    }
    message.textContent = "Something went wrong";
}

/**
 * Forgets the token and sends the user to the login page.
 */
function logout() {
    sessionStorage.removeItem("token");
    window.location.href = "login.html";
}


// ===== Button listeners =====

addExpenseButton.addEventListener("click", async function () {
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
});

saveButton.addEventListener("click", function (){
    saveEdit();
})

cancelButton.addEventListener("click", function () {
    editDialog.close();
});

logoutButton.addEventListener("click", function () {
    logout();
});


// ===== Start =====
loadExpenses();