import express from 'express'
import { register } from '../controllers/authController.js'
import { registerSchema } from '../utils/schemas.js'
import { validateUser } from '../middlewares/validate.js'

const router=express.Router()

router.post("/register",validateUser(registerSchema),register)

export default router