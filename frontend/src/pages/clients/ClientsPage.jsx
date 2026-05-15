import { useState } from "react";
import { Plus, Users, Search, Mail, Phone } from "lucide-react";
import { useClients } from "../../hooks/useClients";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import { useCreateClient } from "../../hooks/useClients";
import { Link } from "react-router-dom";

const CreateClientModal = ({ open, onClose }) => {
  const { mutate: createClient, isPending, error, reset } = useCreateClient();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: { street: "", city: "", state: "" },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      const key = name.split(".")[1];
      setForm((p) => ({ ...p, address: { ...p.address, [key]: value } }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createClient(form, {
      onSuccess: () => {
        onClose();
        reset();
        setForm({
          name: "",
          email: "",
          phone: "",
          address: { street: "", city: "", state: "" },
        });
      },
    });
  };

  const fieldErrors = error?.response?.data?.errors;
  const globalError = error?.response?.data?.message;

  return (
    <Modal open={open} onClose={onClose} title="New client" size="md">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {globalError && <Alert type="error" message={globalError} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Full name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Dangote Group"
            error={fieldErrors?.find((e) => e.path[0] === "name")?.message}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="billing@company.com"
            error={fieldErrors?.find((e) => e.path[0] === "email")?.message}
            required
          />
        </div>

        <Input
          label="Phone"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="+234 800 000 0000"
        />

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
            Address
          </p>
          <div className="flex flex-col gap-2">
            <Input
              label="Street"
              name="address.street"
              value={form.address.street}
              onChange={handleChange}
              placeholder="123 Broad Street"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="City"
                name="address.city"
                value={form.address.city}
                onChange={handleChange}
                placeholder="Lagos"
              />
              <Input
                label="State"
                name="address.state"
                value={form.address.state}
                onChange={handleChange}
                placeholder="Lagos State"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-1">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={isPending}>
            Create client
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const ClientCard = ({ client }) => {
  const initials = client.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Link
      to={`/clients/${client._id}`}
      className="bg-white border border-gray-100 rounded-xl p-5 hover:border-gray-200 hover:shadow-sm transition-all flex flex-col gap-4 group"
    >
      {/* Avatar + name */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
          <span className="text-sm font-medium text-gray-600">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate group-hover:text-gray-700 transition-colors">
            {client.name}
          </p>
          {client.address?.city && (
            <p className="text-xs text-gray-400 mt-0.5 truncate">
              {client.address.city}
              {client.address.state ? `, ${client.address.state}` : ""}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Mail
            size={11}
            className="shrink-0 text-gray-400"
            aria-hidden="true"
          />
          <span className="truncate">{client.email}</span>
        </div>
        {client.phone && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Phone
              size={11}
              className="shrink-0 text-gray-400"
              aria-hidden="true"
            />
            <span>{client.phone}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-gray-50">
        <span className="text-xs text-gray-400">View details →</span>
      </div>
    </Link>
  );
};

const ClientsPage = () => {
  const [createModal, setCreateModal] = useState(false);
  const [search, setSearch] = useState("");
  const { data: clients = [], isLoading } = useClients();

  const filtered = search.trim()
    ? clients.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase()),
      )
    : clients;

  return (
    <div className="flex flex-col gap-5 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-gray-900">Clients</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {clients.length} client{clients.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button icon={Plus} onClick={() => setCreateModal(true)}>
          New client
        </Button>
      </div>

      {/* Search */}
      {clients.length > 0 && (
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name or email..."
            className="w-full h-9 pl-8 pr-3 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:border-gray-400 transition-colors"
          />
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <Spinner className="py-16" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={search ? "No clients found" : "No clients yet"}
          description={
            search
              ? "Try a different name or email."
              : "Add your first client to start creating invoices."
          }
          action={
            !search && (
              <Button
                icon={Plus}
                size="sm"
                onClick={() => setCreateModal(true)}
              >
                New client
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((client) => (
            <ClientCard key={client._id} client={client} />
          ))}
        </div>
      )}

      <CreateClientModal
        open={createModal}
        onClose={() => setCreateModal(false)}
      />
    </div>
  );
};

export default ClientsPage;
