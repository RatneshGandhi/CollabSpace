import 'dotenv/config'
import { pool,db } from './db/index.js'
import express from 'express'
import cors from 'cors'

const app=express()

app.use(express.json())
app.use(cors())

app.get('/api/v1/health',(req,res)=>{
    res.json({"status":"ok","message":"Server is healthy"})
})

const PORT = process.env.PORT || 5000;

async function startServer(){
try {
    // Query database time to verify connectivity
     const res = await pool.query('SELECT NOW()');
     console.log(`PostgreSQL database connected successfully. Current Time: ${res.rows[0].now}`);

    app.listen(PORT,()=>{
        console.log("Server connected successfully and DB");
        
    })
} catch (error) {
    console.error('Failed to connect to database:', error);
        process.exit(1);
}
}

startServer()

