import { registerSchema } from "../utils/schemas.js";

export const validateBody=(schema)=>(req,res,next)=>{
    
    const result=schema.safeParse(req.body)

    if(!result.success){
        // Collect Zod formatting errors and return them to the client
        return res.status(400).json({
          status: 'error',
          errors: result.error.flatten().fieldErrors,
        });
    }
    req.validateBody=result.data
    next()
}