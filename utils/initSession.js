import fs from "fs";
import path from "path";
import crypto from "crypto";

export default function initSession() {
    try {
        // Generate unique session ID
        const sessionId = `session-${crypto.randomUUID()}`;

        // Root directory (project root)
        const rootDir = process.cwd();

        // /sessions path in root
        const sessionsDir = path.join(rootDir, "sessions");

        // Create /sessions if it doesn't exist
        if (!fs.existsSync(sessionsDir)) {
            fs.mkdirSync(sessionsDir);
        }

        // Full session file path
        const filePath = path.join(sessionsDir, `${sessionId}.json`);

        // Create session file
        fs.writeFileSync(
            filePath,
            JSON.stringify(
                {
                    id: sessionId,
                    createdAt: new Date().toISOString(),
                    history: []
                },
                null,
                2
            )
        );

        return {
            success: true,
            sessionId,
            filePath
        };

    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}