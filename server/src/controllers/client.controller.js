import asyncHandler from "../utils/asyncHandler.js";
import validate from "../utils/validate.js";
import { clientSchema } from "../validations/invoice.schema.js";
import {
  createClientService,
  getClientsService,
  getClientService,
  updateClientService,
  deleteClientService,
} from "../services/client.service.js";

export const createClient = asyncHandler(async (req, res) => {
  const data = validate(clientSchema, req.body);
  const client = await createClientService(data, req.user._id);

  res.status(201).json({
    success: true,
    message: "Client created successfully",
    data: { client },
  });
});

export const getClients = asyncHandler(async (req, res) => {
  const clients = await getClientsService(req.user._id);

  res.status(200).json({
    success: true,
    data: { clients },
  });
});

export const getClient = asyncHandler(async (req, res) => {
  const client = await getClientService(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    data: { client },
  });
});

export const updateClient = asyncHandler(async (req, res) => {
  const data = validate(clientSchema.partial(), req.body);
  const client = await updateClientService(req.params.id, data, req.user._id);

  res.status(200).json({
    success: true,
    message: "Client updated successfully",
    data: { client },
  });
});

export const deleteClient = asyncHandler(async (req, res) => {
  await deleteClientService(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Client deleted successfully",
  });
});
