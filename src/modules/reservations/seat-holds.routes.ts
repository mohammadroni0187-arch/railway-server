import express , {type Request, type Response} from "express";
import { createHold, DEMO_NOTICE, getHold, HOLD_MINUTES, holdView } from "./reservations.store.js";
import { isValidId } from "../coaches/coaches.routes.js";
import { coaches, getSeats } from "../coaches/coaches.data.js";



export const router = express.Router()
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value :string): boolean {
  if(!DATE_PATTERN.test(value)) return false;
  const parsed = new Date (`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === value;
}

function bad(res:Response, status:number, message:string ,extra:object ={}){
  res.status(status).json({success:false, notice: DEMO_NOTICE, message, ...extra});
}

router.post("/", (req:Request, res:Response)=>{
  const body:unknown = req.body;
  if(typeof body !== "object" || body === null || Array.isArray(body)){
    bad(res, 400, "Request body must be a JSON object with coachId, seatIds and journeyDate");
    return;
  }

  const {coachId, seatIds, journeyDate} = body as Record<string, unknown>;

  if(typeof coachId !== "string" || !isValidId(coachId.trim())){
    bad(res, 400, "coachId is required and must be a valid ID");
    return;
  }
  const coach = coaches.find((c)=>c.id === coachId.trim().toLowerCase());
  if(!coach){
    bad(res, 404 , "Coach not found");
    return;
  }

  if(!Array.isArray(seatIds)|| seatIds.length===0){
    bad(res, 400, "seatIds must be a non-empty array of seat IDs");
    return;
  }

  if(!seatIds.every((id)=> typeof id === "string" && isValidId(id.trim()))){
    bad(res, 400, "Every seat ID must be a valid ID string");
    return;
  }
  const cleanSeatIds = (seatIds as string[]).map((id) => id.trim().toLowerCase());
  if (new Set(cleanSeatIds).size !== cleanSeatIds.length) {
    bad(res, 400, "seatIds must not contain the same seat twice");
    return;
  }
  const coachSeatIds = new Set(getSeats(coach).map((s) => s.id));
  const unknownSeats = cleanSeatIds.filter((id) => !coachSeatIds.has(id));
  if (unknownSeats.length > 0) {
    bad(res, 404, `Seat not found in coach ${coach.id}`, { unknownSeats });
    return;
  }

  // 3. journeyDate
  if (typeof journeyDate !== "string" || !isRealDate(journeyDate.trim())) {
    bad(res, 400, "journeyDate is required and must be a real date in YYYY-MM-DD format");
    return;
  }

  // 4. create the hold (all seats or none)
  const result = createHold(coach, cleanSeatIds, journeyDate.trim());
  if (!result.ok) {
    bad(res, 409, "Some seats are not available for this journey date", {
      unavailableSeats: result.unavailable,
    });
    return;
  }

  res.status(201).json({
    success: true,
    notice: DEMO_NOTICE,
    message: `Seats held for ${HOLD_MINUTES} minutes`,
    hold: holdView(result.hold),
  });
});

// GET /api/v1/seat-holds/:holdId
router.get("/:holdId", (req: Request, res: Response) => {
  const holdId = String(req.params.holdId).trim().toLowerCase();
  if (!/^hold-[0-9a-f-]{36}$/.test(holdId)) {
    bad(res, 400, "Invalid hold ID format");
    return;
  }
  const hold = getHold(holdId);
  if (!hold) {
    bad(res, 404, "Seat hold not found");
    return;
  }
  res.status(200).json({ success: true, notice: DEMO_NOTICE, hold: holdView(hold) });
})