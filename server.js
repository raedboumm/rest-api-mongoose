// server.js
// Starts the Express server, connects to MongoDB and defines the four user routes.

// 1. Load the environment variables from config/.env into process.env
require("dotenv").config({ path: "./config/.env", quiet: true });

const express = require("express");
const mongoose = require("mongoose");
const User = require("./models/User");

const app = express();

// Lets Express read JSON request bodies (req.body)
app.use(express.json());

// Only these fields can be set from a request body
const pickUserFields = ({ name, email, age }) => ({ name, email, age });

// Turns a Mongoose error into a clear response
function handleError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "This email is already used by another user" });
  }
  console.error(error);
  res.status(500).json({ message: "Something went wrong" });
}

// GET /users: return all users
app.get("/users", async (req, res) => {
  try {
    const users = await User.find(); // find() with no filter returns every user
    res.status(200).json(users);
  } catch (error) {
    handleError(res, error);
  }
});

// POST /users: add a new user to the database
app.post("/users", async (req, res) => {
  try {
    const newUser = await User.create(pickUserFields(req.body)); // validates, then saves
    res.status(201).json(newUser);
  } catch (error) {
    handleError(res, error);
  }
});

// PUT /users/:id: edit a user by id
app.put("/users/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id, // the id comes from the URL, e.g. /users/665f...
      pickUserFields(req.body),
      {
        returnDocument: "after", // send back the user after the change
        runValidators: true, // apply the schema rules to the new values too
      }
    );
    if (!updatedUser) return res.status(404).json({ message: "User not found" });
    res.status(200).json(updatedUser);
  } catch (error) {
    handleError(res, error);
  }
});

// DELETE /users/:id: remove a user by id
app.delete("/users/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted", user: deletedUser });
  } catch (error) {
    handleError(res, error);
  }
});

// Start only when run with "node server.js" (the test file imports app without starting it)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;

  // 2. Connect to MongoDB (local or Atlas), then 3. start listening for requests
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("Connected to MongoDB");
      app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
    })
    .catch((error) => {
      console.error("Could not connect to MongoDB:", error.message);
      process.exit(1);
    });
}

module.exports = app;
