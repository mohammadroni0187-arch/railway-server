import express,{type Request, type  Response} from "express";
import { DEMO_NOTICE } from "../reservations/reservations.store.js";
import { createMockPayment, getPayment } from "./payments.store.js";


export const router = express.Router();

function bad(res:Response, status:number, message:string, extra:object = {}){
  res.status(status).json({success:false, notice:DEMO_NOTICE, message, ...extra});
}

router.post("/", (req:Request, res:Response)=>{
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

  const result = createMockPayment(bookingId.trim().toLowerCase(), simulateOutcome);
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
  const paymentId= String (req.params.paymentId).trim().toLowerCase();
  if (!/^pay-[0-9a-f-]{36}$/.test(paymentId)) {
    bad(res, 400, "Invalid payment ID format");
    return;
  }

  const payment = getPayment(paymentId);
  if(!payment){
    bad(res, 400, "Payment not found");
    return;
  }

  res.status(200).json({success:true, notice:DEMO_NOTICE, payment});
});