import express, {type Request, type Response} from "express";
import {   createBookingFromHold, DEMO_NOTICE, getBooking } from "./reservations.store.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";


export const router = express.Router();
// Only this router is protected. Trains, stations, coaches and schedules stay public.
router.use(authenticateToken);

function bad (res:Response, status:number, message:string, extra:object= {}){
  res.status(status).json({success:false, notice:DEMO_NOTICE, message, ...extra});
}

// The only trusted source of identity: the `sub` claim of the verified JWT.
function getUserId(res:Response): string | null {
  const sub = (res.locals.authUser as { sub?: unknown } | undefined)?.sub;
  if (typeof sub !== "string" || sub.trim() === "") {
    bad(res, 401, "Authenticated user identity is missing or invalid");
    return null;
  }
  return sub;
}

router.post("/",(req:Request, res:Response)=>{
  // Fail closed before touching the store if the verified token has no subject.
  const userId = getUserId(res);
  if (userId === null) return;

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
const result = createBookingFromHold(holdId.trim().toLowerCase(), userId);
if(!result.ok){
  switch(result.error){
    case "not_found": bad(res, 404, "Seat hold not found");
    return;
    case "forbidden": bad(res, 404, "Seat hold not found");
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
  const userId = getUserId(res);
  if (userId === null) return;

  const bookingId= String(req.params.bookingId).trim().toLowerCase();
  if(!/^bkg-[0-9a-f-]{36}$/.test(bookingId)){
    bad(res, 400, "Invalid booking ID format");
    return;
  }
  const booking = getBooking(bookingId);
  // Same 404 for "missing" and "belongs to someone else" avoids leaking existence.
  if(!booking || booking.userId !== userId){
    bad(res, 404, "Booking not found");
    return;
  }
  res.status(200).json({success:true, notice:DEMO_NOTICE, booking});
});





