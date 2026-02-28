import AI from './AI.js'
import { Groq } from 'groq-sdk';

export default class GoqWrapper extends AI {

    constructor(systemPrompt = "") {
        super(systemPrompt)
        this.apiKey = process.env.API_KEY
        if (!this.apiKey)
            throw new Error("API_KEY not found")

        this.client = new Groq({ apiKey: this.apiKey })

        if (!this.client)
            throw new Error("Client not initialized")
    }
    async callGPT(messages = [
        { role: "system", content: this.SYSTEM_PROMPT },
        { role: "user", content: prompt }
    ],) 
    {
        const stream = await this.client.chat.completions.create({
            messages,
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            max_tokens: 2048,
            stream: true,
            response_format: {
                type: 'json_object'
            }
        });

        let output = "";

        for await (const chunk of stream) {
            const content = chunk.choices?.[0]?.delta?.content;
            if (content) {
                output += content;
            }
        }

        return output;
    }
}