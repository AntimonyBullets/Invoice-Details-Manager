const express = require("express");
const router = express.Router();
const {
  getAllInvoices,
  getInvoiceById,
  addPayment,
  archiveInvoice,
  restoreInvoice,
} = require("../controllers/invoiceController");

router.get("/", getAllInvoices);
router.get("/:id", getInvoiceById);
router.post("/:id/payments", addPayment);
router.post("/archive", archiveInvoice);
router.post("/restore", restoreInvoice);

module.exports = router;
