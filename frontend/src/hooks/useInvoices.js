import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { invoicesApi } from "../api/invoices.api";
import { useNavigate } from "react-router-dom";

export const useInvoiceStats = () => {
  return useQuery({
    queryKey: ["invoiceStats"],
    queryFn: async () => {
      const res = await invoicesApi.getStats();
      return res.data.data.stats;
    },
  });
};

export const useInvoices = (params) => {
  return useQuery({
    queryKey: ["invoices", params],
    queryFn: async () => {
      const res = await invoicesApi.getAll(params);
      return res.data.data;
    },
  });
};

export const useInvoice = (id) => {
  return useQuery({
    queryKey: ["invoice", id],
    queryFn: async () => {
      const res = await invoicesApi.getOne(id);
      return res.data.data.invoice;
    },
    enabled: !!id,
  });
};

export const useCreateInvoice = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data) => invoicesApi.create(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoiceStats"] });
      navigate(`/invoices/${res.data.data.invoice._id}`);
    },
  });
};

export const useUpdateInvoice = (id) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => invoicesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice", id] });
      queryClient.invalidateQueries({ queryKey: ["invoiceStats"] });
    },
  });
};

export const useDeleteInvoice = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (id) => invoicesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoiceStats"] });
      navigate("/invoices");
    },
  });
};
