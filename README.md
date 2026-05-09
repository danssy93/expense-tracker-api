# Expense Tracker API

A backend RESTful API for managing personal finances, built with NestJS, TypeORM, and MySQL.

This API allows users to:

- Register and authenticate securely
- Create income and expense categories
- Record transactions
- Filter and paginate transactions
- Track dashboard summaries
- Generate monthly financial reports
- Run application with Docker

---

## Tech Stack

- NestJS
- TypeScript
- TypeORM
- MySQL
- JWT Authentication
- Bcrypt
- Jest
- Swagger
- Docker
- Docker Compose

---

## Features

### Authentication

- Register user
- Login user
- JWT route protection

Endpoints:

```bash
POST /auth/register
POST /auth/login
POST /auth/refreshToken
```

---

### Categories

Users can create and manage categories.

Examples:

- Food
- Transport
- Rent
- Salary
- Bills

Endpoints:

```bash
POST /categories
GET /categories
PATCH /categories/:id
DELETE /categories/:id
```

---

### Transactions

Users can:

- Create transaction
- View transactions
- Update transaction
- Delete transaction

Endpoints:

```bash
POST /transactions
GET /transactions
GET /transactions/:id
PATCH /transactions/:id
DELETE /transactions/:id
```

---

### Transaction Filtering

Transactions can be filtered by:

- type
- category
- date range

Examples:

```bash
GET /transactions?type=expense
GET /transactions?category=Food
GET /transactions?startDate=2026-05-01&endDate=2026-05-31
```

---

### Pagination

Paginate transactions:

```bash
GET /transactions?page=1&limit=10
```

Example response:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

---

### Dashboard Summary

Endpoint:

```bash
GET /dashboard/summary
```

Example response:

```json
{
  "totalIncome": 100000,
  "totalExpense": 45000,
  "balance": 55000
}
```

---

### Monthly Reports

Endpoint:

```bash
GET /reports/monthly?month=5&year=2026
```

Example response:

```json
{
  "income": 100000,
  "expense": 70000,
  "balance": 30000
}
```

---

## Project Structure

```bash
src
├── users
├── auth
├── categories
├── transactions
├── dashboard
├── reports
├── common
├── database
├── app.module.ts
└── main.ts
```

---

## Installation

Clone project:

```bash
git clone https://github.com/yourusername/expense-tracker-api.git
cd expense-tracker-api
```

Install dependencies:

```bash
npm install
```

---

## Environment Variables

Create `.env`

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_NAME=expense_tracker

JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=1d
```

---

## Run Application

Development:

```bash
npm run start:dev
```

Production:

```bash
npm run build
npm run start:prod
```

---

## Run with Docker

Build and start containers:

```bash
docker compose up --build
```

Stop containers:

```bash
docker compose down
```

---

## Testing

```bash
npm run test
npm run test:watch
npm run test:cov
```

---

## API Documentation

Swagger:

```bash
http://localhost:3000/api
```

---

## Future Improvements

- CSV export
- Budget tracking
- Notifications
- Email verification
- Refresh token support

---

## Author

**Daudu Tobi Emmanuel**

- Email: danssy1@gmail.com
- GitHub: add-your-github-link
- LinkedIn: add-your-link

---

## License

MIT
