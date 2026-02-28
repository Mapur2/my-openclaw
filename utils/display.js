import fs from "fs";
import path from "path";

export default function updateSession(sessionId, messages) {
    try {
        const rootDir = process.cwd();
        const filePath = path.join(rootDir, "sessions", `${sessionId}.json`);

        if (!fs.existsSync(filePath)) {
            throw new Error("Session file not found");
        }

        const sessionData = JSON.parse(fs.readFileSync(filePath, "utf-8"));

        // Replace history with messages
        sessionData.history = messages;

        fs.writeFileSync(
            filePath,
            JSON.stringify(sessionData, null, 2)
        );

        return {
            success: true
        };

    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}