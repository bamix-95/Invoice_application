const Logo = ({ dark = false }) => {
  const bg = dark ? "#ffffff" : "#0f1117";
  const fg = dark ? "#0f1117" : "#ffffff";

  return (
    <div className="flex items-center gap-2.5">
      <div
        className="w-8 h-8 rounded-md flex items-center justify-center shrink-0"
        style={{ background: bg }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <rect x="2" y="2" width="6" height="7" rx="1" fill={fg} />
          <rect x="10" y="2" width="6" height="4" rx="1" fill={fg} />
          <rect x="10" y="8" width="6" height="8" rx="1" fill={fg} />
          <rect x="2" y="11" width="6" height="5" rx="1" fill={fg} />
        </svg>
      </div>
      <span
        className="font-medium text-base tracking-tight"
        style={{ color: bg }}
      >
        Paymint
      </span>
    </div>
  );
};

export default Logo;
