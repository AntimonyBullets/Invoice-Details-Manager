const mongoose = require("mongoose");

const invoiceLineSchema = new mongoose.Schema({
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Invoice",
    required: true,
  },
  description: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  lineTotal: { type: Number, default: 0 },
});

invoiceLineSchema.pre("save", function (next) {
  this.lineTotal = this.quantity * this.unitPrice;
  next();
});

invoiceLineSchema.post("save", async function () {
  const Invoice = mongoose.model("Invoice");
  const invoice = await Invoice.findById(this.invoiceId);
  if (invoice) {
    await invoice.recalculate();
  }
});

invoiceLineSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    const Invoice = mongoose.model("Invoice");
    const invoice = await Invoice.findById(doc.invoiceId);
    if (invoice) {
      await invoice.recalculate();
    }
  }
});

module.exports = mongoose.model("InvoiceLine", invoiceLineSchema);
