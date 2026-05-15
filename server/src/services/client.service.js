import Client from "../models/client.model.js";
import AppError from "../utils/AppError.js";

export const createClientService = async (body, userId) => {
  const existing = await Client.findOne({
    email: body.email,
    createdBy: userId,
  });
  if (existing) {
    throw new AppError("A client with this email already exists", 409);
  }

  const client = await Client.create({ ...body, createdBy: userId });
  return client;
};

export const getClientsService = async (userId) => {
  return Client.find({ createdBy: userId }).sort({ name: 1 });
};

export const getClientService = async (clientId, userId) => {
  const client = await Client.findOne({ _id: clientId, createdBy: userId });
  if (!client) throw new AppError("Client not found", 404);
  return client;
};

export const updateClientService = async (clientId, body, userId) => {
  const client = await Client.findOne({ _id: clientId, createdBy: userId });
  if (!client) throw new AppError("Client not found", 404);

  Object.assign(client, body);
  await client.save();
  return client;
};

export const deleteClientService = async (clientId, userId) => {
  const client = await Client.findOne({ _id: clientId, createdBy: userId });
  if (!client) throw new AppError("Client not found", 404);
  await client.deleteOne();
};
