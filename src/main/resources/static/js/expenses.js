// ===== Page elements =====
const tableBody = document.getElementById("expenses-list");
const logoutButton = document.getElementById("logout-button");
const addOpenButton = document.getElementById("add-open-button");
const message = document.getElementById("message");

// Dialog (used for both adding and editing)
const expenseDialog = document.getElementById("expense-dialog");
const dialogTitle = document.getElementById("dialog-title");
const expenseId = document.getElementById("expense-id");
const dateInput = document.getElementById("date");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const accountInput = document.getElementById("account");
const noteInput = document.getElementById("note");
const dialogMessage = document.getElementById("dialog-message");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");

// ===== Functions =====

/**
 * Loads the logged-in user's expenses and redraws the table.
 * Sends the user to the login page if there is no token.
 */
async function loadExpenses() {
    if (sessionStorage.getItem("token") === null) {
        window.location.href = "login.html";
        return;
    }

    const response = await sendRequest("/expenses", "GET");
    if (!response.ok) {
        message.textContent = "Could not load your expenses";
        return;
    }

    const expenses = await response.json();
    tableBody.textContent = "";
    for (const expense of expenses) {
        tableBody.appendChild(buildExpenseRow(expense));
    }
}

/**
 * Turns a date like 2026-12-23 into a friendlier one like 23 Dec 2026.
 *
 * @param {string} isoDate the date as year-month-day
 * @returns {string} the friendly date, or the original text if it is not a valid date
 */
function formatDate(isoDate) {
    const date = new Date(isoDate + "T00:00:00");
    if (Number.isNaN(date.getTime())) {
        return isoDate;
    }
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Builds one table cell holding plain text.
 *
 * @param {string} text      the text to show; null or undefined shows an empty cell
 * @param {string} className the CSS class that says which column this cell belongs to
 * @returns {HTMLTableCellElement} the finished cell
 */
function buildCell(text, className) {
    const cell = document.createElement("td");
    cell.textContent = text ?? "";
    cell.classList.add(className);
    return cell;
}

/**
 * Builds one table row for an expense, with Edit and Delete buttons.
 *
 * @param {Object} expense the expense returned by the server
 * @returns {HTMLTableRowElement} the finished row
 */
function buildExpenseRow(expense) {
    const row = document.createElement("tr");

    row.appendChild(buildCell(formatDate(expense.date), "cell-date"));
    row.appendChild(buildCell(expense.amount.toFixed(2), "cell-amount"));
    row.appendChild(buildCell(expense.category, "cell-category"));
    row.appendChild(buildCell(expense.account, "cell-account"));
    row.appendChild(buildCell(expense.note, "cell-note"));

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.classList.add("transparent", "small", "row-button");
    editButton.addEventListener("click", () => openEditDialog(expense));

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("transparent", "small", "row-button", "danger");
    deleteButton.addEventListener("click", () => {
        if (confirm("Delete this expense?")) {
            deleteExpense(expense.id);
        }
    });

    const actionsCell = document.createElement("td");
    actionsCell.classList.add("cell-actions");
    actionsCell.appendChild(editButton);
    actionsCell.appendChild(deleteButton);
    row.appendChild(actionsCell);

    return row;
}

/**
 * Opens the dialog with empty boxes, ready to add a new expense.
 */
function openAddDialog() {
    dialogTitle.textContent = "Add expense";
    expenseId.value = "";
    dateInput.value = "";
    amountInput.value = "";
    categoryInput.value = "";
    accountInput.value = "";
    noteInput.value = "";
    dialogMessage.textContent = "";
    expenseDialog.showModal();
}

/**
 * Opens the dialog filled with an existing expense, ready to edit it.
 *
 * @param {Object} expense the expense to edit
 */
function openEditDialog(expense) {
    dialogTitle.textContent = "Edit expense";
    expenseId.value = expense.id;
    dateInput.value = expense.date;
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    accountInput.value = expense.account;
    noteInput.value = expense.note ?? "";
    dialogMessage.textContent = "";
    expenseDialog.showModal();
}

/**
 * Saves the dialog: creates a new expense when the hidden id is empty,
 * updates the existing one when it holds an id.
 */
async function saveExpense() {
    const isEditing = expenseId.value !== "";

    const expense = {
        date: dateInput.value,
        amount: Number(amountInput.value),
        category: categoryInput.value,
        account: accountInput.value,
        note: noteInput.value
    };

    const response = isEditing
        ? await sendRequest("/expenses/" + expenseId.value, "PUT", expense)
        : await sendRequest("/expenses", "POST", expense);

    if (response.ok) {
        message.textContent = "";
        loadExpenses();
        expenseDialog.close();
        return;
    }
    if (response.status === 400) {
        const errors = await response.json();
        dialogMessage.textContent = Object.values(errors).join(", ");
        return;
    }
    if (response.status === 404) {
        dialogMessage.textContent = "This expense no longer exists";
        loadExpenses();
        return;
    }
    dialogMessage.textContent = "Something went wrong";
}

/**
 * Deletes an expense and refreshes the table.
 *
 * @param {number} id the id of the expense to delete
 */
async function deleteExpense(id) {
    const response = await sendRequest("/expenses/" + id, "DELETE");

    if (response.ok) {
        message.textContent = "";
        loadExpenses();
        return;
    }
    if (response.status === 404) {
        message.textContent = "The expense was already deleted";
        loadExpenses();
        return;
    }
    message.textContent = "Something went wrong";
}

// ===== Button listeners =====

addOpenButton.addEventListener("click", openAddDialog);
saveButton.addEventListener("click", saveExpense);
cancelButton.addEventListener("click", () => expenseDialog.close());
logoutButton.addEventListener("click", logout);

loadExpenses();
