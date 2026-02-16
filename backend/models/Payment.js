const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Invoice",
    required: true,
  },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
});

paymentSchema.post("save", async function () {
  const Invoice = mongoose.model("Invoice");
  const Payment = mongoose.model("Payment");
  const payments = await Payment.find({ invoiceId: this.invoiceId });
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const invoice = await Invoice.findById(this.invoiceId);
  if (invoice) {
    invoice.amountPaid = totalPaid;
    await invoice.save();
  }
});

module.exports = mongoose.model("Payment", paymentSchema);
