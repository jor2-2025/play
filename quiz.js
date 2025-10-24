import * as dom from './dom.js';
import { scales, faces2, faces3 } from './data.js';
import { getState } from './state.js';
import { createFretboard, updateFretboardDisplay } from './fretboard-viz.js';
import { createPiano, updatePianoDisplay } from './piano-viz.js';

let score = 0;
let questionsAsked = 0;
let correctAnswer = null;
let currentQuizType = null;

/**
 * Shuffles an array in place.
 * @param {Array} array The array to shuffle.
 */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

/**
 * Generates a new quiz question.
 */
function generateQuestion() {
    const { startFret, endFret } = getState();

    // 1. Clear previous state
    dom.quizTitle.textContent = 'Scale Identification Quiz';
    dom.quizAnswers.innerHTML = '';
    dom.quizFeedback.innerHTML = '';
    dom.quizFeedback.className = 'quiz-feedback';
    dom.quizNextButton.style.display = 'none';

    // 2. Select a random scale and root note for the answer
    const randomScale = scales[Math.floor(Math.random() * scales.length)];
    const randomRoot = faces2[Math.floor(Math.random() * faces2.length)].split(' ')[0];
    correctAnswer = randomScale.name;

    // 3. Generate distractors (other scales with a similar number of notes)
    const numNotesInAnswer = randomScale.intervals.split(',').length;
    const distractors = new Set();
    while (distractors.size < 3) {
        const randomDistractorScale = scales[Math.floor(Math.random() * scales.length)];
        const numNotesInDistractor = randomDistractorScale.intervals.split(',').length;

        // Add if it's not the correct answer and has a similar number of notes
        if (randomDistractorScale.name !== correctAnswer && Math.abs(numNotesInDistractor - numNotesInAnswer) <= 2) {
            distractors.add(randomDistractorScale.name);
        }
    }

    // 4. Create and shuffle answer options
    const answerOptions = [correctAnswer, ...distractors];
    shuffleArray(answerOptions);

    // 5. Update the UI
    dom.quizQuestion.textContent = `What scale is shown below in the key of ${randomRoot}?`;
    
    let intervalsToDisplay = randomScale.intervals.split(', ').map(s => s.trim());
    if (randomScale.intervals === 'All 12 notes') {
        intervalsToDisplay = [randomScale.intervals];
    } else if (!intervalsToDisplay.includes('R')) {
        intervalsToDisplay.unshift('R');
    }

    // Render diagrams
    updatePianoDisplay(dom.quizPianoContainer, intervalsToDisplay, true, randomRoot, 'dots');


    // Create answer buttons
    answerOptions.forEach(option => {
        const button = document.createElement('button');
        button.className = 'quiz-answer-button';
        button.textContent = option;
        button.addEventListener('click', () => handleAnswer(button));
        dom.quizAnswers.appendChild(button);
    });
}


/**
 * Generates a new interval identification question.
 */
function generateIntervalQuestion() {
    // Add a check to ensure all necessary DOM elements are present
    if (!dom.quizTitle || !dom.quizAnswers || !dom.quizFeedback || !dom.quizNextButton) {
        console.error("Quiz DOM elements are missing. Aborting question generation.");
        stopQuiz();
        return;
    }
    
    const { currentRootNote, currentScaleIntervals } = getState();

    if (!currentRootNote || !currentScaleIntervals || currentScaleIntervals.length <= 1 || currentScaleIntervals[0] === 'All 12 notes') {
        alert("Please select a key and a scale with at least one interval (besides the root) to start the Interval Quiz.");
        stopQuiz();
        return;
    }

    // 1. Clear previous state
    dom.quizTitle.textContent = 'Interval Identification Quiz';
    dom.quizAnswers.innerHTML = '';
    dom.quizFeedback.innerHTML = '';
    dom.quizFeedback.className = 'quiz-feedback';
    dom.quizNextButton.style.display = 'none';

    // 2. Use current scale and key
    const intervalsInScale = currentScaleIntervals.filter(i => i !== 'R');
    const currentScaleName = dom.card2.querySelector('.card-name')?.textContent || 'current scale';
    
    // 3. Select a random interval from the scale to be the answer
    correctAnswer = intervalsInScale[Math.floor(Math.random() * intervalsInScale.length)];
    
    // 4. Generate distractors from all possible intervals
    const distractors = new Set();
    while (distractors.size < 3) {
        const randomDistractorInterval = faces3[Math.floor(Math.random() * faces3.length)];
        // Add if it's not the correct answer and not the root
        if (randomDistractorInterval !== correctAnswer && randomDistractorInterval !== 'R') {
            distractors.add(randomDistractorInterval);
        }
    }

    // 5. Create and shuffle answer options
    const answerOptions = [correctAnswer, ...distractors];
    shuffleArray(answerOptions);

    // 6. Update the UI
    dom.quizQuestion.textContent = `What is the interval shown in the key of ${currentRootNote}?`;
    
    const intervalsToDisplay = ['R', correctAnswer];
    
    // Render the full scale as dots, then highlight the interval in question.
    updatePianoDisplay(dom.quizPianoContainer, currentScaleIntervals, true, null, 'dots', intervalsToDisplay);


    // Create answer buttons
    answerOptions.forEach(option => {
        const button = document.createElement('button');
        button.className = 'quiz-answer-button';
        button.textContent = option;
        button.addEventListener('click', () => handleAnswer(button));
        dom.quizAnswers.appendChild(button);
    });
}


/**
 * Handles the user selecting an answer.
 * @param {HTMLButtonElement} selectedButton The button that was clicked.
 */
function handleAnswer(selectedButton) {
    const selectedAnswer = selectedButton.textContent;
    questionsAsked++;

    const { currentScaleIntervals, currentRootNote } = getState();

    // Disable all answer buttons
    const answerButtons = dom.quizAnswers.querySelectorAll('button');
    answerButtons.forEach(button => {
        button.disabled = true;
        if (button.textContent === correctAnswer) {
            button.classList.add('correct');
        }
    });

    if (selectedAnswer === correctAnswer) {
        score++;
        dom.quizFeedback.textContent = 'Correct!';
        dom.quizFeedback.className = 'quiz-feedback correct';
        selectedButton.classList.add('correct');
    } else {
        dom.quizFeedback.textContent = `Incorrect. The correct answer was ${correctAnswer}.`;
        dom.quizFeedback.className = 'quiz-feedback incorrect';
        selectedButton.classList.add('incorrect');
    }

    // After answering, show the full scale with names, not just dots, to provide clear feedback.
    // The correct interval will be highlighted.
    if (currentQuizType === 'interval') {
        const highlightedIntervals = ['R', correctAnswer];
        updatePianoDisplay(dom.quizPianoContainer, currentScaleIntervals, true, currentRootNote, 'intervals', highlightedIntervals);
    }


    updateScore();
    dom.quizNextButton.style.display = 'block';
}


/**
 * Updates the score display.
 */
function updateScore() {
    dom.quizScore.textContent = `Score: ${score} / ${questionsAsked}`;
}

/**
 * Starts the scale identification quiz.
 */
export function startScaleQuiz() {
    score = 0;
    questionsAsked = 0;
    currentQuizType = 'scale';
    updateScore();
    dom.quizOverlay.style.display = 'flex';
    generateQuestion();
}

/**
 * Starts the interval identification quiz.
 */
export function startIntervalQuiz() {
    score = 0;
    questionsAsked = 0;
    currentQuizType = 'interval';
    updateScore();
    dom.quizOverlay.style.display = 'flex';
    // Re-create the diagrams to ensure they have the current fret span
    initQuizDiagrams();
    generateIntervalQuestion();
}

/**
 * Stops the quiz and hides the overlay.
 */
function stopQuiz() {
    dom.quizOverlay.style.display = 'none';
}

function initQuizDiagrams() {
    const { startFret, endFret } = getState();
    if (dom.quizFretboardContainer) {
        createFretboard(dom.quizFretboardContainer, 'quiz-fretboard', startFret, endFret);
    }
    createPiano(dom.quizPianoContainer, 'quiz-piano');
}

/**
 * Initializes the quiz module and sets up event listeners.
 */
export function initQuiz() {
    initQuizDiagrams();

    dom.quizCloseButton.addEventListener('click', stopQuiz);
    dom.quizNextButton.addEventListener('click', () => {
        if (currentQuizType === 'scale') {
            generateQuestion();
        } else if (currentQuizType === 'interval') {
            generateIntervalQuestion();
        }
    });
    dom.quizOverlay.addEventListener('click', (e) => {
        if (e.target === dom.quizOverlay) {
            stopQuiz();
        }
    });
}