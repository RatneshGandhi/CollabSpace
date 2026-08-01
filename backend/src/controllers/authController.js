import catchAsync  from '../utils/catchAsync.js'
import { db } from '../db/index.js'
import { eq } from 'drizzle-orm'
import { users } from '../db/schema.js'
import { validateBody} from '../middlewares/validate.js'
import AppError  from '../utils/appError.js'
import bcrypt from 'bcrypt'
import { signToken } from '../utils/jwt.js'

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

  res.status(201).json({
  status: 'success',
  message: 'Registration successful',
  data: {
    user: newUser,
  },
});

})

export  const login=catchAsync(async(req,res)=>{
  const {email,password}=req.validateBody

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if(!user){
    throw new AppError("Incorrect email or password",401)
  }

  const isPasswordCorrect=await bcrypt.compare(password,user.passwordHash)

  if(!isPasswordCorrect){
    throw new AppError("Incorrect email or password",401)
  }

 const token=signToken(user.id)

 const cookieOptions = {
          expires: new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days matches token duration
          ),
          httpOnly: true, // Prevents client-side JS from reading the cookie
          secure: process.env.NODE_ENV === 'production', // Only sent over HTTPS in production
          sameSite: 'lax', // Protects against Cross-Site Request Forgery (CSRF)
        };

        res.cookie('jwt', token, cookieOptions);

  
  res.status(200).json({
  status: 'success',
  message: 'Login successful',
  data: {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  },
});


})

export const logout = (req, res) => {
  res.clearCookie("jwt", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
};