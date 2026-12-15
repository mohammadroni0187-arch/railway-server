import express , {type Request, type Response} from "express";
import { createHold, DEMO_NOTICE, getHold, HOLD_MINUTES, holdView } from "./reservations.store.js";
import { isValidId } from "../coaches/coaches.routes.js";
import { coaches, getSeats } from "../coaches/coaches.data.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";



export const router = express.Router()
// Only this router is protected. Trains, stations, coaches and schedules stay public.
router.use(authenticateToken);

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value :string): boolean {
  if(!DATE_PATTERN.test(value)) return false;
  const parsed = new Date (`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === value;
}

function bad(res:Response, status:number, message:string ,extra:object ={}){
  res.status(status).json({success:false, notice: DEMO_NOTICE, message, ...extra});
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

router.post("/", (req:Request, res:Response)=>{
  // Fail closed before touching the store if the verified token has no subject.
  const userId = getUserId(res);
  if (userId === null) return;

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

  // 4. create the hold (all seats or none), owned by the verified JWT subject
  const result = createHold(coach, cleanSeatIds, journeyDate.trim(), userId);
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
  const userId = getUserId(res);
  if (userId === null) return;

  const holdId = String(req.params.holdId).trim().toLowerCase();
  if (!/^hold-[0-9a-f-]{36}$/.test(holdId)) {
    bad(res, 400, "Invalid hold ID format");
    return;
  }
  const hold = getHold(holdId);
  // Same 404 for "missing" and "belongs to someone else" avoids leaking existence.
  if (!hold || hold.userId !== userId) {
    bad(res, 404, "Seat hold not found");
    return;
  }
  res.status(200).json({ success: true, notice: DEMO_NOTICE, hold: holdView(hold) });
})