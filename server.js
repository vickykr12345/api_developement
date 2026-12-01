const express = require("express");

const app = express();

const PORT = process.env.PORT || 8000;

// midleware
app.use(express.json());

// temporary store data
const users = [];
const contacts = [];

// home api
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Home API is working",
  });
});

// post api for register a user
app.post("/users", (req, res) => {
  const { name, email, password } = req.body;

  //   basic valiadation
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "all filds are required!",
    });
  }

  //   check if user already exists
  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "user already exists!",
    });
  }

  // add new user to the array
  users.push(newUser);

  //   create a new user
  const newUser = {
    id: users.length + 1,
    name,
    email,
    password,
  };

  users.push({
    ...newUser,
    password: password,
  });

  //   send response
  res.status(201).json({
    success: true,
    message: "user registered successfully!",
    user: newUser,
  });
});

app.get("/users", (req, res) => {
  const safeUsers = users.map(({ password, ...user }) => user);
  res.json({
    status: true,
    users: safeUsers,
  });
});

// for contact page
app.post("/contacts", (req, res) => {
  const { name, email, subject, message } = req.body;

  // Validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      message: "All fields are required!",
    });
  }

  const newContact = {
    id: contacts.length + 1,
    name: name,
    email: email,
    subject: subject,
    message: message,
  };

  contacts.push(newContact);

  res.status(201).json({
    success: true,
    message: "contact form submitted successfully!",
    contact: newContact,
  });
});

app.get("/contacts", (req, res) => {
  const safeContacts = contacts.map(({ message, ...contact }) => contact);
  res.json({
    success: true,
    total: contacts.length,
    contacts: safeContacts,
    // contacts: safeContacts,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
