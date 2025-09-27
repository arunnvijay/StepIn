'use client';

interface ScoreMeterProps {
  score: number;
}

export function ScoreMeter({ score }: ScoreMeterProps) {
  const radius = 70;
  const maxScore = 900;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / maxScore) * circumference;

  let colorClass = 'stroke-destructive';
  if (score >= 800) colorClass = 'stroke-green-500';
  else if (score >= 600) colorClass = 'stroke-yellow-500';
  else if (score >= 400) colorClass = 'stroke-orange-500';

  return (
    <div className="relative flex items-center justify-center w-48 h-48 flex-shrink-0">
      <svg className="w-full h-full" viewBox="0 0 160 160">
        <circle
          className="stroke-current text-border"
          strokeWidth="12"
          fill="transparent"
          r={radius}
          cx="80"
          cy="80"
        />
        <circle
          className={`transition-all duration-1000 ease-out ${colorClass}`}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx="80"
          cy="80"
          transform="rotate(-90 80 80)"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-bold text-foreground">{score}</span>
        <span className="text-sm text-muted-foreground">/ 900</span>
      </div>
    </div>
  );
}
