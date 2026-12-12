import express from "express";
import cors from "cors";
import helmet from "helmet";
import { router as trainRouter } from "./modules/train/train.routes.js";
import { router } from "./modules/auth/auth.routes.js";
import { router as stationsRouter } from "./modules/stations/stations.routes.js";
import { router as coachesRouter } from "./modules/coaches/coaches.routes.js";
import { router as seatHoldsRouter } from "./modules/reservations/seat-holds.routes.js";
import { router as bookingsRouter } from "./modules/reservations/bookings.routes.js";
import { router as paymentsRouter } from "./modules/payments/payments.routes.js";
import { router as ticketsRouter } from "./modules/payments/tickets.routes.js";
const app = express();
// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
// Mount auth router
app.use("/api/v1/auth", router);
app.use('/api/v1/trains', trainRouter);
app.use("/api/v1/stations", stationsRouter);
app.use("/api/v1/coaches", coachesRouter);
app.use("/api/v1/seat-holds", seatHoldsRouter);
app.use("/api/v1/bookings", bookingsRouter);
// bookings mount-এর নিচে:
app.use("/api/v1/payments", paymentsRouter);
app.use("/api/v1/tickets", ticketsRouter);
// Health check API
app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Railway Booking API is running!",
    });
});
export default app;
//# sourceMappingURL=app.js.map