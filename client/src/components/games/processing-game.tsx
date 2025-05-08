import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Game } from "@shared/schema";

interface ProcessingGameProps {
  game: Game;
}

interface SymbolMapping {
  symbol: string;
  number: number;
}

interface SymbolQuestion {
  symbol: string;
  answer: number;
  userAnswer: string;
  isCorrect: boolean | null;
}

export function ProcessingGame({ game }: ProcessingGameProps) {
  const [, navigate] = useLocation();
  const [gameState, setGameState] = useState<"idle" | "playing" | "complete">("idle");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [symbolMappings, setSymbolMappings] = useState<SymbolMapping[]>([]);
  const [questions, setQuestions] = useState<SymbolQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const maxScore = 6;

  const createGameResultMutation = useMutation({
    mutationFn: async (data: { gameId: number; score: number; maxScore: number }) => {
      const res = await apiRequest("POST", "/api/game-results", data);
      return await res.json();
    },
    onSuccess: (data) => {
      navigate(`/results/${game.id}`);
    },
  });

  // Initialize symbol mappings and questions
  useEffect(() => {
    const symbols = ['⭐', '▲', '●', '◆', '■'];
    const mappings = symbols.map((symbol, index) => ({
      symbol,
      number: index + 1,
    }));
    setSymbolMappings(mappings);

    // Create questions (random order of symbols)
    const shuffledSymbols = [...symbols];
    for (let i = shuffledSymbols.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledSymbols[i], shuffledSymbols[j]] = [shuffledSymbols[j], shuffledSymbols[i]];
    }

    const newQuestions = shuffledSymbols.map(symbol => ({
      symbol,
      answer: mappings.find(m => m.symbol === symbol)!.number,
      userAnswer: '',
      isCorrect: null,
    }));
    
    setQuestions(newQuestions);
  }, []);

  // Start the game
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setCurrentQuestionIndex(0);
    setQuestions(prev => prev.map(q => ({ ...q, userAnswer: '', isCorrect: null })));
    setGameState("playing");
    
    // Set focus on the input field
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 100);
    
    // Start timer
    timerRef.current = window.setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          endGame();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    
    // Allow only numbers
    if (value && !/^[0-9]$/.test(value)) {
      return;
    }
    
    setQuestions(prev => {
      const updated = [...prev];
      updated[currentQuestionIndex] = {
        ...updated[currentQuestionIndex],
        userAnswer: value,
      };
      return updated;
    });
    
    // If a number is entered, check the answer and move to next question
    if (value) {
      checkAnswerAndContinue(parseInt(value, 10));
    }
  };

  // Check answer and move to next question
  const checkAnswerAndContinue = (userAnswer: number) => {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = userAnswer === currentQuestion.answer;
    
    // Update question with result
    setQuestions(prev => {
      const updated = [...prev];
      updated[currentQuestionIndex] = {
        ...updated[currentQuestionIndex],
        userAnswer: userAnswer.toString(),
        isCorrect,
      };
      return updated;
    });
    
    // Update score if correct
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    // Move to next question or end game if all questions answered
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      
      // Clear input and focus
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.value = '';
          inputRef.current.focus();
        }
      }, 100);
    } else {
      // All questions answered
      endGame();
    }
  };

  // End game
  const endGame = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setGameState("complete");
    createGameResultMutation.mutate({
      gameId: game.id,
      score,
      maxScore,
    });
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="font-heading text-2xl font-bold text-accent">{game.name}</CardTitle>
          <p className="text-neutral-600 mb-6">Match symbols with numbers as quickly as possible according to the key.</p>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="flex items-center justify-between mb-6">
            <div className="text-neutral-600">
              <span className="font-bold">Score: {score}/{maxScore}</span>
            </div>
            <div className="text-neutral-600">
              <span className="font-bold">Time: {formatTime(timeLeft)}</span>
            </div>
          </div>

          <div className="bg-neutral-100 p-4 rounded-lg mb-6 flex justify-around">
            {symbolMappings.map((mapping) => (
              <div key={mapping.symbol} className="text-center">
                <div className="text-lg font-bold">{mapping.symbol}</div>
                <div>{mapping.number}</div>
              </div>
            ))}
          </div>

          {gameState === "playing" && (
            <div className="grid grid-cols-2 gap-4 mb-8">
              {questions.slice(0, 4).map((question, index) => (
                <div 
                  key={index} 
                  className={`bg-neutral-100 p-4 rounded-lg flex items-center justify-between ${
                    index === currentQuestionIndex ? 'ring-2 ring-accent' : ''
                  }`}
                >
                  <span className="text-xl">{question.symbol}</span>
                  <Input
                    ref={index === currentQuestionIndex ? inputRef : null}
                    type="text"
                    value={question.userAnswer}
                    onChange={handleInputChange}
                    disabled={index !== currentQuestionIndex}
                    className="w-16 py-1 px-3 border border-neutral-300 rounded-lg text-center"
                    placeholder="?"
                    maxLength={1}
                    readOnly={index < currentQuestionIndex}
                  />
                </div>
              ))}
            </div>
          )}

          {gameState === "idle" && (
            <div className="grid grid-cols-2 gap-4 mb-8">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="bg-neutral-100 p-4 rounded-lg flex items-center justify-between">
                  <span className="text-xl">{symbolMappings[index % symbolMappings.length].symbol}</span>
                  <Input
                    type="text"
                    className="w-16 py-1 px-3 border border-neutral-300 rounded-lg text-center"
                    placeholder="?"
                    disabled
                  />
                </div>
              ))}
            </div>
          )}

          {gameState === "complete" && (
            <div className="grid grid-cols-2 gap-4 mb-8">
              {questions.slice(0, 4).map((question, index) => (
                <div 
                  key={index} 
                  className={`bg-neutral-100 p-4 rounded-lg flex items-center justify-between ${
                    question.isCorrect ? 'bg-green-50' : question.isCorrect === false ? 'bg-red-50' : ''
                  }`}
                >
                  <span className="text-xl">{question.symbol}</span>
                  <Input
                    type="text"
                    value={question.userAnswer || '?'}
                    className={`w-16 py-1 px-3 border rounded-lg text-center ${
                      question.isCorrect ? 'border-green-500 text-green-600' : 
                      question.isCorrect === false ? 'border-red-500 text-red-600' : 'border-neutral-300'
                    }`}
                    readOnly
                  />
                </div>
              ))}
            </div>
          )}
        </CardContent>

        <CardFooter className="p-0 flex justify-center">
          {gameState === "idle" && (
            <Button 
              onClick={startGame} 
              className="bg-accent text-white py-2 px-6 rounded-lg hover:bg-accent/90 transition"
            >
              Start Test
            </Button>
          )}
          {gameState === "playing" && (
            <p className="text-neutral-600 font-medium">Match each symbol with its corresponding number</p>
          )}
          {gameState === "complete" && (
            <Button 
              disabled={createGameResultMutation.isPending}
              className="bg-accent text-white py-2 px-6 rounded-lg hover:bg-accent/90 transition opacity-50 cursor-not-allowed"
            >
              Saving Results...
            </Button>
          )}
        </CardFooter>
      </Card>

      <Card className="bg-neutral-100 rounded-xl p-6">
        <CardTitle className="font-heading text-lg font-semibold mb-3">How to Play</CardTitle>
        <ul className="list-disc pl-5 text-neutral-600 space-y-2">
          <li>Use the key at the top to match symbols with numbers</li>
          <li>Enter the corresponding number for each symbol shown</li>
          <li>Work as quickly and accurately as possible</li>
          <li>This game measures your processing speed</li>
        </ul>
      </Card>
    </div>
  );
}
