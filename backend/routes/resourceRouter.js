const express = require("express");
const protect = require("../middleware/authMiddleware");

module.exports = function resourceRouter(controller) {
  const router = express.Router();

  router.get("/admin", protect, controller.listAdmin);
  router.get("/", controller.listPublic);
  router.get("/:id", controller.getById);
  router.post("/", protect, controller.create);
  router.put("/:id", protect, controller.update);
  router.delete("/:id", protect, controller.remove);

  return router;
};
