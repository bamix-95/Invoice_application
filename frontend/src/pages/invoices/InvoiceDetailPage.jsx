import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft,
  Download,
  Trash2,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Pencil,
} from "lucide-react";
import { BlobProvider } from "@react-pdf/renderer";
import {
  useInvoice,
  useUpdateInvoice,
  useDeleteInvoice,
} from "../../hooks/useInvoices";
import useAuthStore from "../../store/authStore";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import InvoicePDF from "../../components/invoice/InvoicePDF";
import { formatCurrency, formatDate, getDueDays } from "../../lib/utils";
import { Suspense, lazy } from "react";

const LivePreview = lazy(() => import("../../components/invoice/LivePreview"));

const statusConfig = {
  draft: {
    icon: FileText,
    color: "text-gray-500",
    bg: "bg-gray-50",
    label: "Draft — not sent yet",
  },
  sent: {
    icon: Clock,
    color: "text-blue-500",
    bg: "bg-blue-50",
    label: "Sent — awaiting payment",
  },
  paid: {
    icon: CheckCircle,
    color: "text-green-500",
    bg: "bg-green-50",
    label: "Paid — all done",
  },
  overdue: {
    icon: AlertCircle,
    color: "text-red-500",
    bg: "bg-red-50",
    label: "Overdue — payment late",
  },
};

const InvoiceDetailPage = () => {
  const { id } = useParams();
  const user = useAuthStore((state) => state.user);

  const { data: invoice, isLoading, error: fetchError } = useInvoice(id);
  const { mutate: updateInvoice, isPending: isUpdating } = useUpdateInvoice(id);
  const { mutate: deleteInvoice, isPending: isDeleting } = useDeleteInvoice();

  const [deleteModal, setDeleteModal] = useState(false);
  const [markPaidModal, setMarkPaidModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  if (isLoading) return <Spinner className="h-96" />;

  if (fetchError || !invoice) {
    return (
      <div className="max-w-6xl mx-auto">
        <Alert
          type="error"
          message={fetchError?.response?.data?.message || "Invoice not found"}
        />
        <Link
          to="/invoices"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mt-4 transition-colors"
        >
          <ChevronLeft size={15} /> Back to invoices
        </Link>
      </div>
    );
  }

  const status = statusConfig[invoice.status];
  const StatusIcon = status.icon;
  const dueDays = getDueDays(invoice.dueDate);
  const canEdit = ["draft", "sent"].includes(invoice.status);
  const canDelete = invoice.status === "draft";
  const canMarkPaid = ["sent", "overdue"].includes(invoice.status);
  const canSend = invoice.status === "draft";

  const fileName = `${invoice.invoiceNumber}-${invoice.client?.name
    ?.replace(/\s+/g, "-")
    .toLowerCase()}.pdf`;

  const handleMarkPaid = () => {
    updateInvoice({ status: "paid" });
    setMarkPaidModal(false);
  };

  const handleSend = () => {
    updateInvoice({ status: "sent" });
  };

  const handleDelete = () => {
    deleteInvoice(id);
    setDeleteModal(false);
  };

  return (
    <div className="flex flex-col gap-5 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/invoices"
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Back to invoices"
          >
            <ChevronLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-medium text-gray-900">
                {invoice.invoiceNumber}
              </h2>
              <Badge status={invoice.status} />
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {invoice.client?.name}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {canSend && (
            <Button
              icon={Send}
              size="sm"
              onClick={handleSend}
              loading={isUpdating}
            >
              Send
            </Button>
          )}

          {canMarkPaid && (
            <Button
              icon={CheckCircle}
              size="sm"
              variant="secondary"
              onClick={() => setMarkPaidModal(true)}
            >
              Mark paid
            </Button>
          )}

          {/* Download PDF */}
          <BlobProvider document={<InvoicePDF invoice={invoice} user={user} />}>
            {({ blob, loading }) => (
              <Button
                icon={Download}
                size="sm"
                variant="secondary"
                disabled={loading}
                onClick={() => {
                  if (!blob) return;
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = fileName;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                {loading ? "..." : "PDF"}
              </Button>
            )}
          </BlobProvider>

          <Button
            size="sm"
            variant="ghost"
            icon={showPreview ? FileText : FileText}
            onClick={() => setShowPreview((p) => !p)}
          >
            {showPreview ? "Hide preview" : "Preview"}
          </Button>

          {canDelete && (
            <Button
              icon={Trash2}
              size="sm"
              variant="danger"
              onClick={() => setDeleteModal(true)}
            >
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        {/* Left — Invoice info */}
        <div className="flex flex-col gap-4">
          {/* Status banner */}
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl ${status.bg}`}
          >
            <StatusIcon size={16} className={status.color} aria-hidden="true" />
            <span className={`text-sm font-medium ${status.color}`}>
              {status.label}
            </span>
            {invoice.status === "sent" && dueDays > 0 && (
              <span className="ml-auto text-xs text-blue-400">
                {dueDays} day{dueDays !== 1 ? "s" : ""} remaining
              </span>
            )}
            {invoice.status === "overdue" && (
              <span className="ml-auto text-xs text-red-400">
                {Math.abs(dueDays)} day{Math.abs(dueDays) !== 1 ? "s" : ""}{" "}
                overdue
              </span>
            )}
          </div>

          {/* Invoice meta */}
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900">
                Invoice details
              </h3>
              {canEdit && (
                <Link
                  to={`/invoices/${id}/edit`}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Pencil size={12} />
                  Edit
                </Link>
              )}
            </div>

            <div className="divide-y divide-gray-50">
              {[
                {
                  label: "Invoice number",
                  value: invoice.invoiceNumber,
                  mono: true,
                },
                {
                  label: "Client",
                  value: invoice.client?.name,
                },
                {
                  label: "Client email",
                  value: invoice.client?.email,
                },
                {
                  label: "Issue date",
                  value: formatDate(invoice.issueDate),
                },
                {
                  label: "Due date",
                  value: formatDate(invoice.dueDate),
                },
              ].map(({ label, value, mono }) => (
                <div
                  key={label}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <span className="text-sm text-gray-500">{label}</span>
                  <span
                    className={`text-sm text-gray-900 ${
                      mono ? "font-mono" : "font-medium"
                    }`}
                  >
                    {value || "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Line items */}
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900">Line items</h3>
            </div>

            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-50">
                    {["Description", "Qty", "Unit price", "Total"].map((h) => (
                      <th
                        key={h}
                        className={`text-xs font-medium text-gray-400 px-5 py-3 text-left ${
                          h === "Total" ? "text-right" : ""
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {invoice.lineItems.map((item, i) => (
                    <tr key={i}>
                      <td className="px-5 py-3 text-sm text-gray-900">
                        {item.description}
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-500">
                        {item.quantity}
                      </td>
                      <td className="px-5 py-3 font-mono text-sm text-gray-500">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-5 py-3 font-mono text-sm font-medium text-gray-900 text-right">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile line items */}
            <div className="sm:hidden divide-y divide-gray-50">
              {invoice.lineItems.map((item, i) => (
                <div key={i} className="px-5 py-3 flex justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {item.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-medium text-gray-900">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="px-5 py-4 border-t border-gray-100 flex flex-col gap-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span className="font-mono">
                  {formatCurrency(invoice.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Tax ({invoice.taxRate}%)</span>
                <span className="font-mono">
                  {formatCurrency(invoice.taxAmount)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-medium text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="font-mono">
                  {formatCurrency(invoice.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="bg-white border border-gray-100 rounded-xl px-5 py-4">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Notes</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {invoice.notes}
              </p>
            </div>
          )}
        </div>

        {/* Right — PDF Preview */}
        {showPreview && (
          <div
            className="xl:sticky xl:top-6"
            style={{ height: "calc(100vh - 120px)" }}
          >
            <Suspense fallback={<Spinner className="h-full" />}>
              <LivePreview invoice={invoice} user={user} />
            </Suspense>
          </div>
        )}
      </div>

      {/* Delete modal */}
      <Modal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete invoice"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete{" "}
            <span className="font-medium text-gray-900">
              {invoice.invoiceNumber}
            </span>
            ? This action cannot be undone.
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              loading={isDeleting}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* Mark paid modal */}
      <Modal
        open={markPaidModal}
        onClose={() => setMarkPaidModal(false)}
        title="Mark as paid"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600">
            Confirm that{" "}
            <span className="font-medium text-gray-900">
              {invoice.invoiceNumber}
            </span>{" "}
            for{" "}
            <span className="font-medium text-gray-900">
              {formatCurrency(invoice.total)}
            </span>{" "}
            has been paid by{" "}
            <span className="font-medium text-gray-900">
              {invoice.client?.name}
            </span>
            .
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setMarkPaidModal(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              icon={CheckCircle}
              loading={isUpdating}
              onClick={handleMarkPaid}
            >
              Confirm payment
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InvoiceDetailPage;
