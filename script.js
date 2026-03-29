/**
 * Frontend JavaScript for Online Multiplayer Quiz System
 * Handles real-time communication with Socket.io and UI interactions
 */

// Global variables
let socket;
let username = '';
let currentQuestion = null;
let hasAnswered = false;
let timerInterval = null;

// DOM elements
const joinForm = document.getElementById('joinForm');
const usernameInput = document.getElementById('username');
const loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));
const errorToast = new bootstrap.Toast(document.getElementById('errorToast'));

// Initialize Socket.io connection
function initializeSocket() {
    socket = io();
    
    // Connection events
    socket.on('connect', () => {
        console.log('Connected to server');
        updateConnectionStatus(true);
    });
    
    socket.on('disconnect', () => {
        console.log('Disconnected from server');
        updateConnectionStatus(false);
    });
    
    // Quiz events
    socket.on('quiz-state', (data) => {
        if (data.currentQuestion) {
            displayQuestion(data.currentQuestion);
            updateQuestionInfo(data.questionNumber, data.totalQuestions);
            startTimer(data.timeRemaining);
        }
    });
    
    socket.on('new-question', (data) => {
        currentQuestion = data.question;
        hasAnswered = false;
        displayQuestion(data.question);
        updateQuestionInfo(data.questionNumber, data.totalQuestions);
        startTimer(data.timeRemaining);
        hideAnswerFeedback();
        showQuestionCard();
    });
    
    socket.on('answer-feedback', (data) => {
        showAnswerFeedback(data.correct, data.correctAnswer);
    });
    
    socket.on('leaderboard-update', (leaderboard) => {
        updateLeaderboard(leaderboard);
    });
    
    socket.on('user-count', (count) => {
        updateUserCount(count);
    });
    
    socket.on('quiz-completed', (data) => {
        showQuizCompleted(data.finalLeaderboard);
    });
    
    socket.on('quiz-reset', () => {
        // Handle quiz reset if needed
        console.log('Quiz has been reset');
    });
}

// Join form submission
joinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    username = usernameInput.value.trim();
    
    // Validation
    if (username.length < 3 || username.length > 20) {
        showError('Username must be between 3 and 20 characters');
        return;
    }
    
    // Show loading modal
    loadingModal.show();
    
    // Initialize socket if not already done
    if (!socket) {
        initializeSocket();
    }
    
    // Join quiz room
    socket.emit('join-quiz', { username });
    
    // Wait a moment for server response, then redirect
    setTimeout(() => {
        loadingModal.hide();
        window.location.href = '/quiz';
    }, 1500);
});

// Display question
function displayQuestion(question) {
    if (!question) return;
    
    currentQuestion = question;
    document.getElementById('questionText').textContent = question.question;
    
    const optionsContainer = document.getElementById('answerOptions');
    optionsContainer.innerHTML = '';
    
    // Create option buttons
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option-item';
        optionElement.innerHTML = `
            <button class="btn btn-outline-primary option-btn w-100 text-start p-3" 
                    onclick="submitAnswer(${index})" 
                    data-option="${index}">
                <span class="option-letter">${String.fromCharCode(65 + index)}.</span>
                <span class="option-text">${option}</span>
            </button>
        `;
        optionsContainer.appendChild(optionElement);
    });
}

// Submit answer
function submitAnswer(answerIndex) {
    if (hasAnswered || !currentQuestion) return;
    
    hasAnswered = true;
    disableAllOptions();
    
    // Send answer to server
    socket.emit('submit-answer', { answer: answerIndex });
    
    // Show visual feedback for selected option
    const selectedButton = document.querySelector(`[data-option="${answerIndex}"]`);
    if (selectedButton) {
        selectedButton.classList.add('selected');
    }
}

// Timer functions
function startTimer(seconds) {
    clearInterval(timerInterval);
    let timeRemaining = seconds;
    
    updateTimerDisplay(timeRemaining);
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay(timeRemaining);
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            if (!hasAnswered) {
                // Auto-submit if no answer given
                hasAnswered = true;
                disableAllOptions();
            }
        }
    }, 1000);
}

function updateTimerDisplay(seconds) {
    const timerElement = document.getElementById('timer');
    timerElement.textContent = seconds;
    
    // Add warning class when time is running out
    if (seconds <= 5) {
        timerElement.parentElement.classList.add('timer-warning');
    } else {
        timerElement.parentElement.classList.remove('timer-warning');
    }
}

// UI update functions
function updateQuestionInfo(current, total) {
    document.getElementById('questionNumber').textContent = current;
    document.getElementById('totalQuestions').textContent = total;
}

function updateLeaderboard(leaderboard) {
    const leaderboardContent = document.getElementById('leaderboardContent');
    
    if (!leaderboard || leaderboard.length === 0) {
        leaderboardContent.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-users fa-2x text-muted mb-2"></i>
                <p class="text-muted">No players yet</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    leaderboard.forEach((player, index) => {
        const medalClass = index === 0 ? 'text-warning' : 
                          index === 1 ? 'text-secondary' : 
                          index === 2 ? 'text-danger' : 'text-muted';
        
        const medalIcon = index === 0 ? 'fa-trophy' : 
                         index === 1 ? 'fa-medal' : 
                         index === 2 ? 'fa-award' : 'fa-hashtag';
        
        const isCurrentUser = player.username === username;
        const rowClass = isCurrentUser ? 'current-user-row' : '';
        
        html += `
            <div class="leaderboard-item ${rowClass}">
                <div class="d-flex align-items-center">
                    <div class="rank me-3">
                        <i class="fas ${medalIcon} ${medalClass}"></i>
                        <span class="rank-number">${player.rank}</span>
                    </div>
                    <div class="player-info flex-grow-1">
                        <div class="player-name ${isCurrentUser ? 'fw-bold' : ''}">
                            ${player.username}
                            ${isCurrentUser ? '<span class="badge bg-primary ms-2">You</span>' : ''}
                        </div>
                    </div>
                    <div class="score">
                        <span class="score-number">${player.score}</span>
                        <span class="score-label">pts</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    leaderboardContent.innerHTML = html;
}

function updateUserCount(count) {
    // Update on index page
    const userCountElement = document.getElementById('userCount');
    if (userCountElement) {
        userCountElement.textContent = count;
    }
    
    // Update on quiz page
    const onlineUsersElement = document.getElementById('onlineUsers');
    if (onlineUsersElement) {
        onlineUsersElement.textContent = count;
    }
}

function updateConnectionStatus(connected) {
    const statusElement = document.getElementById('connectionStatus');
    if (statusElement) {
        if (connected) {
            statusElement.className = 'badge bg-success';
            statusElement.innerHTML = '<i class="fas fa-circle me-1"></i>Connected';
        } else {
            statusElement.className = 'badge bg-danger';
            statusElement.innerHTML = '<i class="fas fa-circle me-1"></i>Disconnected';
        }
    }
}

function showAnswerFeedback(correct, correctAnswer) {
    const feedbackElement = document.getElementById('answerFeedback');
    const feedbackText = document.getElementById('feedbackText');
    const alertElement = feedbackElement.querySelector('.alert');
    
    if (correct) {
        alertElement.className = 'alert alert-success';
        alertElement.innerHTML = '<i class="fas fa-check-circle me-2"></i>Correct! +10 points';
    } else {
        alertElement.className = 'alert alert-danger';
        const correctOption = String.fromCharCode(65 + correctAnswer);
        alertElement.innerHTML = `<i class="fas fa-times-circle me-2"></i>Incorrect! Correct answer: ${correctOption}`;
    }
    
    feedbackElement.style.display = 'block';
    
    // Show correct answer
    highlightCorrectAnswer(correctAnswer);
}

function hideAnswerFeedback() {
    const feedbackElement = document.getElementById('answerFeedback');
    if (feedbackElement) {
        feedbackElement.style.display = 'none';
    }
}

function highlightCorrectAnswer(correctAnswer) {
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach((button, index) => {
        if (index === correctAnswer) {
            button.classList.add('correct-answer');
        } else if (button.classList.contains('selected') && index !== correctAnswer) {
            button.classList.add('wrong-answer');
        }
    });
}

function disableAllOptions() {
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(button => {
        button.disabled = true;
        button.classList.remove('btn-outline-primary');
        button.classList.add('btn-light');
    });
}

function showQuestionCard() {
    document.getElementById('questionCard').classList.remove('d-none');
    document.getElementById('waitingScreen').classList.add('d-none');
    document.getElementById('completedScreen').classList.add('d-none');
}

function showQuizCompleted(finalLeaderboard) {
    clearInterval(timerInterval);
    
    document.getElementById('questionCard').classList.add('d-none');
    document.getElementById('waitingScreen').classList.add('d-none');
    document.getElementById('completedScreen').classList.remove('d-none');
    
    // Update leaderboard with final results
    updateLeaderboard(finalLeaderboard);
}

function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorToast.show();
}

// Initialize quiz page
function initializeQuizPage() {
    // Set username display
    const userDisplay = document.getElementById('userDisplay');
    if (userDisplay && username) {
        userDisplay.textContent = username;
    }
    
    // Initialize socket if not already done
    if (!socket) {
        initializeSocket();
    }
}

// Check which page we're on and initialize accordingly
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname === '/quiz') {
        // Get username from URL parameter or localStorage
        const urlParams = new URLSearchParams(window.location.search);
        username = urlParams.get('username') || localStorage.getItem('quizUsername') || 'Player';
        
        initializeQuizPage();
    } else {
        // Store username when joining
        if (username) {
            localStorage.setItem('quizUsername', username);
        }
    }
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (socket) {
        socket.disconnect();
    }
});
