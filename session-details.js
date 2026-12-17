const session = JSON.parse(
    localStorage.getItem("selectedLearningSession")
);

const sessionDetails = document.getElementById("sessionDetails");

console.log(session);

console.log("CHAT DATA:", session.chat);


sessionDetails.innerHTML = `
    <div class="workspace-card">
        <h2>${session.title || "Untitled Problem"}</h2>
<h3>Platform: ${session.platform}</h3>
        <p>${session.problem}</p>

        <h3>💡 Hints Given</h3>

        ${session.hints.map((hint, index) => `
            <div class="workspace-card">
                <h4>Hint ${index + 1}</h4>
                <p>${hint}</p>
            </div>
        `).join("")}

        <h3>💬 Mentor Conversation</h3>

        ${session.chat.map((message, index) => `
    <div class="workspace-card">
        <h4>${message.role === "user" ? "You" : "Mentor"}</h4>
        <p>${message.text}</p>
    </div>
`).join("")}

    </div>
`;