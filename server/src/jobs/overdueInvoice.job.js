import cron from "node-cron";
import Invoice from "../models/invoice.model.js";
import logger from "../config/logger.config.js";

const overdueInvoiceJob = () => {
  cron.schedule("0 0 * * *", async () => {
    logger.info("Running overdue invoice check...");

    try {
      const result = await Invoice.updateMany(
        {
          status: "sent",
          dueDate: { $lt: new Date() },
        },
        { $set: { status: "overdue" } },
      );

      logger.info(
        `Overdue check complete — ${result.modifiedCount} invoice(s) marked overdue`,
      );
    } catch (error) {
      logger.error(`Overdue invoice job failed: ${error.message}`);
    }
  });
};

export default overdueInvoiceJob;
