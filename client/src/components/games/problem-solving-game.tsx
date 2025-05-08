import { useState, useEffect } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Game } from "@shared/schema";

interface ProblemSolvingGameProps {
  game: Game;
}

interface Question {
  id: number;
  question: string;
  sequence: string;
  options: string[];
  correctAnswer: string;
  userAnswer: string | null;
}

export function ProblemSolvingGame({ game }: ProblemSolvingGameProps) {
  const [, navigate] = useLocation();
  const [gameState, setGameState] = useState<"idle" | "playing" | "complete">("idle");
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const maxScore = 7;

  const createGameResultMutation = useMutation({
    mutationFn: async (data: { gameId: number; score: number; maxScore: number }) => {
      const res = await apiRequest("POST", "/api/game-results", data);
      return await res.json();
    },
    onSuccess: (data) => {
      navigate(`/results/${game.id}`);
    },
  });

  // Generate questions
  useEffect(() => {
    const sampleQuestions: Question[] = [
      {
        id: 1,
        question: "What number continues this sequence?",
        sequence: "2, 5, 11, 23, ?",
        options: ["41", "46", "47", "50"],
        correctAnswer: "47",
        userAnswer: null,
      },
      {
        id: 2,
        question: "Which shape comes next in this pattern?",
        sequence: "◯, □, △, ◯, □, ?",
        options: ["◯", "□", "△", "♦"],
        correctAnswer: "△",
        userAnswer: null,
      },
      {
        id: 3,
        question: "Complete the analogy: Book is to Read as Food is to...",
        sequence: "",
        options: ["Cook", "Eat", "Taste", "Serve"],
        correctAnswer: "Eat",
        userAnswer: null,
      },
      {
        id: 4,
        question: "If all Blips are Blops, and some Blops are Blaps, then:",
        sequence: "",
        options: [
          "All Blips are Blaps",
          "Some Blips are Blaps",
          "No Blips are Blaps",
          "Cannot be determined"
        ],
        correctAnswer: "Some Blips are Blaps",
        userAnswer: null,
      },
      {
        id: 5,
        question: "Continue this letter pattern: A, C, F, J, ?",
        sequence: "",
        options: ["M", "N", "O", "P"],
        correctAnswer: "O",
        userAnswer: null,
      },
      {
        id: 6,
        question: "If it takes 5 machines 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?",
        sequence: "",
        options: ["5 minutes", "20 minutes", "100 minutes", "500 minutes"],
        correctAnswer: "5 minutes",
        userAnswer: null,
      },
      {
        id: 7,
        question: "Which number does not belong in this series? 2, 3, 5, 8, 12, 17, 23",
        sequence: "",
        options: ["3", "8", "12", "17"],
        correctAnswer: "12",
        userAnswer: null,
      },
    ];
    
    setQuestions(sampleQuestions);
  }, []);

  // Start the game
  const startGame = () => {
    setScore(0);
    setLevel(1);
    setCurrentQuestionIndex(0);
    setQuestions(prev => prev.map(q => ({ ...q, userAnswer: null })));
    setGameState("playing");
  };

  // Handle option selection
  const handleOptionSelect = (option: string) => {
    if (gameState !== "playing") return;

    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = option === currentQuestion.correctAnswer;
    
    // Update question with user's answer
    setQuestions(prev => {
      const updated = [...prev];
      updated[currentQuestionIndex] = {
        ...updated[currentQuestionIndex],
        userAnswer: option,
      };
      return updated;
    });
    
    // Update score if correct
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    // Move to next question or end game
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setLevel(prev => prev + 1);
      } else {
        endGame();
      }
    }, 1000);
  };

  // End game
  const endGame = () => {
    setGameState("complete");
    createGameResultMutation.mutate({
      gameId: game.id,
      score,
      maxScore,
    });
  };

  // Get current question
  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="font-heading text-2xl font-bold text-secondary">{game.name}</CardTitle>
          <p className="text-neutral-600 mb-6">Solve puzzles by identifying patterns and applying logical reasoning.</p>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="flex items-center justify-between mb-6">
            <div className="text-neutral-600">
              <span className="font-bold">Score: {score}/{maxScore}</span>
            </div>
            <div className="text-neutral-600">
              <span className="font-bold">Level: {level}</span>
            </div>
          </div>

          {gameState === "playing" && currentQuestion && (
            <div className="bg-neutral-100 p-6 rounded-lg mb-6">
              <p className="font-medium mb-4">{currentQuestion.question}</p>
              
              {currentQuestion.sequence && (
                <div className="flex items-center justify-center text-xl font-bold space-x-4 mb-6">
                  {currentQuestion.sequence}
                </div>
              )}
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {currentQuestion.options.map(option => (
                  <button
                    key={option}
                    onClick={() => handleOptionSelect(option)}
                    className={`py-2 px-4 rounded-lg border transition-colors ${
                      currentQuestion.userAnswer === option
                        ? currentQuestion.userAnswer === currentQuestion.correctAnswer
                          ? 'bg-green-100 border-green-500 text-green-700'
                          : 'bg-red-100 border-red-500 text-red-700'
                        : 'bg-white border-neutral-200 hover:bg-secondary/10'
                    }`}
                    disabled={currentQuestion.userAnswer !== null}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {gameState === "idle" && questions.length > 0 && (
            <div className="bg-neutral-100 p-6 rounded-lg mb-6">
              <p className="font-medium mb-4">{questions[0].question}</p>
              
              {questions[0].sequence && (
                <div className="flex items-center justify-center text-xl font-bold space-x-4 mb-6">
                  {questions[0].sequence}
                </div>
              )}
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {questions[0].options.map(option => (
                  <button
                    key={option}
                    className="bg-white py-2 px-4 rounded-lg border border-neutral-200 hover:bg-secondary/10"
                    disabled
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {gameState === "complete" && (
            <div className="bg-neutral-100 p-6 rounded-lg mb-6 text-center">
              <p className="font-medium mb-4">
                Game completed! Your score: {score}/{maxScore}
              </p>
            </div>
          )}
        </CardContent>

        <CardFooter className="p-0 flex justify-center">
          {gameState === "idle" && (
            <Button 
              onClick={startGame} 
              className="bg-secondary text-white py-2 px-6 rounded-lg hover:bg-secondary/90 transition"
            >
              Start Game
            </Button>
          )}
          {gameState === "playing" && (
            <p className="text-neutral-600 font-medium">Select the correct answer</p>
          )}
          {gameState === "complete" && (
            <Button 
              disabled={createGameResultMutation.isPending}
              className="bg-secondary text-white py-2 px-6 rounded-lg hover:bg-secondary/90 transition opacity-50 cursor-not-allowed"
            >
              Saving Results...
            </Button>
          )}
        </CardFooter>
      </Card>

      <Card className="bg-neutral-100 rounded-xl p-6">
        <CardTitle className="font-heading text-lg font-semibold mb-3">How to Play</CardTitle>
        <ul className="list-disc pl-5 text-neutral-600 space-y-2">
          <li>Analyze each puzzle carefully to identify patterns</li>
          <li>Select the answer that correctly completes the pattern</li>
          <li>Each level increases in difficulty</li>
          <li>This game measures reasoning and problem-solving abilities</li>
        </ul>
      </Card>
    </div>
  );
}
