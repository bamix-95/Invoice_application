import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

const Spinner = ({ size = 20, className = "" }) => {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <Loader2 size={size} className="animate-spin text-gray-400" />
    </div>
  );
};

export default Spinner;
