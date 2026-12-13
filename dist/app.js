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
//
// Helmet keeps every default protection (CSP, HSTS, X-Frame-Options, nosniff,
// referrer-policy, COOP...). Only its `Cross-Origin-Resource-Policy` default of
// `same-origin` is relaxed: this API is meant to be read cross-origin from the
// Next.js client, so CORP must agree with CORS instead of contradicting it.
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));
// CORS is restricted to the configured client origin. The package default is a
// wide-open `*`, which would let any website call this API. `CLIENT_URL`
// already exists in .env and matches the origin the browser runs on, so the
// Next.js client at localhost:3000 keeps full access while every other origin
// receives no Access-Control-Allow-Origin header at all (the browser then
// refuses to expose the response to the caller's script).
const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
app.use(cors({
    origin: [clientUrl],
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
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