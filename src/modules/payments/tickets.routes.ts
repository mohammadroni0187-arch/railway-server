import express, {type Request, type Response} from "express";
import { DEMO_NOTICE } from "../reservations/reservations.store.js";
import { getTicket } from "./payments.store.js";


export const router = express.Router();

router.get("/:ticketId", (req:Request, res:Response)=>{
  const ticketId = String (req.params.ticketId).trim().toLowerCase();
  if(!/^tkt-[0-9a-f-]{36}$/.test(ticketId)){
    res.status(400).json({
      success:false, notice:DEMO_NOTICE, message:"Invalid ticket ID format"});
      return;
  }
  const ticket = getTicket(ticketId);
  if(!ticket){
    res.status(404).json({success:false, notice:DEMO_NOTICE, message:"Ticket not found"})
  }
  res.status(200).json({success:true, notice:DEMO_NOTICE, ticket});
});