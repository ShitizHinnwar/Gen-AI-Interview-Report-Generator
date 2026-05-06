const OpenAI = require("openai");

// Initialize the Groq client with the API key and base URL
const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1", // Groq API base URL
});

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    const prompt = `As a professional mentor, generate a detailed and high-quality interview preparation report for a candidate.

**Candidate Details:**
Resume: ${resume}
Self Description: ${selfDescription}

**Job Details:**
Job Description: ${jobDescription}

**Your Task:**
You MUST call the 'generate_interview_report' tool.
Your response MUST strictly adhere to the provided JSON schema. 
DO NOT add any extra fields.
- 'matchScore' must be an integer between 0 and 100.
- For 'skillGaps', you MUST use the key 'severity' with a value of "low", "medium", or "high".
- For 'preparationPlan', it MUST be an Array of objects, each containing 'day', 'focus', and 'tasks'. Create a plan for at least 5 days.
- For 'technicalQuestions', provide at least 5 relevant questions. For each, provide a detailed 'intention' and a comprehensive, expert-level 'answer'.
- For 'behavioralQuestions', provide at least 5 relevant questions. For each, provide a detailed 'intention' and a comprehensive 'answer' using the STAR method.

Do not output any text other than the function call.`;

    const tools = [
        {
            type: "function",
            function: {
                name: "generate_interview_report",
                description: "Generates a detailed interview preparation report. Strictly follow the JSON schema.",
                parameters: {
                    type: "object",
                    properties: {
                        matchScore: { 
                            type: "number", 
                            description: "An integer score between 0 and 100 indicating how well the candidate's profile matches the job description." 
                        },
                        technicalQuestions: {
                            type: "array",
                            description: "A list of at least 5 technical questions that can be asked in the interview.",
                            items: {
                                type: "object",
                                properties: {
                                    question: { type: "string", description: "The technical question." },
                                    intention: { type: "string", description: "The intention of the interviewer behind asking this question." },
                                    answer: { type: "string", description: "A detailed, expert-level answer to the question." }
                                },
                                required: ["question", "intention", "answer"],
                                additionalProperties: false
                            }
                        },
                        behavioralQuestions: {
                            type: "array",
                            description: "A list of at least 5 behavioral questions that can be asked in the interview.",
                            items: {
                                type: "object",
                                properties: {
                                    question: { type: "string", description: "The behavioral question." },
                                    intention: { type: "string", description: "The intention behind asking this question." },
                                    answer: { type: "string", description: "A detailed answer using a framework like STAR." }
                                },
                                required: ["question", "intention", "answer"],
                                additionalProperties: false
                            }
                        },
                        skillGaps: {
                            type: "array",
                            description: "List of specific skill gaps in the candidate's profile based on the job description.",
                            items: {
                                type: "object",
                                properties: {
                                    skill: { type: "string", description: "The missing skill." },
                                    severity: { type: "string", enum: ["low", "medium", "high"], description: "The severity of the skill gap." }
                                },
                                required: ["skill", "severity"],
                                additionalProperties: false
                            }
                        },
                        preparationPlan: {
                            type: "array",
                            description: "A detailed, day-wise preparation plan for at least 5 days.",
                            items: {
                                type: "object",
                                properties: {
                                    day: { type: "number", description: "The day number (e.g., 1)." },
                                    focus: { type: "string", description: "The main focus of this day." },
                                    tasks: { 
                                        type: "array", 
                                        items: { type: "string" },
                                        description: "A list of specific, actionable tasks."
                                    }
                                },
                                required: ["day", "focus", "tasks"],
                                additionalProperties: false
                            }
                        },
                        title: { 
                            type: "string", 
                            description: "The title of the job for which the report is generated." 
                        }
                    },

                    required: ["matchScore", "technicalQuestions", "behavioralQuestions", "skillGaps", "preparationPlan", "title"],
                    additionalProperties: false
                },
            },
        },
    ];

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "You are an expert career mentor. You MUST strictly adhere to the requested JSON schema and generate the requested number of items for each array. Do not add undocumented properties. Do not change array structures to objects." },
                { role: "user", content: prompt }
            ],
            model: "llama-3.3-70b-versatile",
            tools: tools,
            tool_choice: { type: "function", function: { name: "generate_interview_report" } },
            temperature: 0.1, 
        });

        const toolCall = chatCompletion.choices[0].message.tool_calls[0];
        if (!toolCall || !toolCall.function || !toolCall.function.arguments) {
            throw new Error("The AI model did not return the expected function call with arguments.");
        }

        let rawReport;

        try {
            rawReport = JSON.parse(toolCall.function.arguments);
        } catch (err) {
            console.error("Invalid JSON from AI:", toolCall.function.arguments);
            throw new Error("AI returned malformed JSON");
        }
        
        // Reorder the fields to ensure a consistent and readable output order
        const report = {
            title: rawReport.title,
            matchScore: rawReport.matchScore,
            skillGaps: rawReport.skillGaps,
            preparationPlan: rawReport.preparationPlan,
            technicalQuestions: rawReport.technicalQuestions?.map(q => ({
                question: q.question,
                intention: q.intention,
                answer: q.answer
            })),
            behavioralQuestions: rawReport.behavioralQuestions?.map(q => ({
                question: q.question,
                intention: q.intention,
                answer: q.answer
            }))
        };

        return report;
    } catch (error) {
        console.error("Error calling Groq API:", error);
        throw error;
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription }){

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate a resume PDF for a candidate with the following details:
        Resume: ${resume}
        Self Description: ${selfDescription}
        Job Description: ${jobDescription}
        the response should be a JSON object with a single field
        `
}

module.exports = generateInterviewReport;