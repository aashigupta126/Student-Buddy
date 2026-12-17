
// ===================================
// 1. GET HTML ELEMENTS
// ===================================

const debugCodeInput = document.getElementById("debugCode");
const debugLanguageInput = document.getElementById("debugLanguage");
const analyzeCodeBtn = document.getElementById("analyzeCodeBtn");
const debugResult = document.getElementById("debugResult");

const heroStart = document.getElementById("heroStart");
const navStart = document.getElementById("navStart");
const startBtn = document.getElementById("startBtn");

const problemInput = document.getElementById("problem");
const difficultyInput = document.getElementById("difficulty");
const problemTitleInput = document.getElementById("problemTitle");
const platformInput = document.getElementById("platform");

const hintBox = document.getElementById("hintBox");
const status = document.getElementById("status");
const nextBtn = document.getElementById("nextBtn");

const historyMenuBtn = document.getElementById("historyMenuBtn");

const dropdownMenu = document.createElement("div");

dropdownMenu.id = "dropdownMenu";

dropdownMenu.innerHTML = `
    <button id="openHistoryBtn">📚 History</button>
`;

document.querySelector(".navbar").appendChild(dropdownMenu);

historyMenuBtn.addEventListener("click", () => {
    dropdownMenu.classList.toggle("show");
});


// ===================================
// 2. CREATE MENTOR CONTROLS
// ===================================

const previousBtn = document.createElement("button");
previousBtn.textContent = "← Previous Hint";
previousBtn.disabled = true;

nextBtn.parentNode.insertBefore(previousBtn, nextBtn);


// Question area
const questionArea = document.createElement("div");

questionArea.innerHTML = `
    <h3>Ask Your Mentor</h3>
    <div id="chatBox"></div>
    <textarea
        id="questionInput"
        placeholder="Ask anything about this hint..."
        rows="3"
    ></textarea>
    <button id="sendQuestionBtn">Send Question</button>
`;

hintBox.parentNode.appendChild(questionArea);

const chatBox = document.getElementById("chatBox");
const questionInput = document.getElementById("questionInput");
const sendQuestionBtn = document.getElementById("sendQuestionBtn");


// ===================================
// 3. SESSION VARIABLES
// ===================================

let currentProblem = "";
let currentProblemTitle = "";
let currentPlatform = "";

let hintHistory = [];
let currentHintIndex = -1;

let chatHistory = [];

let isLoadingHint = false;
let isSendingQuestion = false;


// ===================================
// 4. LOCAL STORAGE
// ===================================

let savedSessions = [];

try {
    savedSessions = JSON.parse(
        localStorage.getItem("studentBuddySessions") || "[]"
    );

    if (!Array.isArray(savedSessions)) {
        savedSessions = [];
    }
} catch {
    savedSessions = [];
}


let currentSessionId = null;


function saveSession() {

    if (!currentProblem) return;

    const session = {
        id: currentSessionId,
        title: currentProblemTitle,
        problem: currentProblem,
        platform: currentPlatform,
        hints: hintHistory,
        chat: chatHistory,
        updatedAt: new Date().toISOString()
    };

    const index = savedSessions.findIndex(
        item => item.id === currentSessionId
    );

    if (index >= 0) {
        savedSessions[index] = session;
    } else {
        savedSessions.unshift(session);
    }

    try {
        localStorage.setItem(
            "studentBuddySessions",
            JSON.stringify(savedSessions)
        );
    } catch (error) {
        console.error("Unable to save session:", error);
        status.textContent = "Browser storage is full.";
    }
}


// ===================================
// 5. SCROLL
// ===================================

function scrollToWorkspace() {
    document.getElementById("workspace").scrollIntoView({
        behavior: "smooth"
    });
}

heroStart.addEventListener("click", scrollToWorkspace);
navStart.addEventListener("click", scrollToWorkspace);


// ===================================
// 6. UPDATE HINT DISPLAY
// ===================================

function displayHint() {

    if (currentHintIndex < 0) return;

    const hint = hintHistory[currentHintIndex];

    const heading = document.createElement("h3");
    heading.textContent = `Hint ${currentHintIndex + 1}`;

    const content = document.createElement("p");
    content.textContent = hint;

    hintBox.replaceChildren(heading, content);

    previousBtn.disabled = currentHintIndex === 0;

    nextBtn.disabled = isLoadingHint;

    nextBtn.textContent =
        currentHintIndex < hintHistory.length - 1
            ? "Next Saved Hint →"
            : "Get Next Hint →";

    status.textContent =
        `Viewing hint ${currentHintIndex + 1} of ${hintHistory.length}`;
}


// ===================================
// 7. START SOLVING
// ===================================

startBtn.addEventListener("click", function() {

    const problem = problemInput.value.trim();
    const problemTitle = problemTitleInput.value.trim();

    if (!problemTitle) {
        alert("Please enter the problem title!");
        return;
    }

    if (problem.length < 10) {
        alert("Please enter your problem statement first!");
        return;
    }

    currentProblem = problem;
    currentProblemTitle = problemTitle;
    currentPlatform = platformInput.value;

    currentSessionId = Date.now().toString();

    hintHistory = [];
    currentHintIndex = -1;
    chatHistory = [];

    hintBox.textContent =
        "Your problem is ready. Request your first hint.";

    chatBox.replaceChildren();

    nextBtn.disabled = false;
    nextBtn.textContent = "Get First Hint →";

    previousBtn.disabled = true;

    questionInput.value = "";

    status.textContent = "Your learning session has started!";

    saveSession();

});


// ===================================
// 8. GET NEXT HINT
// ===================================

async function getHint() {

    if (!currentProblem || isLoadingHint) return;

    if (currentHintIndex < hintHistory.length - 1) {
        currentHintIndex++;
        displayHint();
        return;
    }

    isLoadingHint = true;

    nextBtn.disabled = true;
    previousBtn.disabled = true;
    nextBtn.textContent = "Thinking...";

    status.textContent = "Preparing your next hint...";

    try {

        const response = await fetch(
            "https://student-buddy-backend-99pr.onrender.com/ask-gemini",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
    problem: currentProblem,
    hintNumber: hintHistory.length + 1,
    previousHints: hintHistory,
    difficulty: difficultyInput.value
})
}
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to generate hint.");
        }

        hintHistory.push(data.reply);

        currentHintIndex = hintHistory.length - 1;

        saveSession();

        displayHint();

    } catch (error) {

        console.error(error);

        status.textContent = "Unable to get a hint. Please try again.";

        nextBtn.textContent = "Try Again →";

        nextBtn.disabled = false;

    } finally {

        isLoadingHint = false;

        previousBtn.disabled = currentHintIndex <= 0;

        if (currentHintIndex >= 0) {
            displayHint();
        }

    }

}


// ===================================
// 9. PREVIOUS HINT
// ===================================

previousBtn.addEventListener("click", () => {
    if (currentHintIndex > 0) {
        currentHintIndex--;
        displayHint();
    }
});

nextBtn.addEventListener("click", () => {
    if (currentHintIndex < hintHistory.length - 1) {
        currentHintIndex++;
        displayHint();
    } else {
        getHint();
    }
});


// ===================================
// 10. DISPLAY CHAT HISTORY
// ===================================

function displayChat() {

    chatBox.replaceChildren();

    chatHistory.forEach(message => {

        const item = document.createElement("p");

        item.textContent =
            (message.role === "user" ? "You: " : "Mentor: ") +
            message.text;

        chatBox.appendChild(item);

    });

}


// ===================================
// 11. ASK FOLLOW-UP QUESTIONS
// ===================================

async function askQuestion() {

    const question = questionInput.value.trim();

    if (
        !question ||
        !currentProblem ||
        isSendingQuestion
    ) return;

    isSendingQuestion = true;

    sendQuestionBtn.disabled = true;
    sendQuestionBtn.textContent = "Thinking...";

    chatHistory.push({
        role: "user",
        text: question
    });

    questionInput.value = "";

    displayChat();

    try {

        const response = await fetch(
            "https://student-buddy-backend-99pr.onrender.com/ask-question",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    problem: currentProblem,
                    question: question,
                    chatHistory: chatHistory.slice(0, -1)
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to answer.");
        }

        chatHistory.push({
            role: "mentor",
            text: data.reply
        });

        saveSession();

        displayChat();

        status.textContent = "Your mentor has replied!";

    } catch (error) {

        console.error(error);

        chatHistory.pop();

        questionInput.value = question;

        displayChat();

        status.textContent = "Could not send your question. Try again.";

    } finally {

        isSendingQuestion = false;

        sendQuestionBtn.disabled = false;
        sendQuestionBtn.textContent = "Send Question";

    }

}

sendQuestionBtn.addEventListener("click", askQuestion);


// ===================================
// 12. LEARNING HISTORY
// ===================================

const historySection = document.createElement("section");

const openHistoryBtn = document.getElementById("openHistoryBtn");

openHistoryBtn.addEventListener("click", () => {
    window.location.href = "history.html";
});


analyzeCodeBtn.addEventListener("click", async () => {

    const code = debugCodeInput.value.trim();

    if (!code) {
        alert("Please paste your code first!");
        return;
    }

    debugResult.innerHTML = "<p>🤖 Analyzing your code...</p>";

analyzeCodeBtn.disabled = true;

try {

    const response = await fetch("https://student-buddy-backend-99pr.onrender.com/debug-code", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            code: code,
            language: debugLanguageInput.value
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Analysis failed.");
    }

    const heading = document.createElement("h3");
heading.textContent = "🤖 AI Code Analysis";

const resultText = document.createElement("p");
resultText.textContent = data.reply;
resultText.style.whiteSpace = "pre-line";

debugResult.replaceChildren(heading, resultText);

} catch (error) {

    console.error("Debugging Error:", error);

    debugResult.innerHTML =
        "<p>Unable to analyze your code. Please try again.</p>";

} finally {

    analyzeCodeBtn.disabled = false;

}

});