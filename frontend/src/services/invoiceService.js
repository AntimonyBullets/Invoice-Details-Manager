import axios from "axios";

const API_URL = "/api/invoices";

const getAll = () => axios.get(API_URL);
const getById = (id) => axios.get(`${API_URL}/${id}`);
const create = (data) => axios.post(API_URL, data);
const update = (id, data) => axios.put(`${API_URL}/${id}`, data);
const remove = (id) => axios.delete(`${API_URL}/${id}`);
const addPayment = (id, data) => axios.post(`${API_URL}/${id}/payments`, data);
const archive = (invoiceId) => axios.post(`${API_URL}/archive`, { invoiceId });
const restore = (invoiceId) => axios.post(`${API_URL}/restore`, { invoiceId });

const invoiceService = { getAll, getById, create, update, remove, addPayment, archive, restore };

export default invoiceService;
