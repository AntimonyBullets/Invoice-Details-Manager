import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import invoiceService from "../services/invoiceService";
import "./InvoiceList.css";

function InvoiceList() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const res = await invoiceService.getAll();
        setInvoices(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load invoices");
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  if (loading) return <div className="list-loading">Loading invoices...</div>;
  if (error) return <div className="list-error">{error}</div>;
  if (invoices.length === 0) return <div className="list-empty">No invoices found</div>;

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

  const formatDate = (val) =>
    new Date(val).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  return (
    <div className="invoice-list-container">
      <h1>Invoices</h1>
      <table className="invoice-table">
        <thead>
          <tr>
            <th>Invoice #</th>
            <th>Customer</th>
            <th>Issue Date</th>
            <th>Due Date</th>
            <th>Total</th>
            <th>Balance Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => (
            <tr key={inv._id}>
              <td>
                <Link to={`/invoices/${inv._id}`} className="invoice-link">
                  {inv.invoiceNumber}
                </Link>
              </td>
              <td>{inv.customerName}</td>
              <td>{formatDate(inv.issueDate)}</td>
              <td>{formatDate(inv.dueDate)}</td>
              <td>{formatCurrency(inv.total)}</td>
              <td>{formatCurrency(inv.balanceDue)}</td>
              <td>
                <span className={`status-badge ${inv.status.toLowerCase()}`}>
                  {inv.status}
                </span>
                {inv.isArchived && <span className="archived-tag">Archived</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default InvoiceList;
