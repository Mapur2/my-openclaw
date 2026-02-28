import 'dotenv/config';
import { run } from './agents.js';
import express from 'express'

const app = express()

const PORT = process.env.PORT || 8000

app.use(express.json());

app.post("/message",async (req,res)=>{
    const userSessionId = req.query.id || null
    const message = req.body.message
    const {messages,sessionId} = await run(message, userSessionId)
    res.status(200).json({
        messages,
        sessionId,
        answer: JSON.parse(messages[messages.length-1].content)?.text_content
    })
})

app.listen(PORT,()=>{
    console.log("Started in ",PORT)
})