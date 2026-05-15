import { FileText, Users, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useInvoiceStats, useInvoices } from "../../hooks/useInvoices";
import useAuthStore from "../../store/authStore";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { formatCurrency, formatDate } from "../../lib/utils";

const StatCard = ({ label, value, sub, subType = "neutral" }) => {
  const subColors = {
    up: "bg-green-50 text-green-700",
    down: "bg-red-50 text-red-600",
    neutral: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <p className="text-xs text-gray-500 mb-2">{label}</p>
      <p className="font-mono text-2xl font-medium text-gray-900 tracking-tight">
        {value}
      </p>
      {sub && (
        <span
          className={`inline-flex items-center mt-2 text-xs px-2 py-0.5 rounded-md font-medium ${subColors[subType]}`}
        >
          {sub}
        </span>
      )}
    </div>
  );
};

const BreakdownBar = ({ label, percent, colorClass }) => (
  <div className="flex items-center gap-3">
    <span className="text-xs text-gray-500 w-14 shrink-0">{label}</span>
    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${colorClass}`}
        style={{ width: `${percent}%` }}
      />
    </div>
    <span className="font-mono text-xs text-gray-400 w-8 text-right shrink-0">
      {percent}%
    </span>
  </div>
);

const DashboardPage = () => {
  const user = useAuthStore((state) => state.user);
  const { data: stats, isLoading: statsLoading } = useInvoiceStats();
  const { data, isLoading: invoicesLoading } = useInvoices({ limit: 5 });

  const recentInvoices = data?.invoices || [];

  const getBreakdown = () => {
    if (!stats || stats.total === 0) return [];
    return [
      {
        label: "Paid",
        percent: Math.round((stats.paid / stats.total) * 100),
        colorClass: "bg-green-500",
      },
      {
        label: "Sent",
        percent: Math.round((stats.sent / stats.total) * 100),
        colorClass: "bg-blue-500",
      },
      {
        label: "Draft",
        percent: Math.round((stats.draft / stats.total) * 100),
        colorClass: "bg-gray-400",
      },
      {
        label: "Overdue",
        percent: Math.round((stats.overdue / stats.total) * 100),
        colorClass: "bg-red-400",
      },
    ];
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-base font-medium text-gray-900">
          {greeting()}, {user?.name?.split(" ")[0]} 👋
        </h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Here's what's happening with your invoices today.
        </p>
      </div>

      {/* Stat cards */}
      {statsLoading ? (
        <Spinner className="py-10" />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total invoiced"
            value={formatCurrency(stats?.totalAmount || 0)}
            sub={`${stats?.total || 0} invoices`}
            subType="neutral"
          />
          <StatCard
            label="Amount paid"
            value={formatCurrency(stats?.paidAmount || 0)}
            sub={`${stats?.paid || 0} paid`}
            subType="up"
          />
          <StatCard
            label="Overdue"
            value={formatCurrency(stats?.overdueAmount || 0)}
            sub={`${stats?.overdue || 0} invoices`}
            subType={stats?.overdue > 0 ? "down" : "neutral"}
          />
          <StatCard
            label="Outstanding"
            value={formatCurrency(
              (stats?.totalAmount || 0) -
                (stats?.paidAmount || 0) -
                (stats?.overdueAmount || 0),
            )}
            sub={`${stats?.sent || 0} sent`}
            subType="neutral"
          />
        </div>
      )}

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent invoices */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-900">
              Recent invoices
            </h3>
            <Link
              to="/invoices"
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              View all →
            </Link>
          </div>

          {invoicesLoading ? (
            <Spinner className="py-8" />
          ) : recentInvoices.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No invoices yet"
              description="Create your first invoice to get started."
              action={
                <Link
                  to="/invoices/new"
                  className="text-xs font-medium text-gray-900 underline underline-offset-2"
                >
                  Create invoice
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col divide-y divide-gray-50">
              {recentInvoices.map((inv) => (
                <Link
                  key={inv._id}
                  to={`/invoices/${inv._id}`}
                  className="flex items-center justify-between py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {inv.client?.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {inv.invoiceNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right hidden sm:block">
                      <p className="font-mono text-sm font-medium text-gray-900">
                        {formatCurrency(inv.total)}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatDate(inv.dueDate)}
                      </p>
                    </div>
                    <Badge status={inv.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Breakdown + Quick actions */}
        <div className="flex flex-col gap-4">
          {/* Invoice breakdown */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-900">
                Invoice breakdown
              </h3>
              <span className="text-xs text-gray-400">
                {stats?.total || 0} total
              </span>
            </div>

            {statsLoading ? (
              <Spinner className="py-6" />
            ) : stats?.total === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">
                No data yet
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {getBreakdown().map((b) => (
                  <BreakdownBar key={b.label} {...b} />
                ))}
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-900 mb-4">
              Quick actions
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  to: "/invoices/new",
                  icon: FileText,
                  label: "New invoice",
                },
                {
                  to: "/clients",
                  icon: Users,
                  label: "Clients",
                },
                {
                  to: "/invoices?status=overdue",
                  icon: AlertCircle,
                  label: "Overdue",
                },
              ].map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors text-center"
                >
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                    <Icon
                      size={15}
                      className="text-gray-600"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-xs text-gray-600 font-medium leading-tight">
                    {label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
