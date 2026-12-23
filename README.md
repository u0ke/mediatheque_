# 📚 Médiathèque API

A RESTful API for managing a media library (Médiathèque), developed as a group backend project using **Node.js, Express.js, Prisma ORM, and PostgreSQL**.

The API allows the management of members, media works, physical copies, loans, reservations, and categories.

## Admin dashboard

Start the API with `npm run dev`, then open `http://localhost:3000` (or the port configured in `PORT`). The Tailwind dashboard lets you browse, create, update, and delete records, and includes a request console for testing GET, POST, PUT, PATCH, and DELETE. Set the API base URL in the console if the API is hosted elsewhere.

## 🚀 Technologies

- **Node.js** – JavaScript runtime.
- **Express.js** – Backend framework for building REST APIs.
- **PostgreSQL** – Relational database.
- **Prisma ORM** – Database modeling, migrations, and queries.
- **Zod** – Request data validation.
- **Git & GitHub** – Version control and collaboration.

## 📁 Project Resources

The API contains six main resources:

| Resource | Description |
|---|---|
| Adherent | Manages library members. |
| Oeuvre | Manages media works (books, DVDs, CDs, etc.). |
| Exemplaire | Manages physical copies of media works. |
| Emprunt | Manages borrowing transactions. |
| Reservation | Manages reservations made by members. |
| Categorie | Organizes works into categories. |

## 🔗 API Endpoints

Each resource must provide a complete CRUD:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/adherents` | Get all members |
| POST | `/api/adherents` | Create a member |
| GET | `/api/adherents/:id` | Get a member by ID |
| PATCH | `/api/adherents/:id` | Update a member |
| DELETE | `/api/adherents/:id` | Delete a member |
| GET | `/api/oeuvres` | Get all works |
| POST | `/api/oeuvres` | Create a work |
| GET | `/api/oeuvres/:id` | Get a work by ID |
| PATCH | `/api/oeuvres/:id` | Update a work |
| DELETE | `/api/oeuvres/:id` | Delete a work |

The same CRUD structure applies to:

- `/api/exemplaires`
- `/api/emprunts`
- `/api/reservations`
- `/api/categories`

*These are the planned endpoint names; adjust them if your Express routers use different paths.*

## 🗄️ Database Relationships

The database is designed around the following relationships:

- An **Adherent** can have multiple Emprunts.
- An **Emprunt** belongs to one Adherent and one Exemplaire.
- An **Oeuvre** can have multiple Exemplaires.
- An **Adherent** can make multiple Reservations.
- A **Reservation** belongs to one Adherent and one Oeuvre.
- A **Categorie** can contain multiple Oeuvres.

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/u0ke/mediatheque_.git
cd mediatheque_
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/mediatheque?schema=public"
PORT=3000
```

Replace `USER` and `PASSWORD` with your PostgreSQL credentials.

### 4. Run Prisma migrations

```bash
npx prisma migrate dev
```

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Start the server

```bash
node server.js
```

If you have configured a development script, you can also use:

```bash
npm run dev
```

## ✅ HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | OK – Request successful |
| 201 | Created – Resource successfully created |
| 400 | Bad Request – Invalid input data |
| 404 | Not Found – Resource does not exist |
| 500 | Internal Server Error |

## 🧪 Testing

The API can be tested using:

- Postman
- Thunder Client
- cURL
- `.http` request files

Tests should cover:
- Successful resource creation (201).
- Invalid input data (400).
- Requesting a resource with an unknown ID (404).

## 👥 Team Members

| Member | Responsibilities |
|---|---|
| HAMZA | CRUD: Adherent, Oeuvre, Exemplaire |
| HASSAN | CRUD: Emprunt, Reservation, Categorie |

Each member is responsible for at least three resources, including their Prisma models, CRUD routes, validation, error handling, and tests.

## 🎯 Project Objective

This project was developed as part of a Backend Development module to practice REST API architecture, relational database modeling, CRUD operations, input validation, error handling, and database integration using modern JavaScript technologies.