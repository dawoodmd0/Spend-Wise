const request = require('supertest');
const app = require('../server');
const mysql = require('mysql2');

describe('SpendWise API Endpoints', () => {
    let testExpenseId;

    // Test GET /api/expenses
    it('should fetch all expenses', async () => {
        const res = await request(app).get('/api/expenses');
        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBeTruthy();
    });

    // Test POST /api/expenses
    it('should create a new expense', async () => {
        const newExpense = {
            title: 'Test Expense',
            amount: 50.00,
            category: 'Testing'
        };

        const res = await request(app)
            .post('/api/expenses')
            .send(newExpense);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toEqual(newExpense.title);

        testExpenseId = res.body.id; // Save ID for deletion test
    });

    // Test DELETE /api/expenses/:id
    it('should delete the created expense', async () => {
        const res = await request(app).delete(`/api/expenses/${testExpenseId}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toEqual('Expense deleted successfully');
    });
});

// Close database connection after tests (optional, depending on how mysql2 pool handles it, 
// but single connection might hang. In real world we mock DB or use pool end)
afterAll(async () => {
    // For this simple app, we just let Jest force exit or we could export db to close it.
    // Jest will warn about open handle, but using --forceExit is common for simple express tests
});
