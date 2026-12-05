import express, { type Request, type Response } from 'express';


export const router = express.Router({ caseSensitive: true, strict: true });

router.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success:true,
    massage:"Auth API is working!"
  })
});
router.get('/:stationId', (req:Request, res:Response)=>{
  res.status(200).json({
    success:true,
    stationId:stationId,
  });
});

router.post('/', (req:Request, res:Response)=>{
  res.status(201).json({
    message:"POST Request",
  });
});

router.put('/', (req:Request, res:Response)=>{
  res.status(200).json({
    message:"PUT Resquest",
  });
});

router.patch('/', (req:Request, res:Response)=>{
  res.status(200).json({
    message:"PATCH Request",
  });
});

router.delete('/',(req:Request, res:Response)=>{
  res.status(200).json({
    message:"DELETE Request"
  });
});



