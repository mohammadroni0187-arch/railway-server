import { randomUUID } from "node:crypto";
import { Booking, DEMO_NOTICE, getBooking, markBookingPaid } from "../reservations/reservations.store.js";
import { coaches, getSeats } from "../coaches/coaches.data.js";
import { trains } from "../train/trains.data.js";



export interface Payment{
  id:string;
  bookingId:string;
  method:"mock";
  status:"success" | "failed";
  ticketId:string | null;
  createdAt:string;
}

export interface Ticket{
  id:string;
  bookingId:string;
  paymentId:string;
  trainId:string;
  trainName:string;
  coachId:string;
  coachCode:string;
  seats:{id:string; number:number}[];
  journeyDate:string;
  issuedAt:string;
  notice:string;
}

const payments = new Map<string, Payment>();
const tickets = new Map<string, Ticket>();

export type CreatePaymentResult= | {ok:true; payment:Payment; ticket:Ticket | null} | {ok:false; error: "booking_not_found" | "already_paid"; paymentId? : string; ticketId? :string};

export function createMockPayment(
  bookingId: string,
  outcome: "success" | "failure",
  now: number = Date.now(),
): CreatePaymentResult {
  const booking: Booking | undefined = getBooking(bookingId);
  if (!booking) return { ok: false, error: "booking_not_found" };

  // Only ONE successful payment per booking. Failed attempts may be retried.
  if (booking.paymentStatus === "paid") {
    const earlier = [...payments.values()].find((p) => p.bookingId === bookingId && p.status === "success");
    return { ok: false, error: "already_paid", paymentId: earlier?.id, ticketId: booking.ticketId ?? undefined };
  }

  const createdAt = new Date(now).toISOString();

  if(outcome === "failure"){
    const payment :Payment ={
      id:`pay-${randomUUID()}`,
      bookingId,
      method:"mock",
      status:"failed",
      ticketId:null,
      createdAt,
    };
    payments.set(payment.id, payment);
    return {ok:true , payment, ticket:null};
  }
  const paymentId = `pay-${randomUUID()}`;
  const ticket = issueTicket(booking, paymentId, createdAt);
  const payment :Payment={
    id:paymentId,
    bookingId,
    method:"mock",
    status:"success",
    ticketId:ticket.id,
    createdAt,
  };
  payments.set(payment.id, payment);
  markBookingPaid(booking.id, ticket.id);
  return {ok:true, payment, ticket};
}

function issueTicket (booking:Booking, paymentId:string, issuedAt:string):Ticket{
  const coach = coaches.find((c)=>c.id === booking.coachId);
  const train = trains.find((t)=>t.id === booking.trainId);
  const allSeats = coach? getSeats(coach): [];
  const ticket :Ticket={
    id:`tkt-${randomUUID()}`,
    bookingId:booking.id,
    paymentId,
    trainId:booking.trainId,
    trainName:train?.name ?? "Unknown demo train",
    coachId:booking.coachId,
    coachCode:coach?.code ?? "?",
    seats:booking.seatIds.map((id)=>({
      id,
      number:allSeats.find((s)=>s.id === id)?.number ?? 0,
    })),
    journeyDate:booking.journeyDate,
    issuedAt,
    notice:DEMO_NOTICE,
  };
  tickets.set(ticket.id, ticket);
  return ticket;
}

export function getPayment(paymentId:string):Payment | undefined{
  return payments.get(paymentId);
}

export function getTicket(ticketId:string) : Ticket | undefined{
  return tickets.get(ticketId);
}