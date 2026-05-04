import express from 'express'
import db from '../db/index.js'
import { usersTable ,userSessions} from '../db/schema.js';
import { eq } from 'drizzle-orm';
import {randomBytes,createHmac} from 'crypto'
const router=express.Router();

router.patch('/get', async (req, res) => {
   
    const user=req.user;


    if (!user) {
        return res.status(401).json({ error: 'You are not logged in' });
    }
const { name } = req.body;
await db.update(usersTable).set({ name }).where(eq(usersTable.id, user.id))
    return res.json({ status :'success' });
});


router.get('/get', async (req, res) => {
   
    const user=req.user;


    if (!user) {
        return res.status(401).json({ error: 'You are not logged in' });
    }

    return res.json({ user });
});
  //return current logged in user
router.post('/signup',async (req,res)=>{
    const {name,email,password}=req.body;
    const existing_user= await db
    .select({email:usersTable.email})
    .from(usersTable)
    .where((table)=>eq(table.email,email));

    if(existing_user.length>0){
        return res.status(400).json({error:`user with email ${email} already exists`})
    }
const salt= randomBytes(16).toString('hex')
const hashedPassword=createHmac('sha256',salt).update(password).digest('hex')


  const [user] = await db
    .insert(usersTable).values({
        name,
        email,
      password:  hashedPassword ,
      salt
    }).returning({id:usersTable.id})

return res.status(201).json({status:'success',data:{userId:user.id}})
});  //signup
router.post('/login',async (req,res)=>{
     const {email,password}=req.body;
    const existing_user= await db
    .select({
         id: usersTable.id,
        email:usersTable.email,
        salt:usersTable.salt,
        password:usersTable.password

    })
    .from(usersTable)
    .where((table)=>eq(table.email,email));
    if(existing_user.length===0){
        return res.status(404).json({error: `User with email ${email} does not exist`})
    }
const user = existing_user[0];
const salt = user.salt;
const hashedpassword = user.password;
const newHasedPassword=createHmac('sha256',salt).update(password).digest('hex');
if(hashedpassword!=newHasedPassword){
    return res.status(401).json({error:'Wrong password'})
}  



const [session] = await db
.insert(userSessions)
. values({
userId: user.id,
})
.returning({ id: userSessions.id });

return res.json({ status: 'success', sessionId: session.id}) ;
 });
  //sign

export default router;