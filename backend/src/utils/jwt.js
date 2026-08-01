import jwt from 'jsonwebtoken'

export  function signToken(userId){
    const token=jwt.sign({userId},process.env.JWT_SECRET, { expiresIn: "30d" })

    return token
}