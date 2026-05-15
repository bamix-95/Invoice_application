import { PDFViewer, BlobProvider } from "@react-pdf/renderer";
import { Download } from "lucide-react";
import InvoicePDF from "./InvoicePDF";
import Button from "../ui/Button";

const LivePreview = ({ invoice, user }) => {
  const fileName = `${invoice.invoiceNumber || "invoice"}-${
    invoice.client?.name?.replace(/\s+/g, "-").toLowerCase() || "draft"
  }.pdf`;

  return (
    <div className="flex flex-col h-full bg-white border border-gray-100 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">
            Live preview
          </span>
          <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-md font-medium">
            PDF ready
          </span>
        </div>

        <BlobProvider document={<InvoicePDF invoice={invoice} user={user} />}>
          {({ blob, loading }) => (
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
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
              {loading ? "Generating..." : "Download"}
            </Button>
          )}
        </BlobProvider>
      </div>

      <div className="flex-1 min-h-0">
        <PDFViewer
          width="100%"
          height="100%"
          showToolbar={false}
          className="border-none"
        >
          <InvoicePDF invoice={invoice} user={user} />
        </PDFViewer>
      </div>
    </div>
  );
};

export default LivePreview;
