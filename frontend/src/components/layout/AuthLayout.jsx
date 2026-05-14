import Logo from "../shared/Logo";

const stats = [
  { num: "2.4k", label: "Invoices sent" },
  { num: "98%", label: "Payment rate" },
  { num: "$1.2M", label: "Collected" },
  { num: "14d", label: "Avg. payment" },
];

const AuthLayout = ({ children, panel = "login" }) => {
  const isLogin = panel === "login";

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-xl border border-gray-200 overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-sm">
        {/* Left dark panel */}
        <div className="hidden md:flex flex-col justify-between bg-[#0f1117] p-12">
          <Logo dark />

          <div className="flex flex-col gap-8">
            {isLogin ? (
              <>
                <p className="text-white text-3xl font-light leading-snug tracking-tight">
                  Invoicing that
                  <br />
                  <strong className="font-medium">works as fast</strong>
                  <br />
                  as you do.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="bg-white/5 border border-white/10 rounded-lg p-4"
                    >
                      <p className="text-white font-mono text-xl font-medium">
                        {s.num}
                      </p>
                      <p className="text-white/40 text-xs mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-white text-3xl font-light leading-snug tracking-tight">
                  Get paid faster.
                  <br />
                  <strong className="font-medium">Stay organized.</strong>
                  <br />
                  Look professional.
                </p>
                <ul className="flex flex-col gap-3">
                  {[
                    "Create and send invoices in seconds",
                    "Track payments and due dates",
                    "Professional PDF exports",
                    "Client management built in",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-white/60"
                    >
                      <span className="text-white/30 mt-0.5 shrink-0">—</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <p className="text-white/25 text-xs">
            © 2025 Paymint. All rights reserved.
          </p>
        </div>

        <div className="flex flex-col justify-center p-8 md:p-12">
          <div className="mb-8 md:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
