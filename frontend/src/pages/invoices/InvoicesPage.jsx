import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, FileText, Search } from "lucide-react";
import { useInvoices } from "../../hooks/useInvoices";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import { formatCurrency, formatDate } from "../../lib/utils";

const STATUSES = ["all", "draft", "sent", "paid", "overdue"];

const InvoicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const activeStatus = searchParams.get("status") || "all";

  const { data, isLoading } = useInvoices({
    status: activeStatus === "all" ? undefined : activeStatus,
    page,
    limit: 10,
  });

  const invoices = data?.invoices || [];
  const pagination = data?.pagination;

  const filteredInvoices = search.trim()
    ? invoices.filter(
        (inv) =>
          inv.client?.name.toLowerCase().includes(search.toLowerCase()) ||
          inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()),
      )
    : invoices;

  const handleStatusChange = (status) => {
    setPage(1);
    if (status === "all") {
      searchParams.delete("status");
    } else {
      searchParams.set("status", status);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="flex flex-col gap-5 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-gray-900">Invoices</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {pagination?.total ?? 0} invoice{pagination?.total !== 1 ? "s" : ""}{" "}
            total
          </p>
        </div>
        <Button icon={Plus} as={Link} to="/invoices/new">
          New invoice
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 overflow-x-auto shrink-0">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                activeStatus === s
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client or invoice number..."
            className="w-full h-9 pl-8 pr-3 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:border-gray-400 transition-colors"
          />
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        {isLoading ? (
          <Spinner className="py-16" />
        ) : filteredInvoices.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No invoices found"
            description={
              activeStatus !== "all"
                ? `You have no ${activeStatus} invoices.`
                : "Create your first invoice to get started."
            }
            action={
              <Button icon={Plus} as={Link} to="/invoices/new" size="sm">
                New invoice
              </Button>
            }
          />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    {[
                      "Invoice",
                      "Client",
                      "Amount",
                      "Issue date",
                      "Due date",
                      "Status",
                      "",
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
                  {filteredInvoices.map((inv) => (
                    <tr
                      key={inv._id}
                      className="hover:bg-gray-50 transition-colors group"
                    >
                      <td className="px-5 py-4 text-sm font-mono text-gray-500">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-900">
                          {inv.client?.name}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {inv.client?.email}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-mono text-sm font-medium text-gray-900">
                        {formatCurrency(inv.total)}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {formatDate(inv.issueDate)}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge status={inv.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/invoices/${inv._id}`}
                          className="text-xs text-gray-400 hover:text-gray-700 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-gray-50">
              {filteredInvoices.map((inv) => (
                <Link
                  key={inv._id}
                  to={`/invoices/${inv._id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {inv.client?.name}
                      </p>
                      <Badge status={inv.status} />
                    </div>
                    <p className="text-xs text-gray-400">
                      {inv.invoiceNumber} · Due {formatDate(inv.dueDate)}
                    </p>
                  </div>
                  <p className="font-mono text-sm font-medium text-gray-900 shrink-0 ml-3">
                    {formatCurrency(inv.total)}
                  </p>
                </Link>
              ))}
            </div>

            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  Page {pagination.page} of {pagination.pages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page === pagination.pages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default InvoicesPage;
