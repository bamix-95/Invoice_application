import asyncHandler from "../utils/asyncHandler.js";
import validate from "../utils/validate.js";
import {
  createInvoiceSchema,
  updateInvoiceSchema,
} from "../validations/invoice.schema.js";
import {
  createInvoiceService,
  getInvoicesService,
  getInvoiceService,
  updateInvoiceService,
  deleteInvoiceService,
  getInvoiceStatsService,
} from "../services/invoice.service.js";

export const createInvoice = asyncHandler(async (req, res) => {
  const data = validate(createInvoiceSchema, req.body);
  const invoice = await createInvoiceService(data, req.user._id);

  res.status(201).json({
    success: true,
    message: "Invoice created successfully",
    data: { invoice },
  });
});

export const getInvoices = asyncHandler(async (req, res) => {
  const { invoices, pagination } = await getInvoicesService(
    req.user._id,
    req.query,
  );

  res.status(200).json({
    success: true,
    data: { invoices, pagination },
  });
});

export const getInvoice = asyncHandler(async (req, res) => {
  const invoice = await getInvoiceService(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    data: { invoice },
  });
});

export const updateInvoice = asyncHandler(async (req, res) => {
  const data = validate(updateInvoiceSchema, req.body);
  const invoice = await updateInvoiceService(req.params.id, data, req.user._id);

  res.status(200).json({
    success: true,
    message: "Invoice updated successfully",
    data: { invoice },
  });
});

export const deleteInvoice = asyncHandler(async (req, res) => {
  await deleteInvoiceService(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Invoice deleted successfully",
  });
});

export const getInvoiceStats = asyncHandler(async (req, res) => {
  const stats = await getInvoiceStatsService(req.user._id);

  res.status(200).json({
    success: true,
    data: { stats },
  });
});
