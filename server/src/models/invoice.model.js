import mongoose from "mongoose";

const lineItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, "Line item description is required"],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
    },
    unitPrice: {
      type: Number,
      required: [true, "Unit price is required"],
      min: [0, "Unit price cannot be negative"],
    },
    total: {
      type: Number,
      default: 0,
    },
  },
  { _id: true },
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      unique: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client is required"],
    },
    lineItems: {
      type: [lineItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "At least one line item is required",
      },
    },
    status: {
      type: String,
      enum: ["draft", "sent", "paid", "overdue"],
      default: "draft",
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
    taxRate: {
      type: Number,
      min: [0, "Tax rate cannot be negative"],
      max: [100, "Tax rate cannot exceed 100"],
      default: 0,
    },
    subtotal: {
      type: Number,
      default: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "NGN",
      immutable: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

invoiceSchema.pre("save", function () {
  this.lineItems.forEach((item) => {
    item.total = item.quantity * item.unitPrice;
  });

  this.subtotal = this.lineItems.reduce((sum, item) => sum + item.total, 0);

  this.taxAmount = parseFloat(
    ((this.subtotal * this.taxRate) / 100).toFixed(2),
  );

  this.total = parseFloat((this.subtotal + this.taxAmount).toFixed(2));
});

invoiceSchema.pre("save", async function () {
  if (!this.isNew) return;

  const count = await mongoose.model("Invoice").countDocuments({
    createdBy: this.createdBy,
  });

  this.invoiceNumber = `INV-${String(count + 1).padStart(4, "0")}`;
});

invoiceSchema.index({ createdBy: 1, status: 1 });
invoiceSchema.index({ createdBy: 1, dueDate: 1 });
invoiceSchema.index({ invoiceNumber: 1, createdBy: 1 });

const Invoice = mongoose.model("Invoice", invoiceSchema);

export default Invoice;
