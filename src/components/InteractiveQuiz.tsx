import React, { useState } from 'react';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: '1. How many numbers can one bit remember at a time?',
    options: ['Only 1 number (either 0 or 1)', '10 numbers at the same time', '100 numbers'],
    correctIndex: 0,
    explanation: 'A one-bit memory holds exactly one binary value: either 0 or 1.',
  },
  {
    id: 2,
    question: '2. What happens when SAVE is OFF (0)?',
    options: [
      'The memory erases everything to 0',
      'The memory keeps its old stored value',
      'DATA automatically changes the output',
    ],
    correctIndex: 1,
    explanation: 'When SAVE is OFF, the memory box stays locked and keeps its previous number.',
  },
  {
    id: 3,
    question: '3. What happens when DATA is 1 and SAVE is ON when CLOCK is pressed?',
    options: [
      'The memory saves 1 and the bulb turns ON',
      'Nothing happens',
      'The memory saves 0',
    ],
    correctIndex: 0,
    explanation: 'With SAVE ON, pressing CLOCK lets the new DATA (1) enter and light up the bulb!',
  },
  {
    id: 4,
    question: '4. Can changing DATA alone change the memory?',
    options: [
      'Yes, it changes immediately',
      'No! You also need SAVE ON and a CLOCK press',
    ],
    correctIndex: 1,
    explanation: 'Changing DATA only picks a number. Memory updates only on a CLOCK rising edge when SAVE is ON.',
  },
  {
    id: 5,
    question: '5. What does the CLOCK button do?',
    options: [
      'It tells the memory box "Do it now!" on the rising edge',
      'It turns off the computer',
      'It picks whether DATA is 0 or 1',
    ],
    correctIndex: 0,
    explanation: 'CLOCK gives the timing signal (0 → 1 → 0) that tells the memory when to update.',
  },
];

export const InteractiveQuiz: React.FC = () => {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.reduce((sum, q) => {
    return sum + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelect = (questionId: number, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleResetQuiz = () => {
    setAnswers({});
  };

  return (
    <section className="panel quiz-panel" aria-label="Interactive Memory Quiz">
      <div className="panel-heading">
        <div>
          <h2>Quick Fun Quiz</h2>
          <p className="panel-subtitle">
            Test what you learned! Score: <strong>{correctCount}</strong> / {QUIZ_QUESTIONS.length}
            {answeredCount === QUIZ_QUESTIONS.length ? ' — Great job!' : ''}
          </p>
        </div>
        {answeredCount > 0 && (
          <button type="button" className="btn btn-sm btn-secondary" onClick={handleResetQuiz}>
            ↺ Reset Quiz
          </button>
        )}
      </div>

      <div className="quiz-grid">
        {QUIZ_QUESTIONS.map((q) => {
          const chosen = answers[q.id];
          const hasAnswered = chosen !== undefined;
          const isCorrect = chosen === q.correctIndex;

          return (
            <article key={q.id} className="quiz-card">
              <h3>{q.question}</h3>
              <div className="quiz-options">
                {q.options.map((opt, idx) => {
                  const isPicked = chosen === idx;
                  let stateClass = '';
                  if (hasAnswered) {
                    if (idx === q.correctIndex) stateClass = 'is-correct';
                    else if (isPicked) stateClass = 'is-wrong';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`quiz-option-btn ${isPicked ? 'is-picked' : ''} ${stateClass}`}
                      onClick={() => handleSelect(q.id, idx)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <p className={`quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                  <strong>{isCorrect ? '✓ Correct! ' : '✗ Try again! '}</strong>
                  {q.explanation}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
