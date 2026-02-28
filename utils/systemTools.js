import {execSync} from "node:child_process"
export function executeCommand(cmd = "") {
    try {
        const result = execSync(cmd, { stdio: "pipe" });

        return JSON.stringify({
            success: true,
            output: result.toJSON()
        })

    } catch (error) {
        return JSON.stringify({
            success: false,
            error: error.message,
            stderr: error.stderr?.toString()
        });
    }
}