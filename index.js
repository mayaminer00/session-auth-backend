import express from 'express';
import db from './db/index.js'
import { usersTable ,userSessions} from './db/schema.js';
import { eq } from 'drizzle-orm';
import router from './routes/user.routes.js'
const app=express()

const port=8000

app.use(express.json())
app.use(async function(req,res,next){
     const sessionId = req.headers['session-id'];

    if (!sessionId) {
       return next();
    }
     const [data] = await db
        .select({
         sessionId: userSessions.id,
id: usersTable.id,
userId: userSessions.userId,
name: usersTable.name,
email: usersTable.email,
        })
        .from(userSessions)
        .rightJoin(usersTable, eq(userSessions.userId, usersTable.id))
        .where(eq(userSessions.id, sessionId));

    if (!data) {
       return next();
    }

    req.user=data;
     next();
})

app.get('/',(req,res)=>{
  
return res.json({status:'Success'})
    
})
app.use('/users',router);

app.listen(port,(req,res)=>{
    console.log(`The server is listening on the port ${port}`);
    
})