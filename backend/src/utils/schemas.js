import {z} from 'zod'

export const registerSchema=z.object({
    email:z.string().email("Invalid email format"),
    password:z.string().min(8).max(100),
    name:z.string().trim().min(2).max(50)
})

export const loginSchema=z.object({
    email:z.string().email("Invalid email address"),
    password:z.string()
})