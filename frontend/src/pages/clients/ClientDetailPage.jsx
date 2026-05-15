import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Pencil,
  Trash2,
  Plus,
  FileText,
  Check,
  X,
} from "lucide-react";
import {
  useClient,
  useUpdateClient,
  useDeleteClient,
} from "../../hooks/useClients";
import { useInvoices } from "../../hooks/useInvoices";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import { formatCurrency, formatDate } from "../../lib/utils";

const EditableField = ({ label, value, onSave, type = "text" }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || "");

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(value || "");
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            type={type}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            className="flex-1 h-9 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 outline-none 
            focus:border-gray-400 focus:bg-white transition-colors"
          />
          <button
            onClick={handleSave}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-900 text-white hover:bg-gray-700 
            transition-colors shrink-0"
            aria-label="Save"
          >
            <Check size={13} />
          </button>
          <button
            onClick={handleCancel}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 
            hover:bg-gray-50 transition-colors shrink-0"
            aria-label="Cancel"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between py-2.5 group">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
        <p className="text-sm text-gray-900">{value || "—"}</p>
      </div>
      <button
        onClick={() => setEditing(true)}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"
        aria-label={`Edit ${label}`}
      >
        <Pencil size={12} />
      </button>
    </div>
  );
};

const ClientDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleteModal, setDeleteModal] = useState(false);

  const { data: client, isLoading, error: fetchError } = useClient(id);
  const { mutate: updateClient } = useUpdateClient(id);
  const { mutate: deleteClient, isPending: isDeleting } = useDeleteClient();
  const { data: invoiceData, isLoading: invoicesLoading } = useInvoices({
    client: id,
    limit: 50,
  });

  const clientInvoices =
    invoiceData?.invoices?.filter((inv) => inv.client?._id === id) || [];

  if (isLoading) return <Spinner className="h-96" />;

  if (fetchError || !client) {
    return (
      <div className="max-w-6xl mx-auto">
        <Alert
          type="error"
          message={fetchError?.response?.data?.message || "Client not found"}
        />
        <Link
          to="/clients"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mt-4 transition-colors"
        >
          <ChevronLeft size={15} /> Back to clients
        </Link>
      </div>
    );
  }

  const initials = client.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const totalInvoiced = clientInvoices.reduce((s, i) => s + i.total, 0);
  const totalPaid = clientInvoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.total, 0);

  const handleFieldSave = (field, value) => {
    updateClient({ [field]: value });
  };

  const handleAddressUpdate = (key, value) => {
    updateClient({
      address: { ...client.address, [key]: value },
    });
  };

  const handleDelete = () => {
    deleteClient(id, {
      onSuccess: () => navigate("/clients"),
    });
  };

  return (
    <div className="flex flex-col gap-5 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/clients"
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Back to clients"
          >
            <ChevronLeft size={18} />
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
              <span className="text-sm font-medium text-gray-600">
                {initials}
              </span>
            </div>
            <div>
              <h2 className="text-base font-medium text-gray-900">
                {client.name}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">{client.email}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            icon={Plus}
            size="sm"
            as={Link}
            to={`/invoices/new?client=${id}`}
          >
            New invoice
          </Button>
          <Button
            icon={Trash2}
            size="sm"
            variant="danger"
            onClick={() => setDeleteModal(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Left — Client info */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-1">Total invoiced</p>
              <p className="font-mono text-base font-medium text-gray-900">
                {formatCurrency(totalInvoiced)}
              </p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-1">Total paid</p>
              <p className="font-mono text-base font-medium text-green-600">
                {formatCurrency(totalPaid)}
              </p>
            </div>
          </div>

          {/* Editable contact info */}
          <div className="bg-white border border-gray-100 rounded-xl px-5 py-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide py-2 border-b border-gray-50 mb-1">
              Contact
            </p>
            <div className="divide-y divide-gray-50">
              <EditableField
                label="Full name"
                value={client.name}
                onSave={(v) => handleFieldSave("name", v)}
              />
              <EditableField
                label="Email"
                value={client.email}
                type="email"
                onSave={(v) => handleFieldSave("email", v)}
              />
              <EditableField
                label="Phone"
                value={client.phone}
                onSave={(v) => handleFieldSave("phone", v)}
              />
            </div>
          </div>

          {/* Editable address */}
          <div className="bg-white border border-gray-100 rounded-xl px-5 py-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide py-2 border-b border-gray-50 mb-1">
              Address
            </p>
            <div className="divide-y divide-gray-50">
              <EditableField
                label="Street"
                value={client.address?.street}
                onSave={(v) => handleAddressUpdate("street", v)}
              />
              <EditableField
                label="City"
                value={client.address?.city}
                onSave={(v) => handleAddressUpdate("city", v)}
              />
              <EditableField
                label="State"
                value={client.address?.state}
                onSave={(v) => handleAddressUpdate("state", v)}
              />
            </div>
          </div>
        </div>

        {/* Right — Invoices */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900">Invoices</h3>
              <span className="text-xs text-gray-400">
                {clientInvoices.length} total
              </span>
            </div>

            {invoicesLoading ? (
              <Spinner className="py-12" />
            ) : clientInvoices.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No invoices yet"
                description="Create an invoice for this client to get started."
                action={
                  <Button
                    icon={Plus}
                    size="sm"
                    as={Link}
                    to={`/invoices/new?client=${id}`}
                  >
                    New invoice
                  </Button>
                }
              />
            ) : (
              <>
                {/* Desktop */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-50">
                        {[
                          "Invoice",
                          "Amount",
                          "Issue date",
                          "Due date",
                          "Status",
                        ].map((h) => (
                          <th
                            key={h}
                            className="text-left text-xs font-medium text-gray-400 px-5 py-3"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {clientInvoices.map((inv) => (
                        <tr
                          key={inv._id}
                          className="hover:bg-gray-50 transition-colors group cursor-pointer"
                          onClick={() => navigate(`/invoices/${inv._id}`)}
                        >
                          <td className="px-5 py-3 font-mono text-sm text-gray-500">
                            {inv.invoiceNumber}
                          </td>
                          <td className="px-5 py-3 font-mono text-sm font-medium text-gray-900">
                            {formatCurrency(inv.total)}
                          </td>
                          <td className="px-5 py-3 text-sm text-gray-500">
                            {formatDate(inv.issueDate)}
                          </td>
                          <td className="px-5 py-3 text-sm text-gray-500">
                            {formatDate(inv.dueDate)}
                          </td>
                          <td className="px-5 py-3">
                            <Badge status={inv.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile */}
                <div className="sm:hidden divide-y divide-gray-50">
                  {clientInvoices.map((inv) => (
                    <Link
                      key={inv._id}
                      to={`/invoices/${inv._id}`}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-mono text-sm text-gray-500">
                            {inv.invoiceNumber}
                          </p>
                          <Badge status={inv.status} />
                        </div>
                        <p className="text-xs text-gray-400">
                          Due {formatDate(inv.dueDate)}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-medium text-gray-900">
                        {formatCurrency(inv.total)}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete client"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete{" "}
            <span className="font-medium text-gray-900">{client.name}</span>?
            This will not delete their invoices but they will be unlinked.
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
              Delete client
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ClientDetailPage;
