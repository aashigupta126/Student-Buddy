require("dotenv").config();

console.log("Gemini API Key loaded:", !!process.env.GEMINI_API_KEY);


const express = require("express");

const cors = require("cors");


const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to Student Buddy!");
});

app.post("/test", (req, res) => {
    console.log(req.body);

    res.json({
        message: "Data received successfully!"
    });
});



app.post("/ask-gemini", async (req, res) => {
    try {
        const {
    problem,
    previousHints = [],
    hintNumber = 1,
    difficulty = "beginner"
} = req.body;

        if (!problem) {
            return res.status(400).json({
                error: "Please provide a problem."
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",

            contents: `
You are Student Buddy, a beginner-friendly DSA mentor.

PROBLEM:
${problem}

HINT NUMBER:
${hintNumber}

PREVIOUS HINTS:
${Array.isArray(previousHints) ? previousHints.join("\n") : ""}

YOUR TEACHING RULES:

1. Give one hint at a time.
2. Use very simple English.
3. ADAPT YOUR TEACHING BASED ON THE STUDENT'S LEVEL:

- Beginner: Use very simple English, real-life analogies,
  and explain basic concepts.

- Intermediate: Use DSA terminology, explain the logic,
  and give smaller conceptual clues.

- Advanced: Focus on algorithmic reasoning,
  optimization, and deeper problem-solving questions.

4. Never assume every student has the same knowledge.
5. Explain unfamiliar technical terms in simple words.
6. Use a small example or analogy when necessary.
7. Never start with greetings or introductions.
8. Never repeat previous hints.
9. Make every new hint progressively more specific.
10. Do not immediately reveal the complete solution.
11. Do not provide code unless explicitly requested.

Return a useful, clear hint without unnecessary conversation.
`
        });

        res.json({
            reply: response.text
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        res.status(500).json({
            error: "Something went wrong with Gemini."
        });
    }
});


app.post("/ask-question", async (req, res) => {
    try {
        const {
            problem,
            question,
            chatHistory = []
        } = req.body;

        if (!problem || !question) {
            return res.status(400).json({
                error: "Problem and question are required."
            });
        }

        const conversation = Array.isArray(chatHistory)
            ? chatHistory.map(item =>
                `${item.role}: ${item.text}`
              ).join("\n")
            : "";

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",

            contents: `
You are Student Buddy, a patient DSA tutor.

CURRENT PROBLEM:
${problem}

PREVIOUS CONVERSATION:
${conversation}

STUDENT'S NEW QUESTION:
${question}

INSTRUCTIONS:

1. Answer the exact question asked.
2. Use simple beginner-friendly English.
3. Explain technical terms before using them.
4. Use small examples where helpful.
5. If the student is confused, explain differently.
6. Remember the context of the current problem.
7. Do not unnecessarily repeat earlier explanations.
8. Do not reveal the complete coding solution unless explicitly requested.

Give a clear and understandable answer.
`
        });

        res.json({
            reply: response.text
        });

    } catch (error) {
        console.error("Question Error:", error);

        res.status(500).json({
            error: "Unable to answer your question."
        });
    }
});


app.post("/debug-code", async (req, res) => {

    try {

        const { code, language } = req.body;

        if (!code) {
            return res.status(400).json({
                error: "Please paste your code first."
            });
        }

        const response = await ai.models.generateContent({

            model: "gemini-3.5-flash-lite",

            contents: `
You are Student Buddy, a professional programming mentor.

Analyze the provided code carefully.

CODE:
${code}

LANGUAGE:
${language}

INSTRUCTIONS:

1. Identify only genuine or strongly suspected issues.
2. Do not invent errors.
- Report an edge case only if it reveals an additional problem not already covered by the main bug.
- Do not list ordinary inputs as edge cases.
- Do not repeat the main logical error under Edge Cases.
- Do not flag valid language behavior as a problem.
- If no additional issue exists, write "No significant edge cases found."
3. Avoid unnecessary explanations and repetition.
4. Do not greet the student.
5. Do not repeat the complete code.
6. Use correct programming terminology.
7. Keep every explanation short and precise.
8. Do not provide corrected code unless explicitly requested.
9. If no issue is found, clearly state that.

FORMAT YOUR RESPONSE EXACTLY LIKE THIS:

• Syntax Errors
  • Finding: ...

• Logical Errors
  • Finding: ...
  • Explanation: ...

• Runtime Errors
  • Finding: ...

• Edge Cases
  • Finding: ...

• Hint
  • ...

FORMATTING RULES:
- Put every bullet point on a separate line.
- Never use # or ## headings.
- Use the • symbol for all bullet points.
- Leave one blank line between sections.
- Do not combine multiple sections into one paragraph.

Keep the entire response concise and technically accurate.
`
        });

        res.json({
            reply: response.text
        });

    } catch (error) {

        console.error("Debugging Error:", error);

        res.status(500).json({
            error: "Unable to analyze your code right now."
        });

    }

});




app.listen(5000, () => {
    console.log("Student Buddy server is running on port 5000");
});
