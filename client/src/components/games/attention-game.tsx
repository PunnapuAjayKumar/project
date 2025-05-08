import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Game } from "@shared/schema";

interface AttentionGameProps {
  game: Game;
}

interface LetterTile {
  id: number;
  letter: string;
  isTarget: boolean;
  isClicked: boolean;
}

export function AttentionGame({ game }: AttentionGameProps) {
  const [, navigate] = useLocation();
  const [gameState, setGameState] = useState<"idle" | "playing" | "complete">("idle");
  const [score, setScore] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [timeLeft, setTimeLeft] = useState(45);
  const timerRef = useRef<number | null>(null);
  const maxScore = 8;

  const createGameResultMutation = useMutation({
    mutationFn: async (data: { gameId: number; score: number; maxScore: number }) => {
      const res = await apiRequest("POST", "/api/game-results", data);
      return await res.json();
    },
    onSuccess: (data) => {
      navigate(`/results/${game.id}`);
    },
  });

  // Generate letters
  const generateLetters = useCallback(() => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const targetLetter = 'X';
    const numTiles = 18;
    const numTargets = 5; // Number of target letters (X)
    
    // Create array with non-target letters
    const nonTargetTiles = Array.from({ length: numTiles - numTargets }, (_, index) => ({
      id: index,
      letter: letters[Math.floor(Math.random() * letters.length)].replace(targetLetter, 'Y'), // Ensure no accidental targets
      isTarget: false,
      isClicked: false,
    }));
    
    // Create array with target letters
    const targetTiles = Array.from({ length: numTargets }, (_, index) => ({
      id: numTiles - numTargets + index,
      letter: targetLetter,
      isTarget: true,
      isClicked: false,
    }));
    
    // Combine and shuffle
    const allTiles = [...nonTargetTiles, ...targetTiles];
    for (let i = allTiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allTiles[i], allTiles[j]] = [allTiles[j], allTiles[i]];
    }
    
    return allTiles;
  }, []);

  // Initialize tiles
  useEffect(() => {
    const initialTiles = generateLetters();
    setTiles(initialTiles);
  }, [generateLetters]);

  // Start the game
  const startGame = () => {
    setScore(0);
    setTimeLeft(45);
    setTiles(generateLetters());
    setGameState("playing");
    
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

  // Handle tile click
  const handleTileClick = (tileId: number) => {
    if (gameState !== "playing") return;

    setTiles(prev => 
      prev.map(tile => {
        if (tile.id === tileId && !tile.isClicked) {
          // If it's a target letter and not already clicked
          if (tile.isTarget) {
            setScore(prevScore => {
              const newScore = prevScore + 1;
              if (newScore >= maxScore) {
                endGame();
              }
              return newScore;
            });
          }
          return { ...tile, isClicked: true };
        }
        return tile;
      })
    );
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
          <CardTitle className="font-heading text-2xl font-bold text-info">{game.name}</CardTitle>
          <p className="text-neutral-600 mb-6">Identify the letter 'X' among other letters as quickly as possible.</p>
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

          <div className="grid grid-cols-6 gap-3 mb-8">
            {tiles.map(tile => (
              <button
                key={tile.id}
                onClick={() => handleTileClick(tile.id)}
                disabled={gameState !== "playing" || tile.isClicked}
                className={`bg-neutral-100 h-16 flex items-center justify-center rounded-lg text-xl font-bold
                  ${tile.isClicked && tile.isTarget ? 'bg-info/20 text-info' : ''}
                  ${tile.isClicked && !tile.isTarget ? 'bg-neutral-200 text-neutral-400' : ''}
                  ${gameState === "playing" && !tile.isClicked ? 'hover:bg-neutral-200' : ''}
                `}
              >
                {tile.letter}
              </button>
            ))}
          </div>
        </CardContent>

        <CardFooter className="p-0 flex justify-center">
          {gameState === "idle" && (
            <Button 
              onClick={startGame} 
              className="bg-info text-white py-2 px-6 rounded-lg hover:bg-info/90 transition"
            >
              Start Task
            </Button>
          )}
          {gameState === "playing" && (
            <p className="text-neutral-600 font-medium">Find all the letter X's</p>
          )}
          {gameState === "complete" && (
            <Button 
              disabled={createGameResultMutation.isPending}
              className="bg-info text-white py-2 px-6 rounded-lg hover:bg-info/90 transition opacity-50 cursor-not-allowed"
            >
              Saving Results...
            </Button>
          )}
        </CardFooter>
      </Card>

      <Card className="bg-neutral-100 rounded-xl p-6">
        <CardTitle className="font-heading text-lg font-semibold mb-3">How to Play</CardTitle>
        <ul className="list-disc pl-5 text-neutral-600 space-y-2">
          <li>Click on each 'X' that you see in the grid</li>
          <li>Work as quickly and accurately as possible</li>
          <li>Points are earned for correct identifications</li>
          <li>The game measures your selective attention</li>
        </ul>
      </Card>
    </div>
  );
}
