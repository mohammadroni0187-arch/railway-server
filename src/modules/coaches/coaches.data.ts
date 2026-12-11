export interface Coach{
  id:string;
  trainId:string;
  code:string;
  classType:"economy"|"business";
  totalSeats:number;
  bookedSeatNumbers: readonly number[];
}

export interface Seat {
  id: string;
  coachId:string;
  number:number;
  status:"available" | "booked";
}

export const coaches:readonly Coach[] = [
   { id: "t101-a", trainId: "t101", code: "A", classType: "economy", totalSeats: 12, bookedSeatNumbers: [1, 2, 7] },
  { id: "t101-b", trainId: "t101", code: "B", classType: "business", totalSeats: 8, bookedSeatNumbers: [4] },
  { id: "t102-a", trainId: "t102", code: "A", classType: "economy", totalSeats: 12, bookedSeatNumbers: [3, 4, 5, 6] },
  { id: "t102-b", trainId: "t102", code: "B", classType: "business", totalSeats: 8, bookedSeatNumbers: [] },
  { id: "t103-a", trainId: "t103", code: "A", classType: "economy", totalSeats: 12, bookedSeatNumbers: [12] },
  { id: "t103-b", trainId: "t103", code: "B", classType: "business", totalSeats: 8, bookedSeatNumbers: [1, 2, 3, 4, 5, 6, 7, 8] },
  { id: "t104-a", trainId: "t104", code: "A", classType: "economy", totalSeats: 12, bookedSeatNumbers: [2, 9] },
  { id: "t104-b", trainId: "t104", code: "B", classType: "business", totalSeats: 8, bookedSeatNumbers: [5, 6] },
  { id: "t105-a", trainId: "t105", code: "A", classType: "economy", totalSeats: 12, bookedSeatNumbers: [] },
  { id: "t105-b", trainId: "t105", code: "B", classType: "business", totalSeats: 8, bookedSeatNumbers: [8] },
  { id: "t106-a", trainId: "t106", code: "A", classType: "economy", totalSeats: 12, bookedSeatNumbers: [6, 7, 8] },
  { id: "t106-b", trainId: "t106", code: "B", classType: "business", totalSeats: 8, bookedSeatNumbers: [1] },
  { id: "t107-a", trainId: "t107", code: "A", classType: "economy", totalSeats: 12, bookedSeatNumbers: [10, 11] },
  { id: "t107-b", trainId: "t107", code: "B", classType: "business", totalSeats: 8, bookedSeatNumbers: [2, 3] },
]


export function getSeats (coach:Coach):Seat[]{
  const seats:Seat[]= [];
  for (let number =1 ; number<= coach.totalSeats; number++){
    seats.push({
      id:`${coach.id}-s${number}`,
      coachId:coach.id,
      number,
      status:coach.bookedSeatNumbers.includes(number) ? "booked" :"available",
    });
  }
  return seats;
}

export function getAvailability(coach:Coach){
  const booked = coach.bookedSeatNumbers.length;
  return{
    total:coach.totalSeats,
    available:coach.totalSeats - booked,
    booked,
  };
}