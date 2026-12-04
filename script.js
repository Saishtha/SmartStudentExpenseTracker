let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let budget = Number(localStorage.getItem("budget")) || 0;

const form = document.getElementById("expenseForm");

let chart;

function saveData() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
    localStorage.setItem("budget", budget);
}

function formatMoney(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

// ADD EXPENSE

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("expenseName").value.trim();
    const amount = Number(document.getElementById("expenseAmount").value);
    const category = document.getElementById("expenseCategory").value;
    const date = document.getElementById("expenseDate").value;

    if (!name || !category || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid expense details!");
        return;
    }

    const expense = {
        id: Date.now(),
        name: name,
        amount: amount,
        category: category,
        date: date
    };

    expenses.push(expense);

    saveData();
    form.reset();
    updateDashboard();

    alert("Expense added successfully!");
});

// DISPLAY EXPENSES

function displayExpenses() {

    const table = document.getElementById("expenseTable");
    const search = document.getElementById("searchInput").value.toLowerCase();

    table.innerHTML = "";

    const filtered = expenses.filter(expense =>
        expense.name.toLowerCase().includes(search) ||
        expense.category.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;color:#999">
                    No expenses found
                </td>
            </tr>
        `;
        return;
    }

    filtered.slice().reverse().forEach(expense => {

        const row = document.createElement("tr");

        const values = [
            expense.id.toString().slice(-6),
            expense.name,
            expense.category,
            expense.date,
            formatMoney(expense.amount)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.onclick = function() {
            deleteExpense(expense.id);
        };

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// DELETE EXPENSE

function deleteExpense(id) {

    if (confirm("Are you sure you want to delete this expense?")) {
        expenses = expenses.filter(expense => expense.id !== id);

        saveData();
        updateDashboard();
    }
}

// SET BUDGET

function setBudget() {

    const input = document.getElementById("budgetInput");
    const value = Number(input.value);

    if (input.value.trim() === "" || !Number.isFinite(value) || value <= 0) {
        alert("Please enter a valid budget!");
        return;
    }

    budget = value;

    saveData();
    input.value = "";

    updateDashboard();

    alert("Monthly budget updated!");
}

// UPDATE DASHBOARD

function updateDashboard() {

    const total = expenses.reduce((sum, expense) =>
        sum + expense.amount, 0);

    const remaining = budget - total;

    document.getElementById("totalExpenses").textContent =
        formatMoney(total);

    document.getElementById("monthlyBudget").textContent =
        formatMoney(budget);

    document.getElementById("remainingBalance").textContent =
        formatMoney(remaining);

    document.getElementById("transactionCount").textContent =
        expenses.length;

    const percentage = budget > 0
        ? Math.min((total / budget) * 100, 100)
        : 0;

    document.getElementById("budgetPercentage").textContent =
        percentage.toFixed(1) + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";

    displayExpenses();
    updateChart();
}

// EXPENSE CHART

function updateChart() {

    const categories = {};

    expenses.forEach(expense => {
        categories[expense.category] =
            (categories[expense.category] || 0) + expense.amount;
    });

    const labels = Object.keys(categories);
    const values = Object.values(categories);

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(document.getElementById("expenseChart"), {
        type: "doughnut",

        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#9b75ff",
                    "#5f9cff",
                    "#ffb86b",
                    "#ff79a8",
                    "#63d6bd",
                    "#c4a7ff"
                ],
                borderWidth: 2,
                borderColor: "#191d32"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#ffffff",
                        padding: 18
                    }
                }
            }
        }
    });
}

// INITIAL LOAD

function openForm() {
    document.getElementById("expenseName").focus();
    document.getElementById("expenseForm").scrollIntoView({
        behavior: "smooth"
    });
}

updateDashboard();