import catchAsync  from '../utils/catchAsync.js'
import { db } from '../db/index.js'
import { eq } from 'drizzle-orm'
import { users } from '../db/schema.js'
import { validateBody} from '../middlewares/validate.js'
import AppError  from '../utils/appError.js'
import bcrypt from 'bcrypt'

export const register = catchAsync(async (req, res, next) => {
  //Taking users data from validateUser response
  const { email, password, name } = req.validateBody;

  //MAtch the email of the user if it is in DB
  const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1)

  //DB check for existing user
  if (existingUser.length > 0) {
        throw new AppError("Email already registered",400)
  }
 
  //Password hashing
  const saltRounds=12
  const hashedPassword=await bcrypt.hash(password,saltRounds)

  //Inserting new user
  const [newUser]=await db.insert(users).values({
    email,
    passwordHash:hashedPassword,
    name,
  }).returning({
    id:users.id,
    name:users.name,
    email:users.email,
    createdAt:users.createdAt
  })

  res.status(200).json({'message':'Registration successful'},newUser)
})