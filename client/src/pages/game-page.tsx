import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Game } from "@shared/schema";
import { Header } from "@/components/layout/header";
import { MemoryGame } from "@/components/games/memory-game";
import { AttentionGame } from "@/components/games/attention-game";
import { ProcessingGame } from "@/components/games/processing-game";
import { ProblemSolvingGame } from "@/components/games/problem-solving-game";
import { Loader2 } from "lucide-react";

export default function GamePage() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const gameId = parseInt(id);
  
  const { data: game, isLoading, error } = useQuery<Game>({
    queryKey: [`/api/games/${gameId}`],
    enabled: !isNaN(gameId),
  });

  useEffect(() => {
    if (isNaN(gameId)) {
      navigate("/");
    }
  }, [gameId, navigate]);

  // Handle back to dashboard
  const handleBack = () => {
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header showBackButton onBack={handleBack} />
        <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header showBackButton onBack={handleBack} />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6 text-center">
            <h2 className="text-2xl font-bold text-red-500 mb-4">Game Not Found</h2>
            <p className="text-neutral-600 mb-6">The game you requested could not be found.</p>
            <button 
              onClick={handleBack}
              className="bg-primary text-white py-2 px-6 rounded-lg hover:bg-primary/90 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header showBackButton onBack={handleBack} />
      
      <div className="container mx-auto px-4 py-8">
        {game.type === "memory" && <MemoryGame game={game} />}
        {game.type === "attention" && <AttentionGame game={game} />}
        {game.type === "processing" && <ProcessingGame game={game} />}
        {game.type === "problem-solving" && <ProblemSolvingGame game={game} />}
      </div>
    </div>
  );
}
