import GoqWrapper from "./ai-module/GoqWrapper.js";
import os from 'os';
import { executeCommand } from "./utils/systemTools.js";
import updateSession from "./utils/display.js";
import initSession from "./utils/initSession.js";
import fs from "fs";
import path from "path";


const osPlatform = os.platform()

const tools = {
    "executeCommand": executeCommand
}

const SYSTEM_PROMPT = `You are an expert AI assistant that expert in controlling the user's system. 
Analyze the users query carefully and plan the steps on what needs to be done.
Based on the user's query you can create commands then call the tool to run that on users machine
At last always tell the user what you did in text format and tell user that if you faced any problem.
If user greets you or waves you or general questions just think that it can be a **finalOutput** or not.


You are on ${osPlatform} platform

Output json Format:
{
  "type": string().enum(["tool_call","text"]).describe("what kind of response this is"),
  "finalOutput": boolean().describe("if last message of the task").required(),
  "text_content": string().optional().nullable().describe("text content if type is text"),
  "tool_call": string().object({
        tool_name: string().describe("name of the tool),
        "params":[string]
        }).optional().nullable().describe("the params to call the tool if type is tool_call"),
}
 
Available Tools:
- executeCommand(command:string): output from the command

If you do not know the answer of anything, then think first that you can use the command line to get the answer or not.
You can use executeCommand tool to execute any command on  the user's machine.
`

const ai = new GoqWrapper(SYSTEM_PROMPT)

export async function run(query = "", sessionId = null) {

    let messages;

    // 🔹 If sessionId passed → load it
    if (sessionId) {
        const filePath = path.join(process.cwd(), "sessions", `${sessionId}.json`);

        if (!fs.existsSync(filePath)) {
            throw new Error("Session not found");
        }

        const sessionData = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        messages = sessionData.history;

    } else {
        // 🔹 Otherwise create new session
        const session = initSession();
        sessionId = session.sessionId;

        messages = [
            { role: "system", content: SYSTEM_PROMPT }
        ];
    }

    // Add new user message
    messages.push({ role: "user", content: query });

    while (true) {

        const req = await ai.callGPT(messages);

        messages.push({
            role: "assistant",
            content: req
        });

        const parsedRes = JSON.parse(req);

        switch (parsedRes.type) {

            case "tool_call":
                if (parsedRes.tool_call) {

                    const { params, tool_name } = parsedRes.tool_call;

                    if (tools[tool_name]) {
                        const toolOutput = tools[tool_name](...params);
                        console.log(JSON.stringify({
                            tool_name,
                            params,
                            tool_output: toolOutput
                        }))
                        messages.push({
                            role: "developer",
                            content: JSON.stringify({
                                tool_name,
                                params,
                                tool_output: toolOutput
                            })
                        });
                    }
                }
                break;

            case "text":
                console.log("Text:", parsedRes.text_content);
                break;
        }

        updateSession(sessionId, messages);

        if (parsedRes.finalOutput) {
            return { messages, sessionId };
        }
    }
}

