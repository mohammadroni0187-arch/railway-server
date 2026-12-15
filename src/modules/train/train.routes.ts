import express, {type Request, type Response} from 'express';
import {stations} from "../stations/stations.data.js"
import { Train, trains } from './trains.data.js';
import { isValidId, toCoachSummary } from '../coaches/coaches.routes.js';
import { coaches } from '../coaches/coaches.data.js';



export const router = express.Router();

const notice = "Simulated demonstration data. Not valid for travel."
const stationIds = new Set (stations.map((s)=> s.id));
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate (value:string):boolean{
  if(!DATE_PATTERN.test(value))return false;
  const parsed = new Date (`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10)===value;
}
function toSummary(train:Train){
  return{
    id:train.id,
    name:train.name,
    router:train.stops.map((stop)=> stop.stationId),
  };
};


router.get('/', (req:Request, res:Response)=>{
  const {from, to,date }= req.query;
  
  if(from === undefined && to === undefined && date===undefined){
    res.status(200).json({
      success:true,
      notice,
      count:trains.length,
      trains:trains.map(toSummary),
    });
    return;
  }
 
  if(typeof from !=="string"|| typeof to !=="string"|| typeof date !=="string" || !from.trim()|| !to.trim()|| !date.trim()){
    res.status(400).json({
      success:false,
      message:"Origin, destination and journey date are required",
    });
    return;
  }

const fromId= from.trim().toLowerCase();
const toId = to.trim().toLowerCase();
const journeyDate= date.trim();

if(!stationIds.has(fromId)|| !stationIds.has(toId)){
  res.status(400).json({
    success:false,
    message:"Unknown station ID. See GET /api/v1/stations",
  });
  return;
}
  if (fromId === toId) {
    res.status(400).json({
      success: false,
      message: "Origin and destination must be different",
    });
    return;
  }

  if (!isRealDate(journeyDate)) {
    res.status(400).json({
      success: false,
      message: "Journey date must be a real date in YYYY-MM-DD format",
    });
    return;
  }

  // Simulated trains run every day, so the date does not remove any train.
  const results = trains.flatMap((train) => {
    const fromIndex = train.stops.findIndex((s) => s.stationId === fromId);
    const toIndex = train.stops.findIndex((s) => s.stationId === toId);
    const fromStop = train.stops[fromIndex];
    const toStop = train.stops[toIndex];
    if (fromIndex < 0 || toIndex <= fromIndex || !fromStop || !toStop) return [];
    return [
      {
        id: train.id,
        name: train.name,
        departure: fromStop.departure,
        arrival: toStop.arrival,
      },
    ];
  });

  res.status(200).json({
    success: true,
    notice,
    search: { from: fromId, to: toId, date: journeyDate },
    count: results.length,
    trains: results,
  });
});

function findTrain(req: Request): Train | undefined {
  const trainId = String(req.params.trainId).trim().toLowerCase();
  return trains.find((t) => t.id === trainId);
}

// GET /api/v1/trains/:trainId
router.get("/:trainId", (req: Request, res: Response) => {
  const train = findTrain(req);
  if (!train) {
    res.status(404).json({ success: false, message: "Train not found" });
    return;
  }
  res.status(200).json({ success: true, notice, train: toSummary(train) });
});

// GET /api/v1/trains/:trainId/schedule
router.get("/:trainId/schedule", (req: Request, res: Response) => {
  const train = findTrain(req);
  if (!train) {
    res.status(404).json({ success: false, message: "Train not found" });
    return;
  }
  res.status(200).json({
    success: true,
    notice,
    trainId: train.id,
    name: train.name,
    runsOn: "Every day (simulated)",
    stops: train.stops,
  });
});

router.get("/:trainId/coaches", (req:Request, res:Response)=>{
  const trainId= String (req.params.trainId).trim().toLowerCase();

  if(!isValidId(trainId)){
    res.status(400).json({
      success:false, message:"Invalid train ID format"
    });
    return;
  }
  const train = findTrain(req);
  if(!train){
    res.status(404).json({success:false, message:"Train not found"});
    return; // stop here: otherwise a 200 would also be sent
  }
  const trainCoaches = coaches.filter((c)=>c.trainId === train.id);
  res.status(200).json({
    success:true,
    notice,
    trainId:train?.id,
    count:trainCoaches.length,
    coaches:trainCoaches.map(toCoachSummary),
  });

});