import AppError from "./AppError.js";

const validate = (schema, data) => {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({
      path: i.path,
      message: i.message,
    }));
    throw new AppError("Validation Error", 422, errors);
  }
  return result.data;
};

export default validate;
