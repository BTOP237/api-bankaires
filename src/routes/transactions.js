const express = require("express");
const router = express.Router();
const { pool } = require("../db");

function isValidAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0;
}

router.post("/:id/deposit", async (req, res) => {
  const client = await pool.connect();

  try {
    const id = Number(req.params.id);
    const { amount } = req.body;

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "ID invalide" });
    }

    if (!isValidAmount(amount)) {
      return res.status(400).json({ message: "Montant invalide" });
    }

    await client.query("BEGIN");

    const userResult = await client.query(
      "SELECT * FROM users WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    const updatedUser = await client.query(
      "UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING *",
      [amount, id]
    );

    await client.query(
      "INSERT INTO transactions (user_id, type, amount) VALUES ($1, $2, $3)",
      [id, "deposit", amount]
    );

    await client.query("COMMIT");
    return res.json({
      message: "Dépôt effectué",
      user: updatedUser.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur" });
  } finally {
    client.release();
  }
});

router.post("/:id/withdraw", async (req, res) => {
  const client = await pool.connect();

  try {
    const id = Number(req.params.id);
    const { amount } = req.body;

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "ID invalide" });
    }

    if (!isValidAmount(amount)) {
      return res.status(400).json({ message: "Montant invalide" });
    }

    await client.query("BEGIN");

    const userResult = await client.query(
      "SELECT * FROM users WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    const currentBalance = Number(userResult.rows[0].balance);
    if (currentBalance < Number(amount)) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "Solde insuffisant" });
    }

    const updatedUser = await client.query(
      "UPDATE users SET balance = balance - $1 WHERE id = $2 RETURNING *",
      [amount, id]
    );

    await client.query(
      "INSERT INTO transactions (user_id, type, amount) VALUES ($1, $2, $3)",
      [id, "withdraw", amount]
    );

    await client.query("COMMIT");
    return res.json({
      message: "Retrait effectué",
      user: updatedUser.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur" });
  } finally {
    client.release();
  }
});

module.exports = router;