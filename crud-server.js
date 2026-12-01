require("dotenv").config();

const express = require("express");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Helper: validate user input
function isValidUser(names, email) {
  return (
    typeof names === "string" &&
    typeof email === "string" &&
    names.trim().length > 0 &&
    email.trim().length > 0
  );
}

// GET: Fetch all users
app.get("/users", async (req, res) => {
  try {
    const [users] = await db.query("SELECT * FROM users");

    res.status(200).json({
      success: true,
      message: "All users fetched successfully",
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database error",
    });
  }
});

// GET: Fetch user by ID
app.get("/users/:id", async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const [users] = await db.query("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: users[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database error",
    });
  }
});

// POST: Create user
app.post("/users", async (req, res) => {
  try {
    const { names, email } = req.body;

    if (!isValidUser(names, email)) {
      return res.status(400).json({
        success: false,
        message: "Valid name and email are required!",
      });
    }

    const cleanName = names.trim();
    const cleanEmail = email.trim();

    const [result] = await db.query(
      "INSERT INTO users (names, email) VALUES (?, ?)",
      [cleanName, cleanEmail],
    );

    const [users] = await db.query("SELECT * FROM users WHERE id = ?", [
      result.insertId,
    ]);

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: users[0],
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Database error",
    });
  }
});

// PUT: Replace complete user
app.put("/users/:id", async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const { names, email } = req.body;

    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!isValidUser(names, email)) {
      return res.status(400).json({
        success: false,
        message: "Valid name and email are required",
      });
    }

    const cleanName = names.trim();
    const cleanEmail = email.trim();

    const [existing] = await db.query("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const [duplicate] = await db.query(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [cleanEmail, userId],
    );

    if (duplicate.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    await db.query("UPDATE users SET names = ?, email = ? WHERE id = ?", [
      cleanName,
      cleanEmail,
      userId,
    ]);

    const [updated] = await db.query("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: updated[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database error",
    });
  }
});

// PATCH: Update selected user fields
app.patch("/users/:id", async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const allowedFields = ["names", "email"];
    const updates = Object.keys(req.body);

    if (
      updates.length === 0 ||
      updates.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid fields to update",
      });
    }

    for (const field of updates) {
      if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a non-empty string`,
        });
      }
    }

    const [existing] = await db.query("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const values = updates.map((field) => req.body[field].trim());

    const setQuery = updates.map((field) => `${field} = ?`).join(", ");

    await db.query(`UPDATE users SET ${setQuery} WHERE id = ?`, [
      ...values,
      userId,
    ]);

    const [updated] = await db.query("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: updated[0],
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    res.status(500).json({
      success: false,
      message: "Database error",
    });
  }
});

// DELETE: Delete user
app.delete("/users/:id", async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const [existing] = await db.query("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await db.query("DELETE FROM users WHERE id = ?", [userId]);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      user: existing[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database error",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
