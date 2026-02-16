const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true },
    customerName: { type: String, required: true },
    issueDate: { type: Date, required: true },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["DRAFT", "PAID"],
      default: "DRAFT",
    },
    total: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    balanceDue: { type: Number, default: 0 },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

invoiceSchema.pre("save", function (next) {
  this.balanceDue = this.total - this.amountPaid;
  next();
});

invoiceSchema.methods.recalculate = async function () {
  const InvoiceLine = mongoose.model("InvoiceLine");
  const lines = await InvoiceLine.find({ invoiceId: this._id });
  this.total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  this.balanceDue = this.total - this.amountPaid;
  return this.save();
};

module.exports = mongoose.model("Invoice", invoiceSchema);
