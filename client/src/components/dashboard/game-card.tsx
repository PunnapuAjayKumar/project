import { Game } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const [, navigate] = useLocation();

  // Map game type to icon from Remix Icon
  const iconClass = `ri-${game.iconName}-line text-6xl text-${game.iconColor}`;

  const handleClick = () => {
    navigate(`/games/${game.id}`);
  };

  return (
    <div 
      className="game-card bg-white rounded-xl shadow hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer" 
      onClick={handleClick}
    >
      <div className={`h-40 bg-${game.iconColor}/10 p-6 flex items-center justify-center`}>
        <i className={iconClass}></i>
      </div>
      <div className="p-5">
        <h4 className="font-heading font-semibold text-lg mb-2">{game.name}</h4>
        <p className="text-neutral-600 text-sm mb-3">{game.description}</p>
        <div className="flex justify-between items-center">
          <span className={`text-xs bg-${game.iconColor}/10 text-${game.iconColor} py-1 px-2 rounded-full`}>
            Difficulty: {game.difficulty}
          </span>
          <span className="text-xs text-neutral-600">~{game.durationMinutes} min</span>
        </div>
      </div>
    </div>
  );
}
