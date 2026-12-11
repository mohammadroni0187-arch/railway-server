import express, {type Request, type Response} from "express";
import {   createBookingFromHold, DEMO_NOTICE, getBooking } from "./reservations.store.js";


export const router = express.Router();
function bad (res:Response, status:number, message:string, extra:object= {}){
  res.status(status).json({success:false, notice:DEMO_NOTICE, message, ...extra});
}

router.post("/",(req:Request, res:Response)=>{
  const body:unknown = req.body;
  if(typeof body !== "object" || body===null || Array.isArray(body)){
    bad(res, 400, "Request body must be a JSON object with holdId");
    return;
  }

  const {holdId}= body as Record<string, unknown>;
  if(typeof holdId !=="string" || !/^hold-[0-9a-f-]{36}$/.test(holdId.trim().toLowerCase())){
    bad (res, 400, "holdId is required and must be a valid hold ID");
    return;
  }
const result = createBookingFromHold(holdId.trim().toLowerCase());
if(!result.ok){
  switch(result.error){
    case "not_found": bad(res, 404, "Seat hold not found");
    return;
    case "expired" :bad(res, 410, "This seat hold has expired. Please hold the seats again");
    return;
    case "already_booked": bad(res, 409, "This hold has already been used for a booking", {bookingId:result.bookingId});
    return;

    case "conflict": bad(res,409 , "One of The seats is already booked");
    return;
  }
}

res.status(201).json({
  success:true,
  notice:DEMO_NOTICE,
  message:"Demo booking created",
  booking:result.booking,
});
});
router.get("/:bookingId", (req:Request, res:Response)=>{
  const bookingId= String(req.params.bookingId).trim().toLowerCase();
  if(!/^bkg-[0-9a-f-]{36}$/.test(bookingId)){
    bad(res, 400, "Invalid booking ID format");
    return;
  }
  const booking = getBooking(bookingId);
  if(!booking){
    bad(res, 404, "Booking not found");
    return;
  }
  res.status(200).json({success:true, notice:DEMO_NOTICE, booking});
});





