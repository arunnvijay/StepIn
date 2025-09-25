'use client';

import { useEffect, useState } from 'react';
import { getRecommendationsAction } from '@/app/actions';
import type { ProcessedData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb } from 'lucide-react';

interface RecommendationsProps {
  processedData: ProcessedData;
}

export function Recommendations({ processedData }: RecommendationsProps) {
  const [recommendations, setRecommendations] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecommendations() {
      if (!processedData) return;
      try {
        const result = await getRecommendationsAction(
          processedData.formData,
          processedData.scoreResult,
          processedData.docCounts
        );
        setRecommendations(result.recommendations);
      } catch (error) {
        console.error("Failed to fetch recommendations:", error);
        setRecommendations(["There was an error generating recommendations. Please try again later."]);
      } finally {
        setLoading(false);
      }
    }
    fetchRecommendations();
  }, [processedData]);

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-5/6" />
        <Skeleton className="h-6 w-full" />
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return <p>No recommendations available at this time.</p>;
  }

  return (
    <ul className="space-y-3 list-none">
      {recommendations.map((rec, index) => (
        <li key={index} className="flex items-start gap-3">
            <div className="bg-primary/20 rounded-full p-1.5 mt-0.5">
                <Lightbulb className="h-4 w-4 text-primary-foreground" />
            </div>
          <span>{rec}</span>
        </li>
      ))}
    </ul>
  );
}
