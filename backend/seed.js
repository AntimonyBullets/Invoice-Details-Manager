const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Invoice = require("./models/Invoice");
const InvoiceLine = require("./models/InvoiceLine");
const Payment = require("./models/Payment");

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Payment.deleteMany({});
    await InvoiceLine.deleteMany({});
    await Invoice.deleteMany({});

    const invoice = new Invoice({
      invoiceNumber: "INV-001",
      customerName: "Acme Corporation",
      issueDate: new Date("2026-02-01"),
      dueDate: new Date("2026-03-01"),
      status: "DRAFT",
    });
    await invoice.save();

    const items = [
      { invoiceId: invoice._id, description: "Website Redesign", quantity: 1, unitPrice: 2500 },
      { invoiceId: invoice._id, description: "SEO Optimization", quantity: 3, unitPrice: 400 },
      { invoiceId: invoice._id, description: "Monthly Hosting", quantity: 6, unitPrice: 50 },
    ];

    for (const item of items) {
      const line = new InvoiceLine(item);
      await line.save();
    }

    const refreshed = await Invoice.findById(invoice._id);
    console.log("Invoice total:", refreshed.total);
    console.log("Balance due:", refreshed.balanceDue);

    const payment = new Payment({
      invoiceId: invoice._id,
      amount: 1000,
    });
    await payment.save();

    const final = await Invoice.findById(invoice._id);
    console.log("Amount paid:", final.amountPaid);
    console.log("Balance due after payment:", final.balanceDue);
    console.log("Status:", final.status);
    console.log("Invoice ID:", final._id.toString());
    console.log("Seed completed");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
