// models/User.js
// Defines what a user looks like in the database and exports the model
// that server.js uses to read and change users.

const mongoose = require("mongoose");

// The schema lists each field, its type and its rules
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true, // remove spaces at the start and end
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // no two users can share an email
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    age: {
      type: Number,
      min: [0, "Age cannot be negative"],
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// The model is the object we call methods on: find, create, findByIdAndUpdate…
// Mongoose stores "User" documents in the "users" collection.
module.exports = mongoose.model("User", userSchema);
