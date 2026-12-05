import express from 'express'

export const router = express.Router();

router.get('/', (req, res)=>{
  const from = req.query.from;
  const to = req.query.to;
  const date = req.query.date;

  if(
    typeof from !== 'string'||typeof to !== 'string'||typeof date !== 'string'||!from.trim()||!to.trim()||!date.trim()
  ){
    return res.status(400).json({
      success:false,
      message:'Origin, destination and journey date are required',
    });
    
  };
  return res.status(200).json({
    success:true,
    search:{
      from:from.trim(),
      to:to.trim(),
      date:date.trim(),
    },
  });
});