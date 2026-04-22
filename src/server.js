require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { initDb } = require("./db");
const usersRouter = require("./routes/users");
const transactionsRouter = require("./routes/transactions");
const { swaggerUi, swaggerDocument } = require("./swagger");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Bank API is running" });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/users", usersRouter);
app.use("/users", transactionsRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route introuvable" });
});

(async () => {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  } catch (error) {
    console.error("Erreur au démarrage:", error);
    process.exit(1);
  }
})();