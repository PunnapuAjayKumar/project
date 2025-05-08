import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/layout/header";
import { GameCard } from "@/components/dashboard/game-card";
import { ProgressOverview } from "@/components/dashboard/progress-overview";
import { RecentAssessments } from "@/components/dashboard/recent-assessments";
import { useQuery } from "@tanstack/react-query";
import { Game } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: games, isLoading } = useQuery<Game[]>({
    queryKey: ["/api/games"],
  });

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-10">
          <h2 className="font-heading text-2xl font-bold mb-2">
            Welcome back, <span className="text-primary">{user?.name || 'User'}</span>!
          </h2>
          <p className="text-neutral-600">Continue your cognitive retraining journey</p>
        </div>

        {/* Progress Overview */}
        <ProgressOverview />

        {/* Games Section */}
        <h3 className="font-heading text-xl font-semibold mb-6">Cognitive Training Games</h3>
        
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl shadow animate-pulse">
                <div className="h-40 bg-neutral-100"></div>
                <div className="p-5">
                  <div className="h-5 bg-neutral-100 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-neutral-100 rounded w-full mb-3"></div>
                  <div className="h-4 bg-neutral-100 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {games?.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}

        {/* Recent Assessments */}
        <RecentAssessments />
      </div>
    </div>
  );
}
