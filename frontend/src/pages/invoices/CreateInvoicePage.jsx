import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useCreateInvoice } from "../../hooks/useInvoices";
import { useClients } from "../../hooks/useClients";
import useAuthStore from "../../store/authStore";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Alert from "../../components/ui/Alert";
import { formatCurrency } from "../../lib/utils";
import { lazy, Suspense } from "react";
import Spinner from "../../components/ui/Spinner";

const LivePreview = lazy(() => import("../../components/invoice/LivePreview"));

const EMPTY_LINE_ITEM = {
  description: "",
  quantity: 1,
  unitPrice: 0,
};

const CreateInvoicePage = () => {
  const user = useAuthStore((state) => state.user);
  const { data: clients = [], isLoading: clientsLoading } = useClients();
  const { mutate: createInvoice, isPending, error } = useCreateInvoice();

  const [showPreview, setShowPreview] = useState(true);
  const [form, setForm] = useState({
    client: "",
    dueDate: "",
    taxRate: 0,
    status: "draft",
    notes: "",
  });

  const [lineItems, setLineItems] = useState([{ ...EMPTY_LINE_ITEM }]);

  const addLineItem = () => {
    setLineItems((prev) => [...prev, { ...EMPTY_LINE_ITEM }]);
  };

  const removeLineItem = (index) => {
    if (lineItems.length === 1) return;
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLineItem = (index, field, value) => {
    setLineItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]:
                field === "quantity" || field === "unitPrice"
                  ? parseFloat(value) || 0
                  : value,
            }
          : item,
      ),
    );
  };

  const subtotal = useMemo(
    () =>
      lineItems.reduce(
        (sum, item) => sum + (item.quantity || 0) * (item.unitPrice || 0),
        0,
      ),
    [lineItems],
  );

  const taxAmount = useMemo(
    () => parseFloat(((subtotal * (form.taxRate || 0)) / 100).toFixed(2)),
    [subtotal, form.taxRate],
  );

  const total = useMemo(
    () => parseFloat((subtotal + taxAmount).toFixed(2)),
    [subtotal, taxAmount],
  );

  const selectedClient = useMemo(
    () => clients.find((c) => c._id === form.client) || null,
    [clients, form.client],
  );

  const previewInvoice = useMemo(
    () => ({
      invoiceNumber: "INV-DRAFT",
      client: selectedClient,
      lineItems,
      taxRate: form.taxRate,
      dueDate: form.dueDate,
      issueDate: new Date(),
      notes: form.notes,
    }),
    [selectedClient, lineItems, form.taxRate, form.dueDate, form.notes],
  );

  const handleSubmit = (status) => {
    createInvoice({
      ...form,
      status,
      taxRate: parseFloat(form.taxRate) || 0,
      lineItems,
    });
  };

  const globalError = error?.response?.data?.message;
  const fieldErrors = error?.response?.data?.errors;

  return (
    <div className="flex flex-col gap-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/invoices"
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Back to invoices"
          >
            <ChevronLeft size={18} />
          </Link>
          <div>
            <h2 className="text-base font-medium text-gray-900">New invoice</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Fill in the details below
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          icon={showPreview ? EyeOff : Eye}
          onClick={() => setShowPreview((p) => !p)}
          className="xl:hidden"
        >
          {showPreview ? "Hide preview" : "Show preview"}
        </Button>
      </div>

      {globalError && <Alert type="error" message={globalError} />}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-medium text-gray-900">
              Invoice details
            </h3>
          </div>

          <div className="p-5 flex flex-col gap-6">
            <section className="flex flex-col gap-3">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Client
              </p>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Select client
                </label>
                <select
                  value={form.client}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, client: e.target.value }))
                  }
                  disabled={clientsLoading}
                  className="h-10 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 outline-none focus:border-gray-400 focus:bg-white transition-colors"
                >
                  <option value="">
                    {clientsLoading ? "Loading..." : "Select a client..."}
                  </option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} — {c.email}
                    </option>
                  ))}
                </select>
                {!clientsLoading && clients.length === 0 && (
                  <p className="text-xs text-gray-400">
                    No clients yet.{" "}
                    <Link
                      to="/clients"
                      className="text-gray-900 underline underline-offset-2"
                    >
                      Create one first
                    </Link>
                  </p>
                )}
                {fieldErrors?.find((e) => e.path[0] === "client") && (
                  <p className="text-xs text-red-500">
                    {fieldErrors.find((e) => e.path[0] === "client")?.message}
                  </p>
                )}
              </div>
            </section>

            <section className="flex flex-col gap-3">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Details
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Due date"
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dueDate: e.target.value }))
                  }
                  error={
                    fieldErrors?.find((e) => e.path[0] === "dueDate")?.message
                  }
                  required
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Tax rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={form.taxRate}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        taxRate: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="h-10 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 outline-none 
                    focus:border-gray-400 focus:bg-white transition-colors"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, status: e.target.value }))
                  }
                  className="h-10 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 outline-none 
                  focus:border-gray-400 focus:bg-white transition-colors"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Send immediately</option>
                </select>
              </div>
            </section>

            <section className="flex flex-col gap-3">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Line items
              </p>

              <div className="flex flex-col gap-2">
                <div className="hidden sm:grid grid-cols-12 gap-2 px-1">
                  {["Description", "Qty", "Unit price", "Total", ""].map(
                    (h) => (
                      <span
                        key={h}
                        className={`text-xs text-gray-400 font-medium uppercase tracking-wide ${
                          h === "Description"
                            ? "col-span-5"
                            : h === "Qty"
                              ? "col-span-2"
                              : h === "Unit price"
                                ? "col-span-2"
                                : h === "Total"
                                  ? "col-span-2 text-right"
                                  : "col-span-1"
                        }`}
                      >
                        {h}
                      </span>
                    ),
                  )}
                </div>

                {lineItems.map((item, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-12 gap-2 items-start p-3 sm:p-0 sm:items-center border border-gray-100 sm:border-0 
                    rounded-lg sm:rounded-none"
                  >
                    <div className="col-span-12 sm:col-span-5">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          updateLineItem(index, "description", e.target.value)
                        }
                        placeholder="Item description"
                        className="w-full h-9 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 
                        placeholder:text-gray-400 outline-none focus:border-gray-400 focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateLineItem(index, "quantity", e.target.value)
                        }
                        className="w-full h-9 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 
                        outline-none focus:border-gray-400 focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateLineItem(index, "unitPrice", e.target.value)
                        }
                        className="w-full h-9 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 
                        outline-none focus:border-gray-400 focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="col-span-3 sm:col-span-2 flex items-center justify-end h-9">
                      <span className="font-mono text-sm text-gray-700">
                        {formatCurrency(
                          (item.quantity || 0) * (item.unitPrice || 0),
                        )}
                      </span>
                    </div>

                    <div className="col-span-1 flex items-center justify-end h-9">
                      <button
                        type="button"
                        onClick={() => removeLineItem(index)}
                        disabled={lineItems.length === 1}
                        className="text-gray-300 hover:text-red-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        aria-label="Remove line item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addLineItem}
                className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600 transition-colors py-1 border-t
                 border-dashed border-gray-200 pt-3"
              >
                <Plus size={13} />
                Add line item
              </button>
            </section>

            <section className="flex flex-col gap-3">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Notes
              </p>
              <textarea
                value={form.notes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Payment terms, thank you note, bank details..."
                rows={3}
                className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900
                 placeholder:text-gray-400 outline-none focus:border-gray-400 focus:bg-white transition-colors resize-none"
              />
            </section>

            <section className="flex flex-col gap-2 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span className="font-mono">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Tax ({form.taxRate || 0}%)</span>
                <span className="font-mono">{formatCurrency(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="font-mono">{formatCurrency(total)}</span>
              </div>
            </section>
          </div>

          <div className="flex items-center gap-2 px-5 py-4 border-t border-gray-100">
            <Button
              variant="secondary"
              onClick={() => handleSubmit("draft")}
              loading={isPending && form.status === "draft"}
              disabled={isPending}
            >
              Save draft
            </Button>
            <Button
              fullWidth
              onClick={() => handleSubmit("sent")}
              loading={isPending && form.status === "sent"}
              disabled={isPending || !form.client || !form.dueDate}
            >
              Send invoice →
            </Button>
          </div>
        </div>

        {showPreview && (
          <div
            className="xl:sticky xl:top-6"
            style={{ height: "calc(100vh - 120px)" }}
          >
            <Suspense fallback={<Spinner className="h-full" />}>
              <LivePreview invoice={previewInvoice} user={user} />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateInvoicePage;
