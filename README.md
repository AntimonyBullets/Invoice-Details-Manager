# Invoice Management System

Full-stack invoice management application with detailed invoice tracking, payment processing, and PDF generation.

## Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB (Mongoose ODM)
- RESTful API

**Frontend:**
- React 18
- React Router
- Axios
- jsPDF (PDF generation)
- Vite

## Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB instance)
- npm or yarn

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Invoice
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/invoice_db?retryWrites=true&w=majority
```

Replace `<username>`, `<password>`, and `<cluster>` with your MongoDB Atlas credentials.

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Run the Application

**Start Backend** (in `backend/` folder):

```bash
npm run dev
```

Backend runs on `http://localhost:5000`

**Start Frontend** (in `frontend/` folder):

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## Usage

1. Open `http://localhost:5173` in your browser
2. View the invoice list on the home page
3. Click on an invoice number to see full details
4. Add payments, download PDFs, archive/restore invoices

## Project Structure

```
Invoice/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── seed.js
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── index.html
└── README.md
```
