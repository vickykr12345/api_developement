const express = require("express");
const app = express();
const PORT = process.env.PORT || 8000;

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "this is my first api",
    developer: "vicky kr",
  });
});

app.get("/about", (req, res) => {
  res.json({
    success: true,
    message: "backend developer",
    developer: "api development",
  });
});

app.get("/products", (req, res) => {
  res.json({
    success: true,
    products: [
      {
        id: 1,
        name: "laptop",
        price: 89000,
      },
      {
        id: 2,
        name: "desktop",
        price: 120000,
      },
      {
        id: 3,
        name: "tablet",
        price: 45000,
      },
      {
        id: 4,
        name: "smartphone",
        price: 60000,
      },
      {
        id: 5,
        name: "keyboard",
        price: 2000,
      },
    ],
  });
});

// for debug
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "route not found",
    requestedUrl: req.originalUrl,
    method: req.method,
  });
});

// app.listen(PORT, () => {
//   console.log(`server is running on port ${PORT} `);
// });

// old code
// const express = require("express");
// const db = require("./db");

// const app = express();
// const PORT = process.env.PORT || 5000;

app.use(express.json());

// Temporary database
let users = [
  {
    id: 1,
    names: "Vicky",
    email: "vicky@gmail.com",
  },
  {
    id: 2,
    names: "Rahul",
    email: "rahul@gmail.com",
  },
  {
    id: 3,
    names: "Amit",
    email: "amit@gmail.com",
  },
];

// get all user
app.get("/users", (req, res) => {
  res.status(200).json({
    success: true,
    message: "All users fetched successfully",
    data: users,
  });
});

// get user by id
app.get("/users/:id", (req, res) => {
  const userId = Number(req.params.id);

  const user = users.find((user) => user.id === userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "user not found!",
    });
  }

  res.status(200).json({
    success: true,
    message: "User fetched successfully",
    data: user,
  });
});

// post api for an user
app.post("/users", (req, res) => {
  const { names, email } = req.body;
  if (
    typeof names !== "string" ||
    typeof email !== "string" ||
    !names.trim() ||
    !email.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid name and email are required!",
    });
  }

  const existingUser = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase(),
  );

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "email already exist",
    });
  }

  const newUser = {
    id: users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1,
    names,
    email,
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    message: "user created successfuly",
    user: newUser,
  });
});

// put repalce conplete user
app.put("/users/:id", (req, res) => {
  const userId = Number(req.params.id);
  const { names, email } = req.body;

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "user not found",
    });
  }

  if (
    typeof names !== "string" ||
    typeof email !== "string" ||
    !names.trim() ||
    !email.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid name and email are required",
    });
  }

  const duplicateEmailUser = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== userId,
  );

  if (duplicateEmailUser) {
    return res.status(409).json({
      success: false,
      message: "this email is already registered",
    });
  }

  Object.assign(user, {
    id: userId,
    names,
    email,
  });

  res.status(200).json({
    success: true,
    message: "user updated successfully",
    user,
  });
});

// patch update user
app.patch("/users/:id", (req, res) => {
  const userId = Number(req.params.id);
  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "user not found",
    });
  }

  const allowedField = ["names", "email"];
  const update = Object.keys(req.body);

  if (
    update.length === 0 ||
    update.some((field) => !allowedField.includes(field))
  ) {
    return res.status(400).json({
      success: false,
      message: "provide valid fields to update",
    });
  }

  for (const field of update) {
    if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
      return res.status(400).json({
        success: false,
        message: `${field} must be a non-empty string`,
      });
    }
  }

  if (req.body.email) {
    const duplicateEmail = users.find(
      (u) =>
        u.email.toLowerCase() === req.body.email.toLowerCase() &&
        u.id !== userId,
    );
    if (duplicateEmail) {
      return res.status(409).json({
        success: false,
        message: "this email is already registered",
      });
    }
  }

  Object.assign(user, req.body);

  res.status(200).json({
    success: true,
    message: "user update successfully",
    user,
  });
});

// delete user
app.delete("/users/:id", (req, res) => {
  const userId = Number(req.params.id);
  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "user not found",
    });
  }

  const deletedUser = users.splice(users.indexOf(user), 1)[0];
  res.status(200).json({
    success: true,
    message: "user deleted successfully",
    user: deletedUser,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
