import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Game } from "@shared/schema";

interface MemoryGameProps {
  game: Game;
}

interface MemoryTile {
  id: number;
  isHighlighted: boolean;
  isSelected: boolean;
}

export function MemoryGame({ game }: MemoryGameProps) {
  const [, navigate] = useLocation();
  const [gameState, setGameState] = useState<"idle" | "sequence" | "input" | "complete">("idle");
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [tiles, setTiles] = useState<MemoryTile[]>([]);
  const maxScore = 5;

  const createGameResultMutation = useMutation({
    mutationFn: async (data: { gameId: number; score: number; maxScore: number }) => {
      const res = await apiRequest("POST", "/api/game-results", data);
      return await res.json();
    },
    onSuccess: (data) => {
      navigate(`/results/${game.id}`);
    },
  });

  // Initialize tiles
  useEffect(() => {
    const initialTiles = Array.from({ length: 9 }, (_, index) => ({
      id: index,
      isHighlighted: false,
      isSelected: false,
    }));
    setTiles(initialTiles);
  }, []);

  // Generate a random sequence based on level
  const generateSequence = useCallback(() => {
    const length = level + 1; // Sequence length increases with level
    const newSequence = Array.from({ length }, () => Math.floor(Math.random() * 9));
    setSequence(newSequence);
    return newSequence;
  }, [level]);

  // Show sequence to player
  const showSequence = useCallback(async (seq: number[]) => {
    setGameState("sequence");
    for (let i = 0; i < seq.length; i++) {
      setTiles(prev => 
        prev.map(tile => ({
          ...tile,
          isHighlighted: tile.id === seq[i],
        }))
      );
      // Wait for a moment
      await new Promise(resolve => setTimeout(resolve, 800));
      // Turn off highlight
      setTiles(prev => 
        prev.map(tile => ({
          ...tile,
          isHighlighted: false,
        }))
      );
      // Small pause between highlights
      if (i < seq.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    setGameState("input");
  }, []);

  // Start the game
  const startGame = async () => {
    setScore(0);
    setLevel(1);
    setPlayerInput([]);
    const newSequence = generateSequence();
    await showSequence(newSequence);
  };

  // Handle tile click during player input
  const handleTileClick = (tileId: number) => {
    if (gameState !== "input") return;

    const newInput = [...playerInput, tileId];
    setPlayerInput(newInput);
    
    // Highlight the clicked tile briefly
    setTiles(prev => 
      prev.map(tile => ({
        ...tile,
        isSelected: tile.id === tileId,
      }))
    );
    
    // Remove highlight after a short delay
    setTimeout(() => {
      setTiles(prev => 
        prev.map(tile => ({
          ...tile,
          isSelected: false,
        }))
      );
    }, 300);

    // Check if input matches sequence so far
    if (newInput[newInput.length - 1] !== sequence[newInput.length - 1]) {
      // Wrong input
      endGame();
      return;
    }

    // Check if player has completed the sequence
    if (newInput.length === sequence.length) {
      // Correct sequence
      setScore(score + 1);
      setPlayerInput([]);
      
      if (score + 1 >= maxScore) {
        // Game complete
        setGameState("complete");
        createGameResultMutation.mutate({
          gameId: game.id,
          score: score + 1,
          maxScore,
        });
      } else {
        // Next level
        setTimeout(() => {
          setLevel(level + 1);
          const newSequence = generateSequence();
          showSequence(newSequence);
        }, 1000);
      }
    }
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

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="font-heading text-2xl font-bold text-primary">{game.name}</CardTitle>
          <p className="text-neutral-600 mb-6">Remember the sequence of highlighted squares and repeat it back in the same order.</p>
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

          <div className="grid grid-cols-3 gap-4 mb-8">
            {tiles.map(tile => (
              <button
                key={tile.id}
                onClick={() => handleTileClick(tile.id)}
                disabled={gameState !== "input"}
                className={`h-24 rounded-lg shadow-inner-lg transition-colors duration-200 ${
                  tile.isHighlighted
                    ? "bg-primary/20"
                    : tile.isSelected
                    ? "bg-primary/30"
                    : "bg-neutral-100 hover:bg-primary/20"
                }`}
              ></button>
            ))}
          </div>
        </CardContent>

        <CardFooter className="p-0 flex justify-center">
          {gameState === "idle" && (
            <Button 
              onClick={startGame} 
              className="bg-primary text-white py-2 px-6 rounded-lg hover:bg-primary/90 transition"
            >
              Start Sequence
            </Button>
          )}
          {gameState === "sequence" && (
            <p className="text-neutral-600 font-medium">Watch the sequence...</p>
          )}
          {gameState === "input" && (
            <p className="text-neutral-600 font-medium">Your turn! Repeat the sequence.</p>
          )}
          {gameState === "complete" && (
            <Button 
              disabled={createGameResultMutation.isPending}
              className="bg-primary text-white py-2 px-6 rounded-lg hover:bg-primary/90 transition opacity-50 cursor-not-allowed"
            >
              Saving Results...
            </Button>
          )}
        </CardFooter>
      </Card>

      <Card className="bg-neutral-100 rounded-xl p-6">
        <CardTitle className="font-heading text-lg font-semibold mb-3">How to Play</CardTitle>
        <ul className="list-disc pl-5 text-neutral-600 space-y-2">
          <li>Watch the sequence of highlighted squares</li>
          <li>After the sequence finishes, click the squares in the same order</li>
          <li>Each correct sequence increases your score</li>
          <li>The sequences get longer as you progress</li>
        </ul>
      </Card>
    </div>
  );
}
