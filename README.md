# API Learning Project

A small Express.js project with two user API examples:

- `server.js` is an in-memory example with user registration and contact form routes. Data is cleared whenever the server restarts.
- `crud-server.js` is a MySQL-backed user CRUD API.

## Requirements

- Node.js and npm
- MySQL, for the CRUD API

## Install

```bash
npm install
```

## Run the in-memory API

```bash
npm start
```

The server listens on port `8000` by default. Set `PORT` to use a different port.

Routes:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Check that the API is running |
| POST | `/users` | Register a user (`name`, `email`, `password`) |
| GET | `/users` | List users without their passwords |
| POST | `/contacts` | Submit a contact (`name`, `email`, `subject`, `message`) |
| GET | `/contacts` | List contact details without messages |

## Run the MySQL CRUD API

Create a MySQL database and a `users` table before starting the server. For example:

```sql
CREATE DATABASE api_learning;
USE api_learning;

CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  names VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE
);
```

Create a `.env` file in the project root with your database connection settings:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=api_learning
DB_PORT=3306
```

Start the CRUD API with:

```bash
npm run dev
```

It listens on port `5000` by default. `npm run dev` uses nodemon and runs `crud-server.js`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/users` | List users |
| GET | `/users/:id` | Get one user |
| POST | `/users` | Create a user (`names`, `email`) |
| PUT | `/users/:id` | Replace a user's name and email |
| PATCH | `/users/:id` | Update `names` and/or `email` |
| DELETE | `/users/:id` | Delete a user |

All request bodies should be JSON. The CRUD API returns JSON responses and uses HTTP status codes to report validation, missing records, duplicate emails, and database errors.

## Database connection check

With `.env` configured and the `users` table available, run:

```bash
node test-db.js
```

## Notes

- `.env` and `node_modules/` are excluded from Git. Keep real credentials in `.env` and do not commit them.
- The in-memory API and MySQL CRUD API are separate examples; run one server at a time if they would otherwise use the same port.
