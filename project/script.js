// Runs on index.html load
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("mistake-count")) {
        loadDashboardData();
    }
});

async function loadDashboardData() {
    try {
        const response = await fetch('/api/mistakes');
        const data = await response.json();

        document.getElementById("mistake-count").innerText = data.mistakes.length;

        const listDiv = document.getElementById("mistakes-list");
        if (data.mistakes.length === 0) {
            listDiv.innerHTML = "<p>No active mistakes! Great job! 🎉</p>";
        } else {
            listDiv.innerHTML = data.mistakes.map(m => `
                <div class="mistake-item">
                    <p><strong>Q:</strong> ${m.question}</p>
                    <p><small style="color: red;">Your past mistake index: ${m.userChoice}</small></p>
                </div>
            `).join('');
        }
    } catch (err) {
        console.error("Error loading dashboard:", err);
    }
}

function startTest() {
    window.location.href = 'quiz.html';
}

// Quiz-specific logic (If on quiz.html)
let currentQuestions = [];
let currentIndex = 0;
let userResults = [];

if (window.location.pathname.includes("quiz.html")) {
    fetchQuizQuestions();
}

async function fetchQuizQuestions() {
    const res = await fetch('/api/get-test');
    const data = await res.json();
    currentQuestions = data.questions;
    renderQuestion();
}

function renderQuestion() {
    const container = document.getElementById("quiz-container");
    if (currentIndex >= currentQuestions.length) {
        submitTestResults();
        return;
    }

    const q = currentQuestions[currentIndex];
    container.innerHTML = `
        <p><strong>Question ${currentIndex + 1} of ${currentQuestions.length}</strong></p>
        <p>${q.question}</p>
        <div class="options">
            ${q.options.map((opt, idx) => `
                <label class="option-label">
                    <input type="radio" name="answer" value="${idx}"> ${opt}
                </label><br>
            `).join('')}
        </div>
    `;
    document.getElementById("next-btn").style.display = "block";
}

function nextQuestion() {
    const selected = document.querySelector('input[name="answer"]:checked');
    if (!selected) {
        alert("Please select an option!");
        return;
    }

    const userChoice = parseInt(selected.value);
    const q = currentQuestions[currentIndex];
    const isCorrect = (userChoice === q.answer);

    userResults.push({
        ...q,
        userChoice,
        isCorrect
    });

    currentIndex++;
    renderQuestion();
}

async function submitTestResults() {
    await fetch('/api/submit-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ results: userResults })
    });

    document.getElementById("quiz-container").innerHTML = `
        <h3>Test Completed! 🎉</h3>
        <p>Your responses have been processed. Mistakes have been logged for your next spaced repetition cycle.</p>
        <button onclick="window.location.href='index.html'" class="btn-primary">Return to Dashboard</button>
    `;
    document.getElementById("next-btn").style.display = "none";
}