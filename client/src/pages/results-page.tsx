import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Game, GameResult } from "@shared/schema";
import { Header } from "@/components/layout/header";
import { ResultsDisplay } from "@/components/results/results-display";
import { Loader2 } from "lucide-react";

export default function ResultsPage() {
  const { id } = useParams();
  const [, navigate] = useNavigate();
  const gameId = parseInt(id);
  const [latestResult, setLatestResult] = useState<GameResult | null>(null);
  
  const { data: game, isLoading: gameLoading } = useQuery<Game>({
    queryKey: [`/api/games/${gameId}`],
    enabled: !isNaN(gameId),
  });

  const { data: results, isLoading: resultsLoading } = useQuery<GameResult[]>({
    queryKey: ["/api/game-results"],
    enabled: !isNaN(gameId),
  });

  // Find the latest result for this game
  useEffect(() => {
    if (results && game) {
      const gameResults = results.filter(result => result.gameId === game.id);
      if (gameResults.length > 0) {
        // Sort by completedAt in descending order
        const sorted = [...gameResults].sort(
          (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        );
        setLatestResult(sorted[0]);
      }
    }
  }, [results, game]);

  useEffect(() => {
    if (isNaN(gameId)) {
      navigate("/");
    }
  }, [gameId, navigate]);

  // Handle back to dashboard
  const handleBack = () => {
    navigate("/");
  };

  const isLoading = gameLoading || resultsLoading;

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

  if (!game || !latestResult) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header showBackButton onBack={handleBack} />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6 text-center">
            <h2 className="text-2xl font-bold text-red-500 mb-4">Results Not Found</h2>
            <p className="text-neutral-600 mb-6">We couldn't find results for this game.</p>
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
        <ResultsDisplay 
          gameId={gameId} 
          game={game} 
          score={latestResult.score} 
          maxScore={latestResult.maxScore} 
        />
      </div>
    </div>
  );
}
