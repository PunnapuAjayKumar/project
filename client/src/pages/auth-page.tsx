import { useEffect } from "react";
import { useLocation } from "wouter";
import { AuthForms } from "@/components/auth/auth-forms";
import { useAuth } from "@/hooks/use-auth";

export default function AuthPage() {
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (user && !isLoading) {
      navigate("/");
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-neutral-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="order-2 md:order-1">
          <AuthForms />
        </div>
        <div className="order-1 md:order-2 bg-gradient-to-br from-primary to-primary/80 p-8 rounded-xl shadow-lg text-white">
          <h2 className="text-3xl font-bold mb-4">Welcome to CogniTrain</h2>
          <p className="mb-4">
            Discover your cognitive strengths and areas for improvement through our engaging, research-based assessment games.
          </p>
          <div className="space-y-4 mt-6">
            <div className="flex items-start">
              <div className="bg-white/20 p-2 rounded-full mr-3">
                <i className="ri-brain-line text-xl"></i>
              </div>
              <div>
                <h3 className="font-bold">Cognitive Assessment</h3>
                <p className="text-sm opacity-90">Test memory, attention, processing speed, and problem-solving abilities</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-white/20 p-2 rounded-full mr-3">
                <i className="ri-pie-chart-line text-xl"></i>
              </div>
              <div>
                <h3 className="font-bold">Personalized Insights</h3>
                <p className="text-sm opacity-90">Receive detailed analysis of your cognitive profile</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-white/20 p-2 rounded-full mr-3">
                <i className="ri-line-chart-line text-xl"></i>
              </div>
              <div>
                <h3 className="font-bold">Progress Tracking</h3>
                <p className="text-sm opacity-90">Monitor your improvements over time with regular training</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
