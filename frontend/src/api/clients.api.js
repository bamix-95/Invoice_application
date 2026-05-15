import api from "./axios";

export const clientsApi = {
  getAll: () => api.get("/clients"),
  getOne: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post("/clients", data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
};
