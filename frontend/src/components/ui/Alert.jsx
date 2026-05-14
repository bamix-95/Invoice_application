import { AlertCircle, CheckCircle, Info, XCircle, X } from "lucide-react";
import { useState } from "react";

const config = {
  error: {
    icon: XCircle,
    classes: "bg-red-50 border-red-200 text-red-700",
    iconClass: "text-red-500",
  },
  success: {
    icon: CheckCircle,
    classes: "bg-green-50 border-green-200 text-green-700",
    iconClass: "text-green-500",
  },
  info: {
    icon: Info,
    classes: "bg-blue-50 border-blue-200 text-blue-700",
    iconClass: "text-blue-500",
  },
  warning: {
    icon: AlertCircle,
    classes: "bg-yellow-50 border-yellow-200 text-yellow-700",
    iconClass: "text-yellow-500",
  },
};

const Alert = ({ type = "error", message, dismissible = false }) => {
  const [visible, setVisible] = useState(true);
  if (!message || !visible) return null;

  const { icon: Icon, classes, iconClass } = config[type];

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-lg border text-sm ${classes}`}
    >
      <Icon
        size={15}
        className={`shrink-0 mt-0.5 ${iconClass}`}
        aria-hidden="true"
      />
      <p className="flex-1 leading-snug">{message}</p>
      {dismissible && (
        <button
          onClick={() => setVisible(false)}
          className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
          aria-label="Dismiss"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default Alert;
