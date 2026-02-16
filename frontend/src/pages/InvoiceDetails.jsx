import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import invoiceService from "../services/invoiceService";
import PaymentModal from "../components/PaymentModal";
import generateInvoicePDF from "../services/generatePDF";
import "./InvoiceDetails.css";

function InvoiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [lines, setLines] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const res = await invoiceService.getById(id);
      setInvoice(res.data.data.invoice);
      setLines(res.data.data.lines);
      setPayments(res.data.data.payments);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load invoice");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handlePayment = async (amount) => {
    try {
      const res = await invoiceService.addPayment(id, { amount });
      setInvoice(res.data.data.invoice);
      setPayments(res.data.data.payments);
      setShowModal(false);
    } catch (err) {
      alert(err.response?.data?.message || "Payment failed");
    }
  };

  const handleArchive = async () => {
    if (!window.confirm("Are you sure you want to archive this invoice?")) return;
    try {
      setActionLoading(true);
      await invoiceService.archive(id);
      await fetchInvoice();
      showToast("Invoice archived");
    } catch (err) {
      alert(err.response?.data?.message || "Archive failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    try {
      setActionLoading(true);
      await invoiceService.restore(id);
      await fetchInvoice();
      showToast("Invoice restored");
    } catch (err) {
      alert(err.response?.data?.message || "Restore failed");
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="details-loading">
        <div className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="details-error">
        <p>{error}</p>
        <button className="btn btn-primary" onClick={() => navigate("/")}>
          Go Back
        </button>
      </div>
    );
  }

  const isPaid = invoice.status === "PAID";
  const canPay = !isPaid && invoice.balanceDue > 0 && !invoice.isArchived;

  return (
    <div className={`invoice-details ${invoice.isArchived ? "archived-muted" : ""}`}>
      <button className="back-btn" onClick={() => navigate("/")}>
        <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
          <path d="M6 9L2 5l4-4" stroke="#7c5dfa" strokeWidth="2" />
        </svg>
        Go back
      </button>

      {toast && <div className="toast">{toast}</div>}

      {invoice.isArchived && (
        <div className="archived-banner">
          This invoice is archived
        </div>
      )}

      <div className="status-bar card">
        <div className="status-bar-left">
          <span className="status-label">Status</span>
          <span className={`status-badge ${invoice.status === "PAID" ? "badge-paid" : "badge-draft"}`}>
            <span className="badge-dot" />
            {invoice.status}
          </span>
        </div>
        <div className="status-bar-actions">
          <button
            className="btn btn-pdf"
            onClick={() => generateInvoicePDF(invoice, lines, payments)}
          >
            <svg width="14" height="16" viewBox="0 0 14 16" fill="none">
              <path d="M1 14h12M7 1v10M3 7l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download PDF
          </button>
          {!invoice.isArchived ? (
            <button
              className="btn btn-archive"
              onClick={handleArchive}
              disabled={actionLoading}
            >
              {actionLoading ? "Archiving..." : "Archive"}
            </button>
          ) : (
            <button
              className="btn btn-restore"
              onClick={handleRestore}
              disabled={actionLoading}
            >
              {actionLoading ? "Restoring..." : "Restore"}
            </button>
          )}
        </div>
      </div>

      <div className="invoice-header card">
        <div className="header-top">
          <div>
            <h1 className="invoice-number">
              <span className="hash">#</span>
              {invoice.invoiceNumber}
            </h1>
            <p className="customer-name">{invoice.customerName}</p>
          </div>
        </div>
        <div className="header-dates">
          <div className="date-block">
            <span className="date-label">Issue Date</span>
            <span className="date-value">{formatDate(invoice.issueDate)}</span>
          </div>
          <div className="date-block">
            <span className="date-label">Due Date</span>
            <span className="date-value">{formatDate(invoice.dueDate)}</span>
          </div>
        </div>
      </div>

      <div className="line-items card">
        <h2 className="section-title">Line Items</h2>
        <div className="table-wrapper">
          <table className="items-table">
            <thead>
              <tr>
                <th className="th-desc">Description</th>
                <th className="th-num">Quantity</th>
                <th className="th-num">Unit Price</th>
                <th className="th-num">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {lines.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-row">
                    No line items
                  </td>
                </tr>
              ) : (
                lines.map((line) => (
                  <tr key={line._id}>
                    <td className="td-desc">{line.description}</td>
                    <td className="td-num">{line.quantity}</td>
                    <td className="td-num">{formatCurrency(line.unitPrice)}</td>
                    <td className="td-num">{formatCurrency(line.lineTotal)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="totals card">
        <div className="totals-grid">
          <div className="total-row">
            <span className="total-label">Total</span>
            <span className="total-value">{formatCurrency(invoice.total)}</span>
          </div>
          <div className="total-row">
            <span className="total-label">Amount Paid</span>
            <span className="total-value paid">{formatCurrency(invoice.amountPaid)}</span>
          </div>
          <div className="total-row balance-row">
            <span className="total-label">Balance Due</span>
            <span className="total-value balance">{formatCurrency(invoice.balanceDue)}</span>
          </div>
        </div>
      </div>

      <div className="payments-section card">
        <div className="payments-header">
          <h2 className="section-title">Payments</h2>
          {isPaid ? (
            <span className="fully-paid-badge">Fully Paid</span>
          ) : canPay ? (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              Add Payment
            </button>
          ) : null}
        </div>
        {payments.length === 0 ? (
          <p className="empty-text">No payments recorded</p>
        ) : (
          <div className="payments-list">
            {payments.map((payment) => (
              <div key={payment._id} className="payment-item">
                <div className="payment-info">
                  <span className="payment-date">{formatDate(payment.paymentDate)}</span>
                </div>
                <span className="payment-amount">{formatCurrency(payment.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <PaymentModal
          balanceDue={invoice.balanceDue}
          onClose={() => setShowModal(false)}
          onSubmit={handlePayment}
        />
      )}
    </div>
  );
}

export default InvoiceDetails;
