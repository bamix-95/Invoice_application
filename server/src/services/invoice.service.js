import Invoice from "../models/invoice.model.js";
import Client from "../models/client.model.js";
import AppError from "../utils/AppError.js";

export const createInvoiceService = async (body, userId) => {
  const client = await Client.findOne({ _id: body.client, createdBy: userId });
  if (!client) {
    throw new AppError("Client not found", 404);
  }

  const invoice = await Invoice.create({ ...body, createdBy: userId });
  return invoice.populate("client");
};

export const getInvoicesService = async (userId, query) => {
  const { status, page = 1, limit = 10 } = query;

  const filter = { createdBy: userId };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;

  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .populate("client", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Invoice.countDocuments(filter),
  ]);

  return {
    invoices,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

export const getInvoiceService = async (invoiceId, userId) => {
  const invoice = await Invoice.findOne({
    _id: invoiceId,
    createdBy: userId,
  }).populate("client");

  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }

  return invoice;
};

export const updateInvoiceService = async (invoiceId, body, userId) => {
  const invoice = await Invoice.findOne({ _id: invoiceId, createdBy: userId });
  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }

  // Paid or overdue invoices cannot be edited
  if (["paid", "overdue"].includes(invoice.status)) {
    throw new AppError(`Cannot edit a ${invoice.status} invoice`, 400);
  }

  Object.assign(invoice, body);
  await invoice.save(); // triggers pre-save hooks to recalculate totals

  return invoice.populate("client");
};

export const deleteInvoiceService = async (invoiceId, userId) => {
  const invoice = await Invoice.findOne({ _id: invoiceId, createdBy: userId });
  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }

  // Only drafts can be deleted
  if (invoice.status !== "draft") {
    throw new AppError("Only draft invoices can be deleted", 400);
  }

  await invoice.deleteOne();
};

export const getInvoiceStatsService = async (userId) => {
  const [stats] = await Invoice.aggregate([
    { $match: { createdBy: userId } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        totalAmount: { $sum: "$total" },
        paid: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, 1, 0] } },
        paidAmount: {
          $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$total", 0] },
        },
        overdue: { $sum: { $cond: [{ $eq: ["$status", "overdue"] }, 1, 0] } },
        overdueAmount: {
          $sum: { $cond: [{ $eq: ["$status", "overdue"] }, "$total", 0] },
        },
        draft: { $sum: { $cond: [{ $eq: ["$status", "draft"] }, 1, 0] } },
        sent: { $sum: { $cond: [{ $eq: ["$status", "sent"] }, 1, 0] } },
      },
    },
  ]);

  return (
    stats || {
      total: 0,
      totalAmount: 0,
      paid: 0,
      paidAmount: 0,
      overdue: 0,
      overdueAmount: 0,
      draft: 0,
      sent: 0,
    }
  );
};
