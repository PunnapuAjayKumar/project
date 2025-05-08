import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { Game } from "@shared/schema";

interface ResultsDisplayProps {
  gameId: number;
  game: Game;
  score: number;
  maxScore: number;
}

// Map game types to result data
const resultData = {
  memory: {
    title: "Memory Assessment Results",
    scoreInfo: {
      high: {
        title: "Strong Memory Skills",
        description: "Your performance indicates strong memory recall abilities.",
        details: [
          { name: "Visual Memory Recall", score: 85 },
          { name: "Sequential Memory", score: 82 },
          { name: "Working Memory Capacity", score: 88 },
        ],
        positives: [
          "Excellent at remembering visual information",
          "Strong ability to recall sequences",
          "Good working memory capacity",
        ],
        recommendations: [
          "Continue Memory Training",
          "Challenge yourself with harder exercises",
          "Explore complex memory techniques",
        ],
      },
      medium: {
        title: "Mild Memory Processing Challenge",
        description: "Your performance indicates some challenges with short-term memory processing.",
        details: [
          { name: "Visual Memory Recall", score: 70 },
          { name: "Sequential Memory", score: 65 },
          { name: "Working Memory Capacity", score: 80 },
        ],
        symptoms: [
          "Difficulty remembering sequences or lists",
          "Challenges following multi-step instructions",
          "Occasionally misplacing items",
          "Some difficulty recalling recent conversations",
        ],
        recommendations: [
          "Continue Memory Training",
          "Try Visualization Techniques",
          "Use Memory Aids",
        ],
      },
      low: {
        title: "Significant Memory Processing Challenge",
        description: "Your performance indicates meaningful challenges with memory processing.",
        details: [
          { name: "Visual Memory Recall", score: 55 },
          { name: "Sequential Memory", score: 50 },
          { name: "Working Memory Capacity", score: 60 },
        ],
        symptoms: [
          "Frequent difficulty remembering day-to-day information",
          "Challenges recalling sequences or instructions",
          "Often misplacing items or forgetting appointments",
          "Difficulty retaining new information",
        ],
        recommendations: [
          "Regular Memory Exercises",
          "Structured Memory Aids",
          "Environmental Modifications",
          "Consider Professional Assessment",
        ],
      },
    },
    color: "primary",
  },
  attention: {
    title: "Attention Assessment Results",
    scoreInfo: {
      high: {
        title: "Strong Attention Skills",
        description: "Your performance indicates strong attention and focus abilities.",
        details: [
          { name: "Sustained Attention", score: 85 },
          { name: "Selective Attention", score: 90 },
          { name: "Response Consistency", score: 82 },
        ],
        positives: [
          "Excellent ability to maintain focus over time",
          "Strong filtering of distractions",
          "Consistent response to stimuli",
        ],
        recommendations: [
          "Continue Attention Training",
          "Challenge with dual-task exercises",
          "Practice mindfulness to further enhance focus",
        ],
      },
      medium: {
        title: "Moderate Attention Deficit Pattern",
        description: "Your performance indicates some challenges with sustained attention and focus.",
        details: [
          { name: "Sustained Attention", score: 55 },
          { name: "Selective Attention", score: 65 },
          { name: "Response Consistency", score: 68 },
        ],
        symptoms: [
          "Difficulty maintaining focus on tasks, especially routine ones",
          "Being easily distracted by environmental stimuli",
          "Challenges with organization and time management",
          "Difficulty following through on tasks to completion",
        ],
        recommendations: [
          "Regular Attention Training",
          "Environmental Modifications",
          "Task Breakdown Techniques",
        ],
      },
      low: {
        title: "Significant Attention Deficit Pattern",
        description: "Your performance indicates meaningful challenges with attention and focus.",
        details: [
          { name: "Sustained Attention", score: 40 },
          { name: "Selective Attention", score: 45 },
          { name: "Response Consistency", score: 52 },
        ],
        symptoms: [
          "Significant difficulty staying focused on tasks",
          "High distractibility in various environments",
          "Struggles with planning and organization",
          "Impulsivity and difficulty waiting for turns",
          "Frequently shifting between unfinished tasks",
        ],
        recommendations: [
          "Structured Daily Routine",
          "Distraction-Free Environment",
          "Break Tasks Into Small Steps",
          "Consider Professional Assessment",
        ],
      },
    },
    color: "info",
  },
  processing: {
    title: "Processing Speed Assessment Results",
    scoreInfo: {
      high: {
        title: "Strong Processing Speed",
        description: "Your performance indicates excellent information processing speed.",
        details: [
          { name: "Visual Processing Speed", score: 88 },
          { name: "Symbol-Number Association", score: 85 },
          { name: "Processing Accuracy", score: 82 },
        ],
        positives: [
          "Quick visual information processing",
          "Rapid association between symbols and meaning",
          "High accuracy while maintaining speed",
        ],
        recommendations: [
          "Continue Processing Speed Training",
          "Challenge with more complex associations",
          "Explore timed cognitive exercises",
        ],
      },
      medium: {
        title: "Moderate Processing Speed Delay",
        description: "Your performance indicates some challenges with information processing speed.",
        details: [
          { name: "Visual Processing Speed", score: 60 },
          { name: "Symbol-Number Association", score: 55 },
          { name: "Processing Accuracy", score: 62 },
        ],
        symptoms: [
          "Taking longer to complete tasks than peers",
          "Difficulty keeping up with fast-paced conversations",
          "Challenges with reading comprehension and note-taking",
          "Feeling overwhelmed in situations requiring quick responses",
        ],
        recommendations: [
          "Regular Speed Training",
          "Allow Extra Time",
          "Visual Organization Strategies",
        ],
      },
      low: {
        title: "Significant Processing Speed Delay",
        description: "Your performance indicates meaningful challenges with processing speed.",
        details: [
          { name: "Visual Processing Speed", score: 42 },
          { name: "Symbol-Number Association", score: 40 },
          { name: "Processing Accuracy", score: 45 },
        ],
        symptoms: [
          "Significantly slower completion of tasks compared to peers",
          "Difficulty following conversations, especially in groups",
          "Challenges with reading fluency and comprehension",
          "Slow response time in various situations",
          "Difficulty multitasking or switching between activities",
        ],
        recommendations: [
          "Consistent Processing Speed Exercises",
          "Additional Time for Tasks",
          "Simplify and Structure Information",
          "Consider Professional Assessment",
        ],
      },
    },
    color: "accent",
  },
  "problem-solving": {
    title: "Problem-Solving Assessment Results",
    scoreInfo: {
      high: {
        title: "Strong Problem-Solving Abilities",
        description: "Your performance indicates excellent problem-solving skills.",
        details: [
          { name: "Pattern Recognition", score: 85 },
          { name: "Logical Reasoning", score: 80 },
          { name: "Sequential Thinking", score: 78 },
        ],
        positives: [
          "Excel at finding solutions to complex problems",
          "Identify patterns and relationships effectively",
          "Approach challenges methodically",
          "Make well-reasoned decisions",
        ],
        recommendations: [
          "Challenge Yourself",
          "Apply Skills in Various Contexts",
          "Consider Strategic Games",
        ],
      },
      medium: {
        title: "Moderate Problem-Solving Challenges",
        description: "Your performance indicates some challenges with problem-solving skills.",
        details: [
          { name: "Pattern Recognition", score: 65 },
          { name: "Logical Reasoning", score: 62 },
          { name: "Sequential Thinking", score: 60 },
        ],
        symptoms: [
          "Occasional difficulty identifying patterns in information",
          "Some challenges with applying logic to complex situations",
          "Prefer straightforward problems with clear solutions",
          "Sometimes struggle with planning multi-step solutions",
        ],
        recommendations: [
          "Regular Problem-Solving Exercises",
          "Practice Breaking Down Problems",
          "Learn Structured Problem-Solving Methods",
        ],
      },
      low: {
        title: "Significant Problem-Solving Challenges",
        description: "Your performance indicates meaningful challenges with problem-solving abilities.",
        details: [
          { name: "Pattern Recognition", score: 45 },
          { name: "Logical Reasoning", score: 48 },
          { name: "Sequential Thinking", score: 42 },
        ],
        symptoms: [
          "Difficulty identifying patterns or relationships between concepts",
          "Challenges applying logical reasoning to problems",
          "Struggles planning a sequence of steps to solve problems",
          "Difficulty adapting to new or unfamiliar problem types",
          "Tends to rely on trial-and-error rather than systematic approaches",
        ],
        recommendations: [
          "Start with Simple, Structured Problems",
          "Practice Explicit Problem-Solving Steps",
          "Visual Problem-Solving Techniques",
          "Consider Professional Assessment",
        ],
      },
    },
    color: "secondary",
  },
};

export function ResultsDisplay({ gameId, game, score, maxScore }: ResultsDisplayProps) {
  const [, navigate] = useLocation();
  
  // Get game type data
  const gameData = resultData[game.type as keyof typeof resultData];
  
  // Determine skill level based on score percentage
  const scorePercentage = (score / maxScore) * 100;
  let skillLevel: "high" | "medium" | "low";
  
  if (scorePercentage >= 80) {
    skillLevel = "high";
  } else if (scorePercentage >= 60) {
    skillLevel = "medium";
  } else {
    skillLevel = "low";
  }
  
  const resultInfo = gameData.scoreInfo[skillLevel];
  const colorClass = `text-${gameData.color}`;
  const bgColorClass = `bg-${gameData.color}/10`;
  
  const handleBackToDashboard = () => {
    navigate("/");
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <CardHeader className="p-0 mb-8 text-center">
          <CardTitle className={`font-heading text-2xl font-bold mb-2 ${colorClass}`}>{gameData.title}</CardTitle>
          <p className="text-neutral-600">Based on your performance in the {game.name} game</p>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="mb-8">
            <div className="flex justify-center mb-6">
              <div className={`h-32 w-32 rounded-full ${bgColorClass} flex items-center justify-center`}>
                <span className={`text-3xl font-bold ${colorClass}`}>{scorePercentage.toFixed(0)}%</span>
              </div>
            </div>
            <div className="text-center">
              <h3 className="font-heading text-xl font-semibold mb-2">{resultInfo.title}</h3>
              <p className="text-neutral-600">{resultInfo.description}</p>
            </div>
          </div>

          <div className="border-t border-neutral-200 pt-6">
            <h4 className="font-heading font-semibold mb-4">Detailed Analysis</h4>
            <div className="space-y-4">
              {resultInfo.details.map((detail) => (
                <div key={detail.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{detail.name}</span>
                    <span className="text-sm text-neutral-600">{detail.score}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div 
                      className={`${colorClass.replace('text', 'bg')} rounded-full h-2`} 
                      style={{ width: `${detail.score}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <CardTitle className="font-heading text-lg font-semibold mb-4">What This Means</CardTitle>
        <CardContent className="p-0">
          <p className="text-neutral-600 mb-4">
            {skillLevel === "high" 
              ? `Your results indicate strong ${game.type} abilities. This is a cognitive strength area for you.` 
              : `Your results suggest ${skillLevel === "medium" ? "some" : "significant"} challenges with ${game.type}. This is common and can be improved with practice.`}
          </p>
          
          <p className="text-neutral-600 mb-4">
            {skillLevel === "high" 
              ? "People with similar patterns often exhibit:" 
              : "People with similar patterns may experience:"}
          </p>
          
          <ul className="list-disc pl-5 text-neutral-600 mb-6 space-y-2">
            {skillLevel === "high" 
              ? resultInfo.positives.map((item, index) => <li key={index}>{item}</li>)
              : resultInfo.symptoms.map((item, index) => <li key={index}>{item}</li>)}
          </ul>
          
          <div className="bg-info/10 p-4 rounded-lg">
            <p className="text-info font-medium">
              This is not a medical diagnosis. If you have concerns about your {game.type} abilities, please consult a healthcare professional.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white rounded-xl shadow-lg p-6">
        <CardTitle className="font-heading text-lg font-semibold mb-4">Recommended Next Steps</CardTitle>
        <CardContent className="p-0">
          <div className="space-y-4">
            {resultInfo.recommendations.map((recommendation, index) => (
              <div className="flex" key={index}>
                <div className={`mr-4 ${colorClass}`}>
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-medium mb-1">{recommendation}</h4>
                  <p className="text-sm text-neutral-600">
                    {index === 0 
                      ? `Regular practice with ${game.type} games can help strengthen these skills.`
                      : index === 1
                      ? `Using targeted strategies can improve your ${game.type} abilities over time.`
                      : `Implementing supportive techniques in daily life can make a significant difference.`}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Button
              onClick={handleBackToDashboard}
              className={`bg-${gameData.color} text-white py-2 px-6 rounded-lg hover:bg-${gameData.color}/90 transition`}
            >
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
