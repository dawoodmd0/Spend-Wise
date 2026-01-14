const form = document.getElementById('expense-form');
const list = document.getElementById('transaction-list');
const balanceEl = document.getElementById('total-balance');

// Fetch logic
const API_URL = '/api/expenses';

// Format currency
function formatMoney(amount) {
    return '$' + Number(amount).toFixed(2);
}

// Update DOM
function addTransactionDOM(transaction) {
    const item = document.createElement('li');
    item.classList.add('transaction-item');

    item.innerHTML = `
        <div class="t-info">
            <h4>${transaction.title}</h4>
            <span>${transaction.category}</span>
        </div>
        <div class="right-side" style="display:flex; align-items:center;">
            <span class="t-amount">-${formatMoney(transaction.amount)}</span>
            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    list.prepend(item);
}


function updateBalance(transactions) {
    const total = transactions.reduce((acc, item) => acc + Number(item.amount), 0);
    balanceEl.innerText = formatMoney(total);
}

// Get Expenses
async function getExpenses() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();

        list.innerHTML = '';
        data.forEach(addTransactionDOM);
        updateBalance(data);
    } catch (err) {
        console.error('Error fetching expenses:', err);
    }
}

// Add Expense
async function addExpense(e) {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;

    if (title.trim() === '' || amount.trim() === '') {
        alert('Please add a text and amount');
        return;
    }

    const transaction = {
        title,
        amount: +amount,
        category
    };

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(transaction)
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Failed to add expense');
        }

        addTransactionDOM(data);

        // Refresh to update balance properly
        getExpenses();

        // Clear inputs
        document.getElementById('title').value = '';
        document.getElementById('amount').value = '';
    } catch (err) {
        console.error('Error adding expense:', err);
        alert('Error adding expense: ' + err.message);
    }
}

// Remove Expense
async function removeTransaction(id) {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        // Remove from DOM just by refreshing logic
        getExpenses();
    } catch (err) {
        console.error('Error deleting expense:', err);
    }
}

// Init
form.addEventListener('submit', addExpense);
getExpenses();
