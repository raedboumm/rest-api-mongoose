# REST API with Express and Mongoose

A small REST API that manages users in MongoDB.

## Folder structure

```
config/.env          your settings (not committed, copy it from config/.env.example)
models/User.js       the Mongoose schema and User model
server.js            the Express server, database connection and the four routes
```

## Run it

```bash
npm install
cp config/.env.example config/.env   # then set MONGO_URI (local MongoDB or Atlas)
npm start
```

## Routes

| Method | URL | What it does | Mongoose method |
|---|---|---|---|
| GET | `/users` | return all users | `User.find()` |
| POST | `/users` | add a new user, body `{ "name", "email", "age" }` | `User.create()` |
| PUT | `/users/:id` | edit a user by id, send only the fields to change | `User.findByIdAndUpdate()` |
| DELETE | `/users/:id` | remove a user by id | `User.findByIdAndDelete()` |

Errors: invalid data or id → 400, email already used → 409, user not found → 404.

## Test it

- **Postman**: import [postman_collection.json](postman_collection.json) and run the four requests in order. "Add a new user" saves the new user's id for the edit and delete requests.
- **Automated**: `npm test` runs every route against a temporary in-memory MongoDB, no setup needed.
