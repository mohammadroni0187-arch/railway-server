import express, { type Request, type Response } from "express";
import { stations } from "./stations.data.js";

export const router = express.Router();

const notice = "Simulated demonstration data. Not valid for travel.";

router.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    notice,
    count: stations.length,
    stations,
  });
});

router.get("/:stationId", (req: Request, res: Response) => {
  const stationId = String(req.params.stationId).trim().toLowerCase();
  const station = stations.find((s) => s.id === stationId);

  if (!station) {
    res.status(404).json({
      success: false,
      message: "Station not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    notice,
    station,
  });
});