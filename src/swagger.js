const swaggerUi = require("swagger-ui-express");

const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "api-bankaaires",
    version: "1.0.0",
    description: "API bancaire complète : users, dépôts, retraits et transactions"
  },
  servers: [
    { url: "https://api-bankaires.onrender.com" }
  ],

  tags: [
    { name: "Users", description: "Gestion des utilisateurs" },
    { name: "Transactions", description: "Dépôts et retraits" }
  ],

  components: {
    schemas: {
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Jean" },
          balance: { type: "number", example: 1500.5 }
        }
      },

      CreateUser: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", example: "Jean" }
        }
      },

      AmountRequest: {
        type: "object",
        required: ["amount"],
        properties: {
          amount: { type: "number", example: 500 }
        }
      },

      TransactionResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Dépôt effectué" },
          user: { $ref: "#/components/schemas/User" }
        }
      }
    }
  },

  paths: {

    // ================= USERS =================
    "/users": {
      get: {
        tags: ["Users"],
        summary: "Lister tous les utilisateurs",
        responses: {
          200: {
            description: "Liste des utilisateurs",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/User" }
                }
              }
            }
          }
        }
      },

      post: {
        tags: ["Users"],
        summary: "Créer un utilisateur",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateUser" }
            }
          }
        },
        responses: {
          201: {
            description: "Utilisateur créé",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" }
              }
            }
          }
        }
      }
    },

    "/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Obtenir un utilisateur",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" }
          }
        ],
        responses: {
          200: {
            description: "Utilisateur trouvé",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" }
              }
            }
          },
          404: { description: "Utilisateur introuvable" }
        }
      },

      delete: {
        tags: ["Users"],
        summary: "Supprimer un utilisateur",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" }
          }
        ],
        responses: {
          200: { description: "Utilisateur supprimé" },
          404: { description: "Utilisateur introuvable" }
        }
      }
    },

    // ================= DEPOSIT =================
    "/users/{id}/deposit": {
      post: {
        tags: ["Transactions"],
        summary: "Faire un dépôt",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AmountRequest" }
            }
          }
        },
        responses: {
          200: {
            description: "Dépôt effectué",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TransactionResponse" }
              }
            }
          },
          400: { description: "Montant invalide" },
          404: { description: "Utilisateur introuvable" }
        }
      }
    },

    // ================= WITHDRAW =================
    "/users/{id}/withdraw": {
      post: {
        tags: ["Transactions"],
        summary: "Faire un retrait",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AmountRequest" }
            }
          }
        },
        responses: {
          200: {
            description: "Retrait effectué",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TransactionResponse" }
              }
            }
          },
          400: { description: "Solde insuffisant ou montant invalide" },
          404: { description: "Utilisateur introuvable" }
        }
      }
    }
  }
};

module.exports = {
  swaggerUi,
  swaggerDocument
};