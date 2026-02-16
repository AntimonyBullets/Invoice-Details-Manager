import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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

const generateInvoicePDF = (invoice, lines, payments) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = 20;

  const primary = [124, 93, 250];
  const dark = [26, 26, 46];
  const muted = [139, 143, 163];

  doc.setFillColor(...primary);
  doc.rect(0, 0, pageWidth, 45, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", margin, 28);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`#${invoice.invoiceNumber}`, margin, 38);

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  const statusText = invoice.status;
  const statusWidth = doc.getTextWidth(statusText) + 16;
  const statusX = pageWidth - margin - statusWidth;
  if (invoice.status === "PAID") {
    doc.setFillColor(51, 214, 159);
  } else {
    doc.setFillColor(255, 143, 0);
  }
  doc.roundedRect(statusX, 20, statusWidth, 22, 4, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.text(statusText, statusX + 8, 34);

  y = 60;

  doc.setTextColor(...dark);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Customer", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...muted);
  doc.text(invoice.customerName, margin, y + 7);

  doc.setTextColor(...dark);
  doc.setFont("helvetica", "bold");
  doc.text("Issue Date", pageWidth / 2 - 20, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...muted);
  doc.text(formatDate(invoice.issueDate), pageWidth / 2 - 20, y + 7);

  doc.setTextColor(...dark);
  doc.setFont("helvetica", "bold");
  doc.text("Due Date", pageWidth - margin - 40, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...muted);
  doc.text(formatDate(invoice.dueDate), pageWidth - margin - 40, y + 7);

  y += 22;
  doc.setDrawColor(230, 230, 235);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  doc.setTextColor(...dark);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Line Items", margin, y);
  y += 6;

  const tableBody = lines.map((line) => [
    line.description,
    String(line.quantity),
    formatCurrency(line.unitPrice),
    formatCurrency(line.lineTotal),
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [["Description", "Quantity", "Unit Price", "Line Total"]],
    body: tableBody,
    theme: "plain",
    headStyles: {
      fillColor: [248, 248, 251],
      textColor: dark,
      fontStyle: "bold",
      fontSize: 9,
      cellPadding: 6,
    },
    bodyStyles: {
      textColor: [60, 60, 80],
      fontSize: 9,
      cellPadding: 6,
    },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { halign: "center", cellWidth: 28 },
      2: { halign: "right", cellWidth: 35 },
      3: { halign: "right", cellWidth: 35 },
    },
    alternateRowStyles: {
      fillColor: [252, 252, 255],
    },
  });

  y = doc.lastAutoTable.finalY + 14;

  const totalsX = pageWidth - margin - 80;
  const totalsValX = pageWidth - margin;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...muted);
  doc.text("Total", totalsX, y);
  doc.setTextColor(...dark);
  doc.setFont("helvetica", "bold");
  doc.text(formatCurrency(invoice.total), totalsValX, y, { align: "right" });

  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...muted);
  doc.text("Amount Paid", totalsX, y);
  doc.setTextColor(51, 214, 159);
  doc.setFont("helvetica", "bold");
  doc.text(formatCurrency(invoice.amountPaid), totalsValX, y, { align: "right" });

  y += 10;
  doc.setDrawColor(230, 230, 235);
  doc.line(totalsX, y - 3, totalsValX, y - 3);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...muted);
  doc.text("Balance Due", totalsX, y + 4);
  doc.setTextColor(...primary);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(formatCurrency(invoice.balanceDue), totalsValX, y + 5, { align: "right" });

  y += 22;

  if (payments.length > 0) {
    doc.setDrawColor(230, 230, 235);
    doc.line(margin, y, pageWidth - margin, y);
    y += 12;

    doc.setTextColor(...dark);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Payment History", margin, y);
    y += 6;

    const paymentBody = payments.map((p) => [
      formatDate(p.paymentDate),
      formatCurrency(p.amount),
    ]);

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Date", "Amount"]],
      body: paymentBody,
      theme: "plain",
      headStyles: {
        fillColor: [248, 248, 251],
        textColor: dark,
        fontStyle: "bold",
        fontSize: 9,
        cellPadding: 6,
      },
      bodyStyles: {
        textColor: [60, 60, 80],
        fontSize: 9,
        cellPadding: 6,
      },
      columnStyles: {
        0: { cellWidth: "auto" },
        1: { halign: "right", cellWidth: 50 },
      },
    });
  }

  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setFontSize(8);
  doc.setTextColor(...muted);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Generated on ${formatDate(new Date().toISOString())}`,
    pageWidth / 2,
    footerY,
    { align: "center" }
  );

  doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
};

export default generateInvoicePDF;
