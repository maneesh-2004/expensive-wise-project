let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];
// Old transactions ko current month me include karna
transactions.forEach(function(item) {
    if (!item.month) {
        item.month = getCurrentMonth();
    }
});

localStorage.setItem(
    "transactions",
    JSON.stringify(transactions)
);

const form = document.getElementById("transactionForm");

// Monthly Report section automatically add hoga
form.insertAdjacentHTML("afterend", `
    <div class="report-box">
        <h2>Monthly Expense Report</h2>
        <h3 id="monthName"></h3>
        <p>Total Monthly Income: <span id="monthIncome">₹0.00</span></p>
        <p>Total Monthly Expense: <span id="monthExpense">₹0.00</span></p>
        <p>Monthly Balance: <span id="monthBalance">₹0.00</span></p>

        <h3>Income vs Expense Chart</h3>
        <canvas id="expenseChart" width="350" height="250"></canvas>
    </div>
`);

// Current month
function getCurrentMonth() {
    const now = new Date();
    return now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0");
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;

    if (title === "" || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid details");
        return;
    }

   const transaction = {
    id: Date.now(),
    title: title,
    amount: amount,
    type: type,
    category: category,
    month: getCurrentMonth()
};

    transactions.push(transaction);

    saveData();
    form.reset();
    updateDashboard();
});

function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

function updateDashboard() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(item) {
        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }
    });

    document.getElementById("income").textContent =
        "₹" + totalIncome.toFixed(2);

    document.getElementById("expense").textContent =
        "₹" + totalExpense.toFixed(2);

    document.getElementById("balance").textContent =
        "₹" + (totalIncome - totalExpense).toFixed(2);

    const list = document.getElementById("transactionList");
    list.innerHTML = "";

    transactions.forEach(function(item) {
        const li = document.createElement("li");
        const details = document.createElement("span");

        details.textContent =
           item.title + " - ₹" + item.amount.toFixed(2)
+ " (" + (item.category || "Other") + ")";

        details.className = item.type;

       const editButton = document.createElement("button");

editButton.textContent = "Edit";
editButton.className = "edit-btn";

editButton.addEventListener("click", function() {

    const newTitle = prompt("Enter new transaction name:", item.title);

    if (newTitle === null) return;

    const newAmount = prompt("Enter new amount:", item.amount);

    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (newTitle.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid details");
        return;
    }

    item.title = newTitle.trim();
    item.amount = amount;

    saveData();
    updateDashboard();
});

const deleteButton = document.createElement("button");

deleteButton.textContent = "Delete";
deleteButton.className = "delete-btn";

deleteButton.addEventListener("click", function() {

    transactions = transactions.filter(function(t) {
        return t.id !== item.id;
    });

    saveData();
    updateDashboard();

});

li.appendChild(details);
li.appendChild(editButton);
li.appendChild(deleteButton);

list.appendChild(li);
    });

    updateMonthlyReport();
}

function updateMonthlyReport() {
    const month = getCurrentMonth();

    const monthlyTransactions = transactions.filter(function(item) {
        return item.month === month;
    });

    let income = 0;
    let expense = 0;

    monthlyTransactions.forEach(function(item) {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    document.getElementById("monthName").textContent = month;
    document.getElementById("monthIncome").textContent =
        "₹" + income.toFixed(2);

    document.getElementById("monthExpense").textContent =
        "₹" + expense.toFixed(2);

    document.getElementById("monthBalance").textContent =
        "₹" + (income - expense).toFixed(2);

    drawChart(income, expense);
}

function drawChart(income, expense) {
    const canvas = document.getElementById("expenseChart");
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const total = income + expense;

    if (total === 0) {
        ctx.font = "16px Arial";
        ctx.fillText("No monthly data available", 65, 120);
        return;
    }

    const values = [
        { amount: income, color: "#2563eb", label: "Income" },
        { amount: expense, color: "#ef4444", label: "Expense" }
    ];

    let startAngle = -Math.PI / 2;

    values.forEach(function(item) {
        if (item.amount <= 0) return;

        const sliceAngle = (item.amount / total) * 2 * Math.PI;

        ctx.beginPath();
        ctx.moveTo(125, 115);
        ctx.arc(
            125, 115, 85,
            startAngle,
            startAngle + sliceAngle
        );
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();

        startAngle += sliceAngle;
    });

    ctx.font = "14px Arial";

    ctx.fillStyle = "#2563eb";
    ctx.fillText("Income", 235, 90);

    ctx.fillStyle = "#ef4444";
    ctx.fillText("Expense", 235, 120);
}

updateDashboard();