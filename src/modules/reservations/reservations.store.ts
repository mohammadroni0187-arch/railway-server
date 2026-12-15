import { randomUUID } from "node:crypto";
import { Coach, getSeats } from "../coaches/coaches.data.js";




export const DEMO_NOTICE ="DEMO ONLY - NOT VALID FOR TRAVEL.";
export const HOLD_MINUTES =10;
const HOLD_MS = HOLD_MINUTES * 60 *1000;

export interface SeatHold{
  id: string;
  // Owner of the hold. Comes from the verified JWT `sub`, never from the body.
  userId: string;
  trainId: string;
  coachId: string;
  seatIds: string[];
  journeyDate: string; // YYYY-MM-DD
  createdAt: string; // ISO time
  expiresAt: string; // ISO time
  bookingId: string | null; // set once the hold has become a booking
}

export interface Booking{
    id: string;
  holdId: string;
  // Inherited from the hold, which got it from the verified JWT `sub`.
  userId: string;
  trainId: string;
  coachId: string;
  seatIds: string[];
  journeyDate: string;
  // TODO: booking states are not decided yet (SRS F-04). No payment exists yet,
  // so "confirmed" is only a provisional label.
  status: "confirmed";
  createdAt: string;
  paymentStatus: "unpaid" | "paid";
  ticketId:string | null;
}

export type HoldStatus = "active" | "expired" | "booked";
const holds = new Map<string,SeatHold>();
const bookings = new Map<string, Booking>();


export function getHoldStatus(hold:SeatHold, now:number = Date.now()):HoldStatus{
  if(hold.bookingId !== null) return "booked";
  return Date.parse(hold.expiresAt)<=now? "expired" : "active";
}

export function holdView (hold:SeatHold, now:number = Date.now()){
 const secondsRemaining=getHoldStatus(hold, now) === "active"
 ? Math.ceil((Date.parse(hold.expiresAt) - now)/1000) : 0;
 return{...hold , status:getHoldStatus(hold, now), secondsRemaining}; 
}


export interface UnavailableSeat{
  seatId: string;
  reason:"booked" | "held";

}


function findUnavailableSeats(
  coach:Coach,
  seatIds:string[],
  journeyDate: string,
  now: number,
):UnavailableSeat[]{
  const demoBooked = new Set(
    getSeats(coach).filter((seat)=>seat.status === "booked").map((seat)=>seat.id),
  )
  const unavailable : UnavailableSeat[]=[];

  for (const seatId of seatIds){
    const bookedBYdemoData = demoBooked.has(seatId);
    const bookedByBooking = [...bookings.values()].some((b)=>b.journeyDate === journeyDate && b.seatIds.includes(seatId),);

    const heldByActiveHold = [...holds.values()].some((h)=>h.journeyDate === journeyDate && h.seatIds.includes(seatId) && getHoldStatus(h, now)=== "active",);
    if(bookedBYdemoData || bookedByBooking){
      unavailable.push({seatId, reason:"booked"});
    }else if(heldByActiveHold){
      unavailable.push({seatId, reason :"held"});
    }
  }
  return unavailable;
}

export type CreateHoldResult = | {ok:true; hold:SeatHold} | {ok:false; unavailable:UnavailableSeat[]};

export function createHold(
  coach:Coach,
  seatIds:string[],
  journeyDate:string,
  userId:string,
  now : number =Date.now(),
): CreateHoldResult{
  const unavailable = findUnavailableSeats(coach, seatIds, journeyDate, now);
  if(unavailable.length>0)return {ok:false, unavailable};

  const hold:SeatHold ={
    id:`hold-${randomUUID()}`,
    userId,
    trainId:coach.trainId,
    coachId:coach.id,
    seatIds:[...seatIds],
    journeyDate,
    createdAt:new Date(now).toISOString(),
    expiresAt: new Date(now + HOLD_MS).toISOString(),
    bookingId:null,
  };

  holds.set(hold.id, hold);
  return {ok:true, hold};
}


export function getHold(holdId:string):SeatHold | undefined{
  return holds.get(holdId);
}

export type CreateBookingResult= | {ok:true; booking: Booking}|{ok:false ; error:"not_found" |"forbidden" | "expired"| "already_booked" | "conflict"; bookingId? :string};

export function createBookingFromHold(holdId:string, userId:string, now:number = Date.now()): CreateBookingResult{
  const hold = holds.get(holdId);
if(!hold) return {ok :false, error :"not_found"};

// Ownership is checked BEFORE the "already_booked" branch so another user
// cannot learn the bookingId attached to somebody else's hold.
if(hold.userId !== userId) return {ok:false, error:"forbidden"};

const status = getHoldStatus(hold, now);
if(status === "booked" && hold.bookingId){
  return {ok: false, error:"already_booked", bookingId:hold.bookingId};
}
if(status === "expired") return {ok:false, error:"expired"};
const conflict = [...bookings.values()].some((b)=>b.journeyDate === hold.journeyDate && b.seatIds.some((id)=>hold.seatIds.includes(id)),);
if(conflict)return {ok:false, error:"conflict"};

const booking:Booking={
  id: `bkg-${randomUUID()}`,
    holdId: hold.id,
    // Copied from the hold, not from the request body.
    userId: hold.userId,
    trainId: hold.trainId,
    coachId: hold.coachId,
    seatIds: [...hold.seatIds],
    journeyDate: hold.journeyDate,
    status: "confirmed",
    paymentStatus:"unpaid",
    ticketId: null,
    createdAt: new Date(now).toISOString(),
};
bookings.set(booking.id, booking);
hold.bookingId = booking.id;
return{ok:true, booking};
}
export function getBooking(bookingId:string):Booking | undefined{
return bookings.get(bookingId);
}

export function markBookingPaid(bookingId:string, ticketId:string):Booking | undefined{
  const booking= bookings.get(bookingId);
  if(!booking) return undefined;
  booking.paymentStatus = "paid";
  booking.ticketId = ticketId;
  return booking
}
