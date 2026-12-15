import express,{type Request, type  Response} from "express";
import { DEMO_NOTICE, getBooking } from "../reservations/reservations.store.js";
import { createMockPayment, getPayment } from "./payments.store.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";


export const router = express.Router();
// Payments are protected: only the booking owner may pay for a booking.
router.use(authenticateToken);

function bad(res:Response, status:number, message:string, extra:object = {}){
  res.status(status).json({success:false, notice:DEMO_NOTICE, message, ...extra});
}

// The only trusted identity: `sub` of the verified JWT.
function getUserId(res:Response): string | null {
  const sub = (res.locals.authUser as { sub?: unknown } | undefined)?.sub;
  if (typeof sub !== "string" || sub.trim() === "") {
    bad(res, 401, "Authenticated user identity is missing or invalid");
    return null;
  }
  return sub;
}

router.post("/", (req:Request, res:Response)=>{
  const userId = getUserId(res);
  if (userId === null) return;

  const body:unknown = req.body;
  if(typeof body !== "object" || body === null || Array.isArray(body)){
    bad(res,400, "Request body must be a JSON object with bookingId and simulateOutcome");
    return;
  }

  const unknownFields = Object.keys(body).filter((k)=>k !== "bookingId" && k !== "simulateOutcome");
  if(unknownFields.length>0){
    bad(res, 400, "Only bookingId and simulateOutcome are allowed. Never send real payment details", {
      unknownFields,
    });
  return;}
  
  const {bookingId, simulateOutcome}= body as Record<string, unknown>;
  if(typeof bookingId !== "string" || !/^bkg-[0-9a-f-]{36}$/.test(bookingId.trim().toLowerCase())){
    bad(res, 400, "bookingId is required and must be a valid booking ID");
    return;
  }
  if (simulateOutcome !== "success" && simulateOutcome !== "failure") {
    bad(res, 400, 'simulateOutcome is required and must be "success" or "failure"');
    return;
  }

  // Check ownership through the booking. Missing and foreign bookings get the
  // same 404, so this endpoint cannot be used to discover someone else's ID.
  const cleanBookingId = bookingId.trim().toLowerCase();
  const booking = getBooking(cleanBookingId);
  if (!booking || booking.userId !== userId) {
    bad(res, 404, "Booking not found");
    return;
  }

  const result = createMockPayment(cleanBookingId, simulateOutcome);
  if (!result.ok) {
    if (result.error === "booking_not_found") {
      bad(res, 404, "Booking not found");
      return;
    }
    bad(res, 409, "This booking has already been paid", {
      paymentId: result.paymentId,
      ticketId: result.ticketId,
    });
    return;
  }

  // 201 = the mock payment attempt was recorded. Look at payment.status for the outcome.
  const succeeded = result.payment.status === "success";
  res.status(201).json({
    success: true,
    notice: DEMO_NOTICE,
    message: succeeded
      ? "Simulated payment succeeded. Demo ticket issued"
      : "Simulated payment failed. No ticket issued. You may try again",
    payment: result.payment,
    ticket: result.ticket,
  });
});

router.get("/:paymentId", (req:Request, res:Response)=>{
  const userId = getUserId(res);
  if (userId === null) return;

  const paymentId= String (req.params.paymentId).trim().toLowerCase();
  if (!/^pay-[0-9a-f-]{36}$/.test(paymentId)) {
    bad(res, 400, "Invalid payment ID format");
    return;
  }

  const payment = getPayment(paymentId);
  // A payment has no userId of its own: ownership is inherited from its booking.
  const booking = payment ? getBooking(payment.bookingId) : undefined;
  if(!payment || !booking || booking.userId !== userId){
    bad(res, 404, "Payment not found");
    return;
  }

  res.status(200).json({success:true, notice:DEMO_NOTICE, payment});
});