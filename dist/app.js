import express from "express";
import cors from "cors";
import helmet from "helmet";
import { router as trainRouter } from "./modules/train/train.routes.js";
import { router } from "./modules/auth/auth.routes.js";
import { router as stationsRouter } from "./modules/stations/stations.routes.js";
const app = express();
// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
// Mount auth router
app.use("/api/v1/auth", router);
app.use('/api/v1/trains', trainRouter);
app.use("/api/v1/stations", stationsRouter);
// Health check API
app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Railway Booking API is running!",
    });
});
export default app;
//# sourceMappingURL=app.js.map