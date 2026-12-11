import express, {type Request , type Response} from "express";
import {coaches , getAvailability, getSeats, type Coach} from "./coaches.data.js";


export const router = express.Router();
const notice = "Simulated demonstration data. Not valid for travel.";


export function isValidId(value:string):boolean{
  return /^[a-z0-9-]{1,30}$/i.test(value);
}

export function toCoachSummary (coach:Coach){
  return {
    id: coach.id,
    trainId:coach.trainId,
    code:coach.code,
    classType:coach.classType,
    seats:getAvailability(coach),
  };
}


function loadCoach(req:Request, res:Response):Coach | undefined{
  const coachId = String (req.params.coachId).trim().toLowerCase();

  if(!isValidId(coachId)){
    res.status(400).json({success:false, message:"Invalid coach ID format"});
    return undefined;
  }

const coach = coaches.find((c)=>c.id === coachId);
if(!coach){
  res.status(404).json({success: false, message:"Coach not found"});
  return undefined;
}
return coach;


}


router.get("/:coachId", (req:Request, res:Response)=>{
  const coach = loadCoach(req,res);
  if(!coach)return;
  res.status(200).json({success:true, coach: toCoachSummary(coach)});
});

router.get("/:coachId/seats", (req:Request, res:Response)=>{
  const coach = loadCoach(req,res);
  if(!coach) return;

  const status = req.query.status?.toString().trim().toLowerCase();

if (status !== undefined && status !== "available" && status !== "booked"){
    res.status(400).json({
      success:false,
      message:'Status must be "available" or "booked"',
    });
    return;
  }

  const allSeats = getSeats(coach);
  const seats= status === undefined ? allSeats: allSeats.filter((s)=>s.status === status);

  res.status(200).json({
    success: true,
    notice,
    coachId:coach.id,
    availability:getAvailability(coach),
    count:seats.length,
    seats,
  });

});