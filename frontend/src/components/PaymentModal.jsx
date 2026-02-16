import { useState } from "react";
import "./PaymentModal.css";

function PaymentModal({ balanceDue, onClose, onSubmit }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const parsedAmount = parseFloat(amount);
  const isValid =
    !isNaN(parsedAmount) && parsedAmount > 0 && parsedAmount <= balanceDue;

  const validate = (value) => {
    const val = parseFloat(value);
    if (value === "") {
      setError("");
      return;
    }
    if (isNaN(val) || val <= 0) {
      setError("Amount must be greater than 0");
      return;
    }
    if (val > balanceDue) {
      setError(`Amount cannot exceed balance due ($${balanceDue.toFixed(2)})`);
      return;
    }
    setError("");
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setAmount(val);
    validate(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(parsedAmount);
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Add Payment</h3>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="modal-info">
              <span className="modal-info-label">Balance Due</span>
              <span className="modal-info-value">${balanceDue.toFixed(2)}</span>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Amount</label>
              <input
                type="number"
                className={`form-input ${error ? "input-error" : ""}`}
                placeholder="0.00"
                step="0.01"
                min="0.01"
                max={balanceDue}
                value={amount}
                onChange={handleChange}
                autoFocus
              />
              {error && <p className="modal-error">{error}</p>}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!isValid || submitting}
            >
              {submitting ? "Processing..." : "Submit Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PaymentModal;
