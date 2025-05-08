import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { GameResult, Game } from "@shared/schema";
import { format } from "date-fns";

export function RecentAssessments() {
  const { data: recentResults, isLoading: resultsLoading } = useQuery<GameResult[]>({
    queryKey: ["/api/game-results/recent"],
  });

  const { data: games, isLoading: gamesLoading } = useQuery<Game[]>({
    queryKey: ["/api/games"],
  });

  const isLoading = resultsLoading || gamesLoading;

  if (isLoading) {
    return (
      <Card className="bg-white rounded-xl shadow overflow-hidden mb-10">
        <CardHeader className="p-6 pb-0">
          <CardTitle className="font-heading text-xl font-semibold">Your Recent Assessments</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="h-12 bg-neutral-100 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getGameById = (id: number) => {
    return games?.find(game => game.id === id);
  };

  const getStatusBadge = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 80) {
      return (
        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-secondary/10 text-secondary">Strong</span>
      );
    } else if (percentage >= 65) {
      return (
        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-secondary/10 text-secondary">Improved</span>
      );
    } else {
      return (
        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-warning/10 text-warning">Needs Work</span>
      );
    }
  };

  // If no results yet
  if (!recentResults || recentResults.length === 0) {
    return (
      <Card className="bg-white rounded-xl shadow overflow-hidden mb-10">
        <CardHeader className="p-6 pb-0">
          <CardTitle className="font-heading text-xl font-semibold">Your Recent Assessments</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-neutral-600 text-center py-6">
            You haven't completed any assessments yet. Start playing games to see your results here!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white rounded-xl shadow overflow-hidden mb-10">
      <CardHeader className="p-6 pb-0">
        <CardTitle className="font-heading text-xl font-semibold">Your Recent Assessments</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-100">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-600 uppercase tracking-wider">Assessment Type</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-600 uppercase tracking-wider">Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-600 uppercase tracking-wider">Score</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-600 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-neutral-200">
            {recentResults.map((result) => {
              const game = getGameById(result.gameId);
              return (
                <tr key={result.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-neutral-900">{game?.name || 'Unknown Game'}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600">
                    {format(new Date(result.completedAt), 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600">
                    {result.score}/{result.maxScore}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(result.score, result.maxScore)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
