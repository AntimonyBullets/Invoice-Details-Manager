const Invoice = require("../models/Invoice");
const InvoiceLine = require("../models/InvoiceLine");
const Payment = require("../models/Payment");

const getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find().sort({ issueDate: -1 });
    return res.status(200).json({ success: true, data: invoices });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    const lines = await InvoiceLine.find({ invoiceId: invoice._id });
    const payments = await Payment.find({ invoiceId: invoice._id }).sort({ paymentDate: -1 });

    return res.status(200).json({
      success: true,
      data: {
        invoice,
        lines,
        payments,
        total: invoice.total,
        amountPaid: invoice.amountPaid,
        balanceDue: invoice.balanceDue,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const addPayment = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    const { amount } = req.body;

    if (!amount || typeof amount !== "number" || amount <= 0) {
      return res.status(400).json({ success: false, message: "Payment amount must be a number greater than 0" });
    }

    if (amount > invoice.balanceDue) {
      return res.status(400).json({
        success: false,
        message: `Payment amount ($${amount}) exceeds balance due ($${invoice.balanceDue}). Overpayment is not allowed`,
      });
    }

    const payment = new Payment({
      invoiceId: invoice._id,
      amount,
    });
    await payment.save();

    const updatedInvoice = await Invoice.findById(invoice._id);

    if (updatedInvoice.balanceDue === 0) {
      updatedInvoice.status = "PAID";
      await updatedInvoice.save();
    }

    const payments = await Payment.find({ invoiceId: updatedInvoice._id }).sort({ paymentDate: -1 });

    return res.status(201).json({
      success: true,
      data: {
        invoice: updatedInvoice,
        payments,
        total: updatedInvoice.total,
        amountPaid: updatedInvoice.amountPaid,
        balanceDue: updatedInvoice.balanceDue,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const archiveInvoice = async (req, res) => {
  try {
    const { invoiceId } = req.body;

    if (!invoiceId) {
      return res.status(400).json({ success: false, message: "invoiceId is required" });
    }

    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    invoice.isArchived = true;
    await invoice.save();

    return res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const restoreInvoice = async (req, res) => {
  try {
    const { invoiceId } = req.body;

    if (!invoiceId) {
      return res.status(400).json({ success: false, message: "invoiceId is required" });
    }

    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    invoice.isArchived = false;
    await invoice.save();

    return res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAllInvoices,
  getInvoiceById,
  addPayment,
  archiveInvoice,
  restoreInvoice,
};
