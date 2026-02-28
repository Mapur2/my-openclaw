export default class AI {

    SYSTEM_PROMPT = `
            You are a intelligent assistant. Your task is to call the functions and give output to the user as told
    `
    constructor(SYSTEM_PROMPT="") {
        this.SYSTEM_PROMPT = SYSTEM_PROMPT
    }
    async callGPT() {
        throw new Error("Method callGPT() not implemented")
    }
}

