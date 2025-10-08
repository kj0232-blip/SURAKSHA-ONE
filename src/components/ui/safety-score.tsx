import React from 'react';
import { Shield, ShieldCheck, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafetyScoreProps {
  score: number;
  className?: string;
}

export function SafetyScore({ score, className }: SafetyScoreProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-emergency';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <ShieldCheck className="h-6 w-6" />;
    if (score >= 60) return <Shield className="h-6 w-6" />;
    return <ShieldAlert className="h-6 w-6" />;
  };

  const getScoreText = (score: number) => {
    if (score >= 80) return 'Safe';
    if (score >= 60) return 'Caution';
    return 'High Risk';
  };

  return (
    <div className={cn("flex items-center gap-3 p-4 rounded-lg bg-card border", className)}>
      <div className={cn("flex items-center justify-center", getScoreColor(score))}>
        {getScoreIcon(score)}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">Safety Score</span>
          <span className={cn("text-lg font-bold", getScoreColor(score))}>{score}/100</span>
        </div>
        <div className="mt-1 h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full transition-all duration-700 ease-out",
              score >= 80 ? "bg-success" : score >= 60 ? "bg-warning" : "bg-emergency"
            )}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className={cn("text-xs font-medium mt-1", getScoreColor(score))}>
          {getScoreText(score)}
        </span>
      </div>
    </div>
  );
}