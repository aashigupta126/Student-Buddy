const savedSessions = JSON.parse(
    localStorage.getItem("studentBuddySessions") || "[]"
);

savedSessions.sort((a, b) => {
    return new Date(b.updatedAt) - new Date(a.updatedAt);
});

console.log(savedSessions);

console.log(savedSessions.map(session => session.updatedAt));

const historyPageList = document.getElementById("historyPageList");

if (savedSessions.length === 0) {
    historyPageList.innerHTML = `
        <div class="workspace-card">
            <h3>No learning history yet! 📚</h3>
            <p>Start solving your first problem to see your learning journey here.</p>
        </div>
    `;
}

savedSessions.forEach(session => {

    const problemTitle = session.title || "Untitled Problem";
    const card = document.createElement("div");

    card.className = "workspace-card";

    const viewButton = document.createElement("button");

viewButton.className = "primary-button";
viewButton.textContent = "View Learning Details →";

viewButton.addEventListener("click", () => {

    localStorage.setItem(
        "selectedLearningSession",
        JSON.stringify(session)
    );

    window.location.href = "session-details.html";

});

    card.innerHTML = `
        <h3>${problemTitle}</h3>
<p>Platform: ${session.platform}</p>

        <p>${session.problem.substring(0, 120)}...</p>

        <p>🕒 ${new Date(session.updatedAt).toLocaleString()}</p>

        <p>
            💡 ${session.hints.length} Hints
            &nbsp; | &nbsp;
            💬 ${session.chat.length} Messages
        </p>
        

    `;

    card.appendChild(viewButton);

    historyPageList.appendChild(card);

});