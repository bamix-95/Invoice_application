import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

const variants = {
  primary: "bg-[#0f1117] text-white hover:opacity-90",
  secondary: "bg-gray-100 text-gray-800 hover:bg-gray-200",
  ghost: "bg-transparent text-gray-600 hover:bg-gray-100",
  danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
};

const sizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  icon: Icon,
  type = "button",
  disabled,
  onClick,
  className = "",
  as,
  to,
}) => {
  const classes = `
    inline-flex items-center justify-center gap-2 font-medium rounded-lg
    active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed
    ${variants[variant]}
    ${sizes[size]}
    ${fullWidth ? "w-full" : ""}
    ${className}
  `;

  const content = (
    <>
      {loading ? (
        <Loader2 size={15} className="animate-spin" />
      ) : Icon ? (
        <Icon size={15} aria-hidden="true" />
      ) : null}
      {children}
    </>
  );

  if (as === Link && to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={classes}
    >
      {content}
    </button>
  );
};

export default Button;
