let questions = [];

async function loadQuestions() {
    try {
        const response = await fetch('questions.json');
        const data = await response.json();
        questions = data.mcqs.map(mcq => ({
            question: mcq.question_en,
            options: mcq.options,
            correctAnswer: mcq.options[mcq.answer_index]
        }));
        initGame();
    } catch (error) {
        console.error('Error loading questions:', error);
        questions = [
            {
                question: "What is the capital of France?",
                options: ["London", "Paris", "Berlin", "Madrid"],
                correctAnswer: "Paris"
            },
            {
                question: "Which planet is known as the Red Planet?",
                options: ["Earth", "Mars", "Jupiter", "Venus"],
                correctAnswer: "Mars"
            },
            {
                question: "What is the largest ocean on Earth?",
                options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
                correctAnswer: "Pacific Ocean"
            },
            {
                question: "Who wrote 'Romeo and Juliet'?",
                options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
                correctAnswer: "William Shakespeare"
            },
            {
                question: "What is the chemical symbol for gold?",
                options: ["Au", "Ag", "Cu", "Fe"],
                correctAnswer: "Au"
            }
        ];
        initGame();
    }
}

let currentQuestionIndex = 0;

let questionElement;
let bubbleContainer;
let popup;
let popupMessage;
let nextButton;
let gameOver;

document.addEventListener('DOMContentLoaded', function() {
    questionElement = document.getElementById('question');
    bubbleContainer = document.getElementById('bubbleContainer');
    popup = document.getElementById('popup');
    popupMessage = document.getElementById('popupMessage');
    nextButton = document.getElementById('nextButton');
    gameOver = document.getElementById('gameOver');

    nextButton.addEventListener('click', nextQuestion);
    loadQuestions();
});

function initGame() {
    currentQuestionIndex = 0;
    loadQuestion(currentQuestionIndex);
    gameOver.style.display = 'none';
}

function loadQuestion(index) {
    const question = questions[index];
    questionElement.textContent = question.question;
    generateBubbles(question.options);
}

let animationInterval = null;

function generateBubbles(options) {
    bubbleContainer.innerHTML = '';
    
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
    
    const containerWidth = bubbleContainer.offsetWidth;
    const containerHeight = bubbleContainer.offsetHeight;
    const bubbleSize = 80;
    
    options.forEach((option, index) => {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.textContent = option;
        bubble.addEventListener('click', () => handleBubbleClick(option));
        
        let posX, posY;
        let attempts = 0;
        const maxAttempts = 100;
        let validPosition = false;
        
        while (!validPosition && attempts < maxAttempts) {
            posX = Math.random() * (containerWidth - bubbleSize);
            posY = Math.random() * (containerHeight - bubbleSize);
            
            validPosition = true;
            const existingBubbles = bubbleContainer.querySelectorAll('.bubble');
            for (const existingBubble of existingBubbles) {
                const existingX = parseFloat(existingBubble.style.left);
                const existingY = parseFloat(existingBubble.style.top);
                
                const distance = Math.sqrt(
                    Math.pow(posX - existingX, 2) + Math.pow(posY - existingY, 2)
                );
                
                if (distance < bubbleSize) {
                    validPosition = false;
                    break;
                }
            }
            
            attempts++;
        }
        
        bubble.style.left = `${posX}px`;
        bubble.style.top = `${posY}px`;
        
        bubble.dataset.speedX = (Math.random() - 0.5) * 4;
        bubble.dataset.speedY = (Math.random() - 0.5) * 4;
        
        bubbleContainer.appendChild(bubble);
    });
    
    startBubbleMovement();
}

function startBubbleMovement() {
    const containerWidth = bubbleContainer.offsetWidth;
    const containerHeight = bubbleContainer.offsetHeight;
    const bubbleSize = 80;
    
    if (animationInterval) {
        clearInterval(animationInterval);
    }
    
    animationInterval = setInterval(() => {
        const bubbles = document.querySelectorAll('.bubble');
        
        const bubbleStates = [];
        bubbles.forEach(bubble => {
            bubbleStates.push({
                element: bubble,
                x: parseFloat(bubble.style.left) || 0,
                y: parseFloat(bubble.style.top) || 0,
                speedX: parseFloat(bubble.dataset.speedX),
                speedY: parseFloat(bubble.dataset.speedY)
            });
        });
        
        bubbleStates.forEach((state, index) => {
            let { element, x, y, speedX, speedY } = state;
            
            x += speedX;
            y += speedY;
            
            if (x < 0 || x > containerWidth - bubbleSize) {
                speedX = -speedX;
                element.dataset.speedX = speedX;
            }
            
            if (y < 0 || y > containerHeight - bubbleSize) {
                speedY = -speedY;
                element.dataset.speedY = speedY;
            }
            
            for (let i = 0; i < bubbleStates.length; i++) {
                if (i !== index) {
                    const otherState = bubbleStates[i];
                    const dx = x + bubbleSize/2 - (otherState.x + bubbleSize/2);
                    const dy = y + bubbleSize/2 - (otherState.y + bubbleSize/2);
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < bubbleSize) {
                        const angle = Math.atan2(dy, dx);
                        const sin = Math.sin(angle);
                        const cos = Math.cos(angle);
                        
                        const vx1 = speedX * cos + speedY * sin;
                        const vy1 = speedY * cos - speedX * sin;
                        const vx2 = otherState.speedX * cos + otherState.speedY * sin;
                        const vy2 = otherState.speedY * cos - otherState.speedX * sin;
                        
                        element.dataset.speedX = (vx2 * cos - vy1 * sin);
                        element.dataset.speedY = (vy1 * cos + vx2 * sin);
                        otherState.element.dataset.speedX = (vx1 * cos - vy2 * sin);
                        otherState.element.dataset.speedY = (vy2 * cos + vx1 * sin);
                        
                        const overlap = (bubbleSize - distance) / 2;
                        const moveX = overlap * cos;
                        const moveY = overlap * sin;
                        x += moveX;
                        y += moveY;
                        otherState.x -= moveX;
                        otherState.y -= moveY;
                    }
                }
            }
            
            x = Math.max(0, Math.min(x, containerWidth - bubbleSize));
            y = Math.max(0, Math.min(y, containerHeight - bubbleSize));
            
            element.style.left = `${x}px`;
            element.style.top = `${y}px`;
        });
    }, 16);
}

function handleBubbleClick(selectedOption) {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    
    showPopup(isCorrect);
    
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => {
        if (bubble.textContent === selectedOption) {
            bubble.classList.add(isCorrect ? 'correct' : 'wrong');
        }
    });
}

function showPopup(isCorrect) {
    popupMessage.textContent = isCorrect ? 'Correct!' : 'Wrong!';
    popupMessage.style.color = isCorrect ? '#4caf50' : '#f44336';
    popup.style.display = 'flex';
}

function hidePopup() {
    popup.style.display = 'none';
}

function nextQuestion() {
    hidePopup();
    currentQuestionIndex++;
    
    if (currentQuestionIndex < questions.length) {
        loadQuestion(currentQuestionIndex);
    } else {
        showGameOver();
    }
}

function showGameOver() {
    bubbleContainer.style.display = 'none';
    questionElement.innerHTML = '<h2>Game Over!</h2><p>Thank you for participation!</p>';
    const gameContainer = document.querySelector('.game-container');
    const existingRestartButton = document.getElementById('restartButton');
    if (existingRestartButton) {
        existingRestartButton.remove();
    }
    const restartButton = document.createElement('button');
    restartButton.id = 'restartButton';
    restartButton.textContent = 'Play Again';
    restartButton.onclick = restartGame;
    gameContainer.appendChild(restartButton);
    gameOver.style.display = 'none';
}

function restartGame() {
    bubbleContainer.style.display = 'block';
    const restartButton = document.getElementById('restartButton');
    if (restartButton) {
        restartButton.remove();
    }
    initGame();
}
