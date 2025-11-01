// Game state
const gameState = {
    playerName: 'Adventurer',
    currentLevel: 1,
    score: 0,
    hearts: 3,
    currentQuestion: null,
    questionsAnswered: 0,
    questionsPerLevel: 5,
    timeLeft: 30,
    timer: null,
    levels: [
        {
            id: 1,
            title: "Banana Math",
            description: "Solve fun problems with bananas!",
            icon: "🍌",
            difficulty: "easy",
            unlocked: true,
            api: "banana"
        },
        {
            id: 2,
            title: "Number Riddles",
            description: "Challenge your mind with tricky riddles!",
            icon: "🔢",
            difficulty: "medium",
            unlocked: true,
            api: "riddle"
        },
        {
            id: 3,
            title: "Math Puzzles",
            description: "Advanced problems for true math wizards!",
            icon: "🧩",
            difficulty: "hard",
            unlocked: true,
            api: "puzzle"
        },
        {
            id: 4,
            title: "Logic Challenges",
            description: "Think outside the box with logic problems!",
            icon: "🧠",
            difficulty: "expert",
            unlocked: true,
            api: "logic"
        },
        {
            id: 5,
            title: "Math Master",
            description: "The ultimate test of your math skills!",
            icon: "🏆",
            difficulty: "master",
            unlocked: true,
            api: "master"
        }
    ],
    stars: 0
};

// DOM elements - will be initialized after DOM is loaded
let screens = {};
let playerNameDisplay, scoreDisplay, heartsDisplay, nameInput, startGameBtn;
let levelsContainer, currentLevelTitle, pnrogressBar, questionsCount;
let questionText, questionImage, bananaContainer, answerInput, checkAnswerBtn;
let timerDisplay, feedback, levelResult, starsEarned, rewardDisplay;
let nextLevelBtn, backToLevelsBtn, finalScore, playAgainBtn;
let gameOverScore, restartGameBtn, backToMenuBtn;
let exitGameBtn, leaderboardBody, leaderboardScreen;
let viewLeaderboardBtn, viewLeaderboardLevelsBtn, viewLeaderboardCompleteBtn;
let viewLeaderboardFinalBtn, viewLeaderboardGameoverBtn, backFromLeaderboardBtn;

// Initialize DOM elements
function initDOMElements() {
    screens = {
        welcome: document.getElementById('welcome-screen'),
        levelSelect: document.getElementById('level-select-screen'),
        game: document.getElementById('game-screen'),
        levelComplete: document.getElementById('level-complete-screen'),
        gameComplete: document.getElementById('game-complete-screen'),
        gameOver: document.getElementById('game-over-screen'),
        leaderboard: document.getElementById('leaderboard-screen')
    };

    playerNameDisplay = document.getElementById('player-name');
    scoreDisplay = document.getElementById('score');
    heartsDisplay = document.getElementById('hearts');
    nameInput = document.getElementById('name-input');
    startGameBtn = document.getElementById('start-game');
    levelsContainer = document.getElementById('levels-container');
    currentLevelTitle = document.getElementById('current-level-title');
    progressBar = document.getElementById('progress-bar');
    questionsCount = document.getElementById('questions-count');
    questionText = document.getElementById('question-text');
    questionImage = document.getElementById('question-image');
    bananaContainer = document.getElementById('banana-container');
    answerInput = document.getElementById('answer-input');
    checkAnswerBtn = document.getElementById('check-answer');
    exitGameBtn = document.getElementById('exit-game');
    timerDisplay = document.getElementById('timer');
    feedback = document.getElementById('feedback');
    levelResult = document.getElementById('level-result');
    starsEarned = document.getElementById('stars-earned');
    rewardDisplay = document.getElementById('reward');
    nextLevelBtn = document.getElementById('next-level');
    backToLevelsBtn = document.getElementById('back-to-levels');
    finalScore = document.getElementById('final-score');
    playAgainBtn = document.getElementById('play-again');
    gameOverScore = document.getElementById('game-over-score');
    restartGameBtn = document.getElementById('restart-game');
    backToMenuBtn = document.getElementById('back-to-menu');
    
    // Leaderboard elements
    leaderboardBody = document.getElementById('leaderboard-body');
    leaderboardScreen = document.getElementById('leaderboard-screen');
    viewLeaderboardBtn = document.getElementById('view-leaderboard');
    viewLeaderboardLevelsBtn = document.getElementById('view-leaderboard-levels');
    viewLeaderboardCompleteBtn = document.getElementById('view-leaderboard-complete');
    viewLeaderboardFinalBtn = document.getElementById('view-leaderboard-final');
    viewLeaderboardGameoverBtn = document.getElementById('view-leaderboard-gameover');
    backFromLeaderboardBtn = document.getElementById('back-from-leaderboard');
}

// Check if all required DOM elements exist
function validateDOMElements() {
    const requiredElements = [
        'welcome-screen', 'level-select-screen', 'game-screen', 
        'level-complete-screen', 'game-complete-screen', 'game-over-screen',
        'leaderboard-screen', 'player-name', 'score', 'hearts', 'name-input', 
        'start-game', 'levels-container', 'current-level-title', 'progress-bar', 
        'questions-count', 'question-text', 'question-image', 'banana-container', 
        'answer-input', 'check-answer', 'exit-game', 'timer', 'feedback'
    ];

    for (const elementId of requiredElements) {
        if (!document.getElementById(elementId)) {
            console.error(`Required element not found: ${elementId}`);
            return false;
        }
    }
    return true;
}

// Initialize game
function initGame() {
    // Initialize DOM elements first
    initDOMElements();
    
    // Validate that all required elements exist
    if (!validateDOMElements()) {
        console.error('Some required DOM elements are missing. Game cannot start.');
        return;
    }
    
    loadPlayerData();
    createStars();
    setupEventListeners();
    renderLevels();
    
    // Show welcome screen if no player name is set
    if (!gameState.playerName || gameState.playerName === 'Adventurer') {
        showScreen(screens.welcome);
    } else {
        showScreen(screens.levelSelect);
    }
}

// Create background stars
function createStars() {
    const starsContainer = document.getElementById('stars-container');
    if (!starsContainer) {
        console.warn('Stars container not found');
        return;
    }
    
    const starCount = 150;
    
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        // Random position and size
        const size = Math.random() * 3;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const delay = Math.random() * 5;
        
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${left}%`;
        star.style.top = `${top}%`;
        star.style.animationDelay = `${delay}s`;
        
        starsContainer.appendChild(star);
    }
}

// Set up event listeners with null checks
function setupEventListeners() {
    // Add null checks for all event listeners
    if (startGameBtn) {
        startGameBtn.addEventListener('click', startGame);
    } else {
        console.error('startGameBtn not found');
    }
    
    if (checkAnswerBtn) {
        checkAnswerBtn.addEventListener('click', checkAnswer);
    }
    
    if (nextLevelBtn) {
        nextLevelBtn.addEventListener('click', nextLevel);
    }
    
    if (backToLevelsBtn) {
        backToLevelsBtn.addEventListener('click', () => showScreen(screens.levelSelect));
    }
    
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', resetGame);
    }
    
    if (restartGameBtn) {
        restartGameBtn.addEventListener('click', resetGame);
    }
    
    if (backToMenuBtn) {
        backToMenuBtn.addEventListener('click', () => showScreen(screens.welcome));
    }
    
    if (exitGameBtn) {
        exitGameBtn.addEventListener('click', exitGame);
    }
    
    // Leaderboard event listeners
    if (viewLeaderboardBtn) {
        viewLeaderboardBtn.addEventListener('click', showLeaderboard);
    }
    
    if (viewLeaderboardLevelsBtn) {
        viewLeaderboardLevelsBtn.addEventListener('click', showLeaderboard);
    }
    
    if (viewLeaderboardCompleteBtn) {
        viewLeaderboardCompleteBtn.addEventListener('click', showLeaderboard);
    }
    
    if (viewLeaderboardFinalBtn) {
        viewLeaderboardFinalBtn.addEventListener('click', showLeaderboard);
    }
    
    if (viewLeaderboardGameoverBtn) {
        viewLeaderboardGameoverBtn.addEventListener('click', showLeaderboard);
    }
    
    if (backFromLeaderboardBtn) {
        backFromLeaderboardBtn.addEventListener('click', backFromLeaderboard);
    }
    
    // Allow pressing Enter to submit answer
    if (answerInput) {
        answerInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkAnswer();
            }
        });
    }
}

// Render level selection screen
function renderLevels() {
    if (!levelsContainer) {
        console.error('Levels container not found');
        return;
    }
    
    levelsContainer.innerHTML = '';
    
    gameState.levels.forEach(level => {
        const levelCard = document.createElement('div');
        levelCard.className = `level-card ${level.unlocked ? '' : 'locked'}`;
        levelCard.innerHTML = `
            <div class="level-icon">${level.icon}</div>
            <h3>${level.title}</h3>
            <p>${level.description}</p>
            <div class="level-badge">${level.difficulty}</div>
        `;
        
        if (level.unlocked) {
            levelCard.addEventListener('click', () => startLevel(level.id));
        }
        
        levelsContainer.appendChild(levelCard);
    });
}

// Start the game
function startGame() {
    const name = nameInput ? nameInput.value.trim() : '';
    if (name) {
        gameState.playerName = name;
        savePlayerData();
    }
    
    if (playerNameDisplay) {
        playerNameDisplay.textContent = gameState.playerName;
    }
    
    if (scoreDisplay) {
        scoreDisplay.textContent = gameState.score;
    }
    
    updateHeartsDisplay();
    
    showScreen(screens.levelSelect);
}

// Start a specific level
function startLevel(levelId) {
    gameState.currentLevel = levelId;
    gameState.questionsAnswered = 0;
    gameState.hearts = 3;
    updateHeartsDisplay();
    
    const level = gameState.levels.find(l => l.id === levelId);
    if (currentLevelTitle && level) {
        currentLevelTitle.textContent = `Level ${level.id}: ${level.title}`;
    }
    
    updateProgress();
    
    loadQuestion();
    showScreen(screens.game);
}

// Update hearts display
function updateHeartsDisplay() {
    if (!heartsDisplay) return;
    
    let heartsHTML = '';
    for (let i = 0; i < gameState.hearts; i++) {
        heartsHTML += '<span class="heart">❤️</span>';
    }
    heartsDisplay.innerHTML = heartsHTML;
}

// Update progress bar
function updateProgress() {
    const progress = (gameState.questionsAnswered / gameState.questionsPerLevel) * 100;
    
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
    }
    
    if (questionsCount) {
        questionsCount.textContent = `${gameState.questionsAnswered + 1}/${gameState.questionsPerLevel}`;
    }
}

// Start timer for current question
function startTimer() {
    gameState.timeLeft = 30;
    
    if (timerDisplay) {
        timerDisplay.textContent = `${gameState.timeLeft}s`;
        timerDisplay.className = 'timer';
    }
    
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    gameState.timer = setInterval(() => {
        gameState.timeLeft--;
        
        if (timerDisplay) {
            timerDisplay.textContent = `${gameState.timeLeft}s`;
            
            // Visual feedback for low time
            if (gameState.timeLeft <= 10) {
                timerDisplay.className = 'timer timer-warning';
            }
            if (gameState.timeLeft <= 5) {
                timerDisplay.className = 'timer timer-danger';
            }
        }
        
        // Time's up
        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.timer);
            timeUp();
        }
    }, 1000);
}

// Handle time up
function timeUp() {
    if (feedback) {
        feedback.textContent = 'Time\'s up! ❌';
        feedback.className = 'feedback incorrect';
    }
    
    // Lose a heart for timeout
    loseHeart();
    
    setTimeout(() => {
        if (gameState.hearts > 0) {
            loadQuestion();
        }
    }, 1500);
}

// Lose a heart
function loseHeart() {
    gameState.hearts--;
    updateHeartsDisplay();
    
    if (gameState.hearts <= 0) {
        gameOver();
    }
}

// Game over
function gameOver() {
    clearInterval(gameState.timer);
    
    if (gameOverScore) {
        gameOverScore.textContent = `Your score: ${gameState.score}`;
    }
    
    // Save score to leaderboard when game over
    saveScoreToLeaderboard();
    
    showScreen(screens.gameOver);
}

// Exit game
function exitGame() {
    if (confirm('Are you sure you want to exit the game? Your progress will be saved.')) {
        clearInterval(gameState.timer);
        
        // Save current score to leaderboard when exiting
        saveScoreToLeaderboard();
        
        savePlayerData();
        showScreen(screens.levelSelect);
    }
}

// Load a question from the appropriate API
function loadQuestion() {
    // Clear previous feedback
    if (feedback) {
        feedback.textContent = '';
        feedback.className = 'feedback';
    }
    
    // Reset answer input
    if (answerInput) {
        answerInput.value = '';
        answerInput.focus();
    }
    
    // Show loading state
    if (questionText) {
        questionText.textContent = 'Loading your challenge...';
    }
    
    if (questionImage) {
        questionImage.innerHTML = '';
    }
    
    if (bananaContainer) {
        bananaContainer.innerHTML = '';
    }
    
    // Start timer
    startTimer();
    
    const level = gameState.levels.find(l => l.id === gameState.currentLevel);
    
    // Choose API based on level
    let apiUrl;
    switch(level.api) {
        case 'banana':
            apiUrl = 'api.php?type=banana';
            break;
        case 'riddle':
            apiUrl = 'api.php?type=riddle';
            break;
        case 'puzzle':
            apiUrl = 'api.php?type=puzzle';
            break;
        default:
            apiUrl = 'api.php?type=banana';
    }
    
    // Make API request
    fetch(apiUrl)
    .then(response => response.json())
    .then(data => {
        if (data && data.question && data.solution) {
            gameState.currentQuestion = data;
            displayQuestion(data);
        } else {
            // If API fails, generate a fallback question
            generateFallbackQuestion();
        }
    })
    .catch(error => {
        console.error('Error fetching question:', error);
        generateFallbackQuestion();
    });
}

// Display the question
function displayQuestion(question) {
    if (!questionText) return;
    
    // Check if we have a direct question text or need to handle an image
    if (typeof question.question === 'string' && !question.question.includes('http')) {
        questionText.textContent = question.question;
    } else if (question.question && (typeof question.question === 'string' && question.question.includes('http'))) {
        // Handle image questions
        questionText.textContent = "What is the value of the banana?";
        if (questionImage) {
            questionImage.innerHTML = `<img src="${question.question}" alt="Math problem">`;
        }
    } else {
        // Fallback to text representation
        questionText.textContent = "Solve for the banana value";
    }
    
    // Add banana emojis if we have a count
    if (question.solution && bananaContainer && !(questionImage && questionImage.innerHTML)) {
        bananaContainer.innerHTML = '';
        for (let i = 0; i < question.solution; i++) {
            const banana = document.createElement('span');
            banana.textContent = '🍌';
            banana.style.animationDelay = `${i * 0.2}s`;
            bananaContainer.appendChild(banana);
        }
    }
}

// Generate a fallback question if API fails
function generateFallbackQuestion() {
    const level = gameState.currentLevel;
    let question, solution;
    
    switch(level) {
        case 1: // Basic Addition & Subtraction
            const num1 = Math.floor(Math.random() * 10) + 1;
            const num2 = Math.floor(Math.random() * 10) + 1;
            if (Math.random() > 0.5) {
                question = `${num1} + 🍌 = ${num1 + num2}`;
                solution = num2;
            } else {
                question = `${num1 + num2} - 🍌 = ${num1}`;
                solution = num2;
            }
            break;
            
        case 2: // Multiplication & Division
            const factor1 = Math.floor(Math.random() * 5) + 1;
            const factor2 = Math.floor(Math.random() * 5) + 1;
            if (Math.random() > 0.5) {
                question = `${factor1} × 🍌 = ${factor1 * factor2}`;
                solution = factor2;
            } else {
                question = `${factor1 * factor2} ÷ 🍌 = ${factor1}`;
                solution = factor2;
            }
            break;
            
        case 3: // Fractions & Decimals
            const numerator = Math.floor(Math.random() * 5) + 1;
            const denominator = Math.floor(Math.random() * 5) + 1;
            question = `🍌/${denominator} = ${(numerator/denominator).toFixed(1)}`;
            solution = numerator;
            break;
            
        case 4: // Algebraic Expressions
            const x = Math.floor(Math.random() * 5) + 1;
            const coefficient = Math.floor(Math.random() * 3) + 1;
            const constant = Math.floor(Math.random() * 5) + 1;
            question = `${coefficient}🍌 + ${constant} = ${coefficient * x + constant}`;
            solution = x;
            break;
            
        case 5: // Mixed Expressions
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 1;
            const c = Math.floor(Math.random() * 5) + 1;
            question = `🍌 + ${a} × ${b} = ${a * b + c}`;
            solution = c;
            break;
            
        default:
            question = `🍌 + 5 = 10`;
            solution = 5;
    }
    
    gameState.currentQuestion = {
        question: question,
        solution: solution
    };
    
    displayQuestion(gameState.currentQuestion);
}

// Check the user's answer
function checkAnswer() {
    if (!answerInput) return;
    
    const userAnswer = parseInt(answerInput.value);
    
    if (isNaN(userAnswer)) {
        if (feedback) {
            feedback.textContent = 'Please enter a valid number';
            feedback.className = 'feedback incorrect';
        }
        return;
    }
    
    // Stop the timer
    clearInterval(gameState.timer);
    
    if (userAnswer === gameState.currentQuestion.solution) {
        // Correct answer
        const points = 10 * gameState.currentLevel;
        gameState.score += points;
        gameState.questionsAnswered++;
        
        if (scoreDisplay) {
            scoreDisplay.textContent = gameState.score;
        }
        
        if (feedback) {
            feedback.textContent = `Correct! +${points} points 🎉`;
            feedback.className = 'feedback correct';
        }
        
        // Move to next question or level
        setTimeout(() => {
            if (gameState.questionsAnswered >= gameState.questionsPerLevel) {
                completeLevel();
            } else {
                updateProgress();
                loadQuestion();
            }
        }, 1500);
    } else {
        // Incorrect answer
        if (feedback) {
            feedback.textContent = `Incorrect. The answer was ${gameState.currentQuestion.solution}. Try again!`;
            feedback.className = 'feedback incorrect';
        }
        
        // Lose a heart for wrong answer
        loseHeart();
        
        setTimeout(() => {
            if (gameState.hearts > 0) {
                loadQuestion();
            }
        }, 2000);
    }
}

// Complete the current level
function completeLevel() {
    clearInterval(gameState.timer);
    
    // Calculate stars based on performance (hearts remaining)
    const stars = Math.min(3, gameState.hearts);
    gameState.stars = stars;
    
    // Calculate reward
    const reward = 50 * gameState.currentLevel;
    gameState.score += reward;
    
    if (scoreDisplay) {
        scoreDisplay.textContent = gameState.score;
    }
    
    // Update level result text
    if (levelResult) {
        const level = gameState.levels.find(l => l.id === gameState.currentLevel);
        levelResult.textContent = `You mastered Level ${gameState.currentLevel}: ${level ? level.title : 'Unknown'}!`;
    }
    
    // Display earned stars
    if (starsEarned) {
        const starIcons = starsEarned.querySelectorAll('.star-icon');
        starIcons.forEach((star, index) => {
            if (index < stars) {
                star.classList.add('earned');
            } else {
                star.classList.remove('earned');
            }
        });
    }
    
    // Display reward
    if (rewardDisplay) {
        rewardDisplay.textContent = `+${reward} Points`;
    }
    
    // Unlock next level if exists
    if (gameState.currentLevel < gameState.levels.length) {
        gameState.levels[gameState.currentLevel].unlocked = true;
    }
    
    // Save score to leaderboard when completing a level
    saveScoreToLeaderboard();
    
    showScreen(screens.levelComplete);
    savePlayerData();
}

// Move to the next level
function nextLevel() {
    if (gameState.currentLevel < gameState.levels.length) {
        gameState.currentLevel++;
        startLevel(gameState.currentLevel);
    } else {
        // Game completed
        if (finalScore) {
            finalScore.textContent = `Your final score: ${gameState.score}`;
        }
        
        // Save score to leaderboard when completing the game
        saveScoreToLeaderboard();
        
        showScreen(screens.gameComplete);
    }
}

// Reset the game
function resetGame() {
    gameState.currentLevel = 1;
    gameState.score = 0;
    gameState.questionsAnswered = 0;
    gameState.hearts = 3;
    gameState.stars = 0;
    
    // Reset levels (keep first level unlocked)
    gameState.levels.forEach((level, index) => {
        level.unlocked = index === 0;
    });
    
    if (scoreDisplay) {
        scoreDisplay.textContent = gameState.score;
    }
    
    updateHeartsDisplay();
    
    savePlayerData();
    renderLevels();
    showScreen(screens.levelSelect);
}

// Show a specific screen
function showScreen(screen) {
    // Hide all screens
    Object.values(screens).forEach(s => {
        if (s && s.classList) {
            s.classList.remove('active');
        }
    });
    
    // Show the requested screen
    if (screen && screen.classList) {
        screen.classList.add('active');
    }
}

// Save player data to localStorage
function savePlayerData() {
    const data = {
        name: gameState.playerName,
        level: gameState.currentLevel,
        score: gameState.score,
        hearts: gameState.hearts,
        levels: gameState.levels
    };
    
    localStorage.setItem('mathQuestData', JSON.stringify(data));
}

// Load player data from localStorage
function loadPlayerData() {
    const data = localStorage.getItem('mathQuestData');
    if (data) {
        try {
            const savedData = JSON.parse(data);
            gameState.playerName = savedData.name || 'Adventurer';
            gameState.currentLevel = savedData.level || 1;
            gameState.score = savedData.score || 0;
            gameState.hearts = savedData.hearts || 3;
            
            if (savedData.levels) {
                // Merge saved levels with default levels
                gameState.levels = gameState.levels.map((level, index) => {
                    const savedLevel = savedData.levels.find(l => l.id === level.id);
                    return savedLevel ? {...level, unlocked: savedLevel.unlocked} : level;
                });
            }
            
            // Update name input if present
            if (nameInput && gameState.playerName !== 'Adventurer') {
                nameInput.value = gameState.playerName;
            }
        } catch (e) {
            console.error('Error loading player data:', e);
        }
    }
}

// Leaderboard functions
function showLeaderboard() {
    loadLeaderboard();
    showScreen(screens.leaderboard);
}

function backFromLeaderboard() {
    // Determine which screen to go back to based on game state
    if (gameState.hearts <= 0) {
        showScreen(screens.gameOver);
    } else if (gameState.currentLevel > gameState.levels.length) {
        showScreen(screens.gameComplete);
    } else if (gameState.questionsAnswered >= gameState.questionsPerLevel) {
        showScreen(screens.levelComplete);
    } else {
        showScreen(screens.levelSelect);
    }
}

function loadLeaderboard() {
    // Get leaderboard from localStorage
    const leaderboard = getLeaderboard();
    
    // Clear current leaderboard
    if (leaderboardBody) {
        leaderboardBody.innerHTML = '';
    }
    
    // Add entries to leaderboard
    leaderboard.forEach((entry, index) => {
        const row = document.createElement('tr');
        
        // Add special styling for top 3
        if (index === 0) {
            row.innerHTML = `
                <td>🥇 ${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.level}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        } else if (index === 1) {
            row.innerHTML = `
                <td>🥈 ${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.level}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        } else if (index === 2) {
            row.innerHTML = `
                <td>🥉 ${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.level}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        } else {
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.level}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        }
        
        if (leaderboardBody) {
            leaderboardBody.appendChild(row);
        }
    });
    
    // If no entries, show message
    if (leaderboard.length === 0 && leaderboardBody) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="5">No scores yet. Be the first to play!</td>`;
        leaderboardBody.appendChild(row);
    }
}

function getLeaderboard() {
    // Get leaderboard from localStorage
    const leaderboardJSON = localStorage.getItem('mathQuestLeaderboard');
    
    if (leaderboardJSON) {
        try {
            const leaderboard = JSON.parse(leaderboardJSON);
            // Sort by score (descending)
            return leaderboard.sort((a, b) => b.score - a.score);
        } catch (e) {
            console.error('Error parsing leaderboard:', e);
            return [];
        }
    }
    
    return [];
}

function saveScoreToLeaderboard() {
    // Only save if player has a score and a name
    if (gameState.score <= 0 || !gameState.playerName) return;
    
    const leaderboard = getLeaderboard();
    
    // Create new score entry
    const newEntry = {
        name: gameState.playerName,
        score: gameState.score,
        level: gameState.currentLevel,
        date: new Date().toISOString()
    };
    
    // Check if this player already has an entry
    const existingEntryIndex = leaderboard.findIndex(entry => 
        entry.name === gameState.playerName && entry.score === gameState.score
    );
    
    // Only add if it's a new score or higher score
    if (existingEntryIndex === -1) {
        leaderboard.push(newEntry);
        
        // Sort by score (descending)
        leaderboard.sort((a, b) => b.score - a.score);
        
        // Keep only top 10 scores
        if (leaderboard.length > 10) {
            leaderboard.splice(10);
        }
        
        // Save back to localStorage
        localStorage.setItem('mathQuestLeaderboard', JSON.stringify(leaderboard));
        console.log('Score saved to leaderboard:', newEntry);
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', initGame);