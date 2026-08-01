import express from 'express'
import { login, register,logout } from '../controllers/authController.js'
import { loginSchema, registerSchema } from '../utils/schemas.js'
import { validateBody } from '../middlewares/validate.js'

const router=express.Router()

router.post("/register",validateBody(registerSchema),register)

router.post('/login',validateBody(loginSchema),login)

router.post('/logout',logout)

export default router