import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { formatCurrency, formatDate } from "../../lib/utils";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    padding: 48,
    backgroundColor: "#ffffff",
    color: "#111827",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 36,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoMark: {
    width: 24,
    height: 24,
    backgroundColor: "#0f1117",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#0f1117",
  },
  invoiceLabel: {
    fontSize: 9,
    color: "#9ca3af",
    textAlign: "right",
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  invoiceNumber: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#0f1117",
    textAlign: "right",
  },
  parties: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
  },
  partyLabel: {
    fontSize: 8,
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  partyName: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#0f1117",
    marginBottom: 2,
  },
  partyDetail: {
    fontSize: 9,
    color: "#6b7280",
    marginBottom: 1,
  },
  datesRow: {
    flexDirection: "row",
    gap: 24,
    marginBottom: 32,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e7eb",
  },
  dateBlock: {},
  dateLabel: {
    fontSize: 8,
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 3,
  },
  dateValue: {
    fontSize: 10,
    color: "#111827",
  },
  table: {
    marginBottom: 24,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 6,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#f3f4f6",
  },
  colDesc: { flex: 3 },
  colQty: { flex: 1, textAlign: "center" },
  colPrice: { flex: 1.5, textAlign: "right" },
  colTotal: { flex: 1.5, textAlign: "right" },
  thText: {
    fontSize: 8,
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  tdText: {
    fontSize: 10,
    color: "#111827",
  },
  tdMuted: {
    fontSize: 9,
    color: "#6b7280",
    marginTop: 1,
  },
  totalsBlock: {
    alignSelf: "flex-end",
    width: 200,
    marginBottom: 32,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  totalLabel: {
    fontSize: 9,
    color: "#6b7280",
  },
  totalValue: {
    fontSize: 9,
    color: "#111827",
  },
  grandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: "#e5e7eb",
    paddingTop: 6,
    marginTop: 4,
  },
  grandLabel: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#0f1117",
  },
  grandValue: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#0f1117",
  },
  notes: {
    borderTopWidth: 0.5,
    borderTopColor: "#e5e7eb",
    paddingTop: 16,
  },
  notesLabel: {
    fontSize: 8,
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  notesText: {
    fontSize: 9,
    color: "#6b7280",
    lineHeight: 1.5,
  },
  footer: {
    position: "absolute",
    bottom: 32,
    left: 48,
    right: 48,
    borderTopWidth: 0.5,
    borderTopColor: "#f3f4f6",
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 8,
    color: "#9ca3af",
  },
});

const InvoicePDF = ({ invoice, user }) => {
  const subtotal = invoice.lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const taxAmount = parseFloat(
    ((subtotal * (invoice.taxRate || 0)) / 100).toFixed(2),
  );
  const total = parseFloat((subtotal + taxAmount).toFixed(2));
  const invoiceNumber = invoice.invoiceNumber || "INV-DRAFT";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark} />
            <Text style={styles.logoText}>Paymint</Text>
          </View>
          <View>
            <Text style={styles.invoiceLabel}>Invoice</Text>
            <Text style={styles.invoiceNumber}>{invoiceNumber}</Text>
          </View>
        </View>

        <View style={styles.parties}>
          <View>
            <Text style={styles.partyLabel}>From</Text>
            <Text style={styles.partyName}>{user?.name || "—"}</Text>
            <Text style={styles.partyDetail}>{user?.email || "—"}</Text>
          </View>
          <View>
            <Text style={styles.partyLabel}>Bill to</Text>
            <Text style={styles.partyName}>{invoice.client?.name || "—"}</Text>
            <Text style={styles.partyDetail}>
              {invoice.client?.email || "—"}
            </Text>
            {invoice.client?.address?.street && (
              <Text style={styles.partyDetail}>
                {invoice.client.address.street}
              </Text>
            )}
            {invoice.client?.address?.city && (
              <Text style={styles.partyDetail}>
                {invoice.client.address.city}
                {invoice.client.address.state
                  ? `, ${invoice.client.address.state}`
                  : ""}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.datesRow}>
          <View style={styles.dateBlock}>
            <Text style={styles.dateLabel}>Issue date</Text>
            <Text style={styles.dateValue}>
              {invoice.issueDate
                ? formatDate(invoice.issueDate)
                : formatDate(new Date())}
            </Text>
          </View>
          <View style={styles.dateBlock}>
            <Text style={styles.dateLabel}>Due date</Text>
            <Text style={styles.dateValue}>
              {invoice.dueDate ? formatDate(invoice.dueDate) : "—"}
            </Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <View style={styles.colDesc}>
              <Text style={styles.thText}>Description</Text>
            </View>
            <View style={styles.colQty}>
              <Text style={styles.thText}>Qty</Text>
            </View>
            <View style={styles.colPrice}>
              <Text style={styles.thText}>Unit price</Text>
            </View>
            <View style={styles.colTotal}>
              <Text style={styles.thText}>Total</Text>
            </View>
          </View>

          {invoice.lineItems.map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <View style={styles.colDesc}>
                <Text style={styles.tdText}>{item.description || "—"}</Text>
              </View>
              <View style={styles.colQty}>
                <Text style={[styles.tdText, { textAlign: "center" }]}>
                  {item.quantity || 0}
                </Text>
              </View>
              <View style={styles.colPrice}>
                <Text style={[styles.tdText, { textAlign: "right" }]}>
                  {formatCurrency(item.unitPrice || 0)}
                </Text>
              </View>
              <View style={styles.colTotal}>
                <Text style={[styles.tdText, { textAlign: "right" }]}>
                  {formatCurrency((item.quantity || 0) * (item.unitPrice || 0))}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.totalsBlock}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax ({invoice.taxRate || 0}%)</Text>
            <Text style={styles.totalValue}>{formatCurrency(taxAmount)}</Text>
          </View>
          <View style={styles.grandRow}>
            <Text style={styles.grandLabel}>Total</Text>
            <Text style={styles.grandValue}>{formatCurrency(total)}</Text>
          </View>
        </View>

        {invoice.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesLabel}>Notes</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        )}

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            Generated by Paymint · {invoiceNumber}
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDF;
