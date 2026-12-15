import express, {type Request, type Response} from "express";
import { DEMO_NOTICE, getBooking } from "../reservations/reservations.store.js";
import { getTicket } from "./payments.store.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";


export const router = express.Router();
// Tickets are protected: only the booking owner may read a ticket.
router.use(authenticateToken);

// The only trusted identity: `sub` of the verified JWT.
function getUserId(res:Response): string | null {
  const sub = (res.locals.authUser as { sub?: unknown } | undefined)?.sub;
  if (typeof sub !== "string" || sub.trim() === "") {
    res.status(401).json({
      success: false, notice: DEMO_NOTICE,
      message: "Authenticated user identity is missing or invalid",
    });
    return null;
  }
  return sub;
}

router.get("/:ticketId", (req:Request, res:Response)=>{
  const userId = getUserId(res);
  if (userId === null) return;

  const ticketId = String (req.params.ticketId).trim().toLowerCase();
  if(!/^tkt-[0-9a-f-]{36}$/.test(ticketId)){
    res.status(400).json({
      success:false, notice:DEMO_NOTICE, message:"Invalid ticket ID format"});
      return;
  }
  const ticket = getTicket(ticketId);
  // A ticket has no userId of its own: ownership is inherited from its booking.
  const booking = ticket ? getBooking(ticket.bookingId) : undefined;
  if(!ticket || !booking || booking.userId !== userId){
    res.status(404).json({success:false, notice:DEMO_NOTICE, message:"Ticket not found"});
    return; // stop here: without this, the 200 below would be sent as well
  }
  res.status(200).json({success:true, notice:DEMO_NOTICE, ticket});
});