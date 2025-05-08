import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { UserStat } from "@shared/schema";

export function ProgressOverview() {
  const { data: stats, isLoading } = useQuery<UserStat>({
    queryKey: ["/api/user-stats"],
  });

  if (isLoading) {
    return (
      <Card className="bg-white rounded-xl shadow p-6 mb-10">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="font-heading text-lg font-semibold">Your Progress</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="bg-neutral-100 rounded-lg p-4 text-center animate-pulse">
                <div className="h-4 bg-neutral-200 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-6 bg-neutral-200 rounded w-1/2 mx-auto"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white rounded-xl shadow p-6 mb-10">
      <CardHeader className="p-0 mb-4">
        <CardTitle className="font-heading text-lg font-semibold">Your Progress</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-neutral-100 rounded-lg p-4 text-center">
            <p className="text-sm text-neutral-600">Games Completed</p>
            <p className="text-2xl font-bold text-primary">{stats?.gamesCompleted || 0}</p>
          </div>
          <div className="bg-neutral-100 rounded-lg p-4 text-center">
            <p className="text-sm text-neutral-600">Streak</p>
            <p className="text-2xl font-bold text-primary">{stats?.streakDays || 0} days</p>
          </div>
          <div className="bg-neutral-100 rounded-lg p-4 text-center">
            <p className="text-sm text-neutral-600">Total Time</p>
            <p className="text-2xl font-bold text-primary">
              {Math.floor((stats?.totalTimeMinutes || 0) / 60)}h {(stats?.totalTimeMinutes || 0) % 60}m
            </p>
          </div>
          <div className="bg-neutral-100 rounded-lg p-4 text-center">
            <p className="text-sm text-neutral-600">Improvement</p>
            <p className="text-2xl font-bold text-secondary">
              {stats?.improvementPercentage ? `+${stats.improvementPercentage}%` : "N/A"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
