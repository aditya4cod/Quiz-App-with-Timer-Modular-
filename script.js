// --- 1. Data & Configuration ---
const questions = [
    {
        question: "Which language runs in a web browser?",
        options: ["Java", "C", "Python", "JavaScript"],
        answer: "JavaScript"
    },
    {
        question: "What does CSS stand for?",
        options: ["Central Style Sheets", "Cascading Style Sheets", "Cascading Simple Sheets", "Cars SUVs Sailboats"],
        answer: "Cascading Style Sheets"
    },
    {
        question: "What does HTML stand for?",
        options: ["Hypertext Markup Language", "Hypertext Markdown Language", "Hyperloop Machine Language", "Helicopters Terminals Motorboats Lamborginis"],
        answer: "Hypertext Markup Language"
    },
    {
        question: "Which symbol is used for comments in JavaScript?",
        options: ["<!-- -->", "//", "/* */", "Both // and /* */"],
        answer: "Both // and /* */"
    },
    {
        question: "Which property is used to change the background color in CSS?",
        options: ["bgcolor", "color", "background-color", "background"],
        answer: "background-color"
    }
];

// --- 2. State Variables ---
let currentQuestionIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 15;
let userAnswers = []; // Store user selections to persist during navigation

// --- 3. DOM Elements ---
const screens = {
    start: document.getElementById('start-screen'),
    quiz: document.getElementById('quiz-screen'),
    result: document.getElementById('result-screen')
};

const elements = {
    questionText: document.getElementById('question-text'),
    optionsContainer: document.getElementById('options-container'),
    timerDisplay: document.getElementById('timer'),
    progressBar: document.getElementById('progress'),
    currentQ: document.getElementById('current-q'),
    totalQ: document.getElementById('total-q'),
    finalScore: document.getElementById('final-score'),
    scoreMsg: document.getElementById('score-msg'),
    startHighScore: document.getElementById('start-high-score'),
    endHighScore: document.getElementById('end-high-score')
};

const buttons = {
    start: document.getElementById('start-btn'),
    next: document.getElementById('next-btn'),
    prev: document.getElementById('prev-btn'),
    restart: document.getElementById('restart-btn')
};

// --- 4. Core Functions ---

// Initialize the quiz
function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = new Array(questions.length).fill(null);
    
    switchScreen('quiz');
    loadQuestion();
}

// Load question and options
function loadQuestion() {
    resetTimer();
    
    const currentQ = questions[currentQuestionIndex];
    elements.currentQ.textContent = currentQuestionIndex + 1;
    elements.totalQ.textContent = questions.length;
    
    // Update Progress Bar
    const progressPercent = ((currentQuestionIndex) / questions.length) * 100;
    elements.progressBar.style.width = `${progressPercent}%`;

    // Set Question Text
    elements.questionText.textContent = currentQ.question;

    // Render Options
    elements.optionsContainer.innerHTML = '';
    currentQ.options.forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        
        // Check if user already answered this question
        const savedAnswer = userAnswers[currentQuestionIndex];
        if (savedAnswer) {
            btn.disabled = true; // Disable if already answered
            if (option === currentQ.answer) {
                btn.classList.add('correct');
            }
            if (option === savedAnswer && savedAnswer !== currentQ.answer) {
                btn.classList.add('incorrect');
            }
        } else {
            btn.addEventListener('click', () => selectAnswer(option, btn));
        }

        elements.optionsContainer.appendChild(btn);
    });

    updateNavButtons();
    startTimer();
}

// Handle answer selection
function selectAnswer(selected, btnElement) {
    clearInterval(timer); // Stop timer on selection
    
    const currentQ = questions[currentQuestionIndex];
    const isCorrect = selected === currentQ.answer;

    // Save answer
    userAnswers[currentQuestionIndex] = selected;
    
    // Update Score
    if (isCorrect) {
        score++;
        btnElement.classList.add('correct');
    } else {
        btnElement.classList.add('incorrect');
        // Highlight correct answer
        const allBtns = elements.optionsContainer.children;
        for (let btn of allBtns) {
            if (btn.textContent === currentQ.answer) {
                btn.classList.add('correct');
            }
        }
    }

    // Disable all options after selection
    const allBtns = elements.optionsContainer.children;
    for (let btn of allBtns) {
        btn.disabled = true;
    }

    buttons.next.disabled = false; // Enable next button
}

// Navigation Logic
function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
    } else {
        showResults();
    }
}

function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        loadQuestion();
    }
}

function updateNavButtons() {
    // Previous button logic
    buttons.prev.disabled = currentQuestionIndex === 0;

    // Next button logic
    const isAnswered = userAnswers[currentQuestionIndex] !== null;
    
    if (currentQuestionIndex === questions.length - 1) {
        buttons.next.textContent = "Finish";
    } else {
        buttons.next.textContent = "Next";
    }

    // Only enable next if answered (or time ran out logic could go here)
    buttons.next.disabled = !isAnswered;
}

// --- 5. Timer Logic ---
function startTimer() {
    timeLeft = 15;
    elements.timerDisplay.textContent = timeLeft;
    
    timer = setInterval(() => {
        timeLeft--;
        elements.timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timer);
            handleTimeOut();
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timer);
    timeLeft = 15;
    elements.timerDisplay.textContent = timeLeft;
}

function handleTimeOut() {
    // If time runs out, treat as answered (wrong)
    if (!userAnswers[currentQuestionIndex]) {
        userAnswers[currentQuestionIndex] = "Time Out"; // Mark as skipped
        // Show correct answer
        const allBtns = elements.optionsContainer.children;
        for (let btn of allBtns) {
            if (btn.textContent === questions[currentQuestionIndex].answer) {
                btn.classList.add('correct');
            }
            btn.disabled = true;
        }
        buttons.next.disabled = false;
    }
}

// --- 6. Results & Storage ---
function showResults() {
    switchScreen('result');
    elements.finalScore.textContent = `${score} / ${questions.length}`;
    
    // Calculate percentage message
    const percent = (score / questions.length) * 100;
    if (percent === 100) elements.scoreMsg.textContent = "Perfect! Outstanding!";
    else if (percent >= 80) elements.scoreMsg.textContent = "Great Job!";
    else if (percent >= 50) elements.scoreMsg.textContent = "Good effort!";
    else elements.scoreMsg.textContent = "Keep practicing!";

    saveHighScore();
}

function saveHighScore() {
    const storedHigh = localStorage.getItem('quizHighScore') || 0;
    const newHigh = Math.max(score, storedHigh);
    
    localStorage.setItem('quizHighScore', newHigh);
    
    elements.endHighScore.textContent = newHigh;
    elements.startHighScore.textContent = newHigh;
}

// --- 7. Utility Functions ---
function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// --- 8. Event Listeners ---
buttons.start.addEventListener('click', startQuiz);
buttons.next.addEventListener('click', nextQuestion);
buttons.prev.addEventListener('click', prevQuestion);
buttons.restart.addEventListener('click', startQuiz);

// Initial Load
elements.startHighScore.textContent = localStorage.getItem('quizHighScore') || 0;