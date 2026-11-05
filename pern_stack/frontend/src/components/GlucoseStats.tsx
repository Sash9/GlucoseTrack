"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";

type GlucoseProps = {
  glucose?: {
    id: number;
    value: number;
    trend_description: string; // "rising" | "falling" | "stable"
    timestamp: string;
  };
};

export function GlucoseStats({ glucose }: GlucoseProps) {
  // Safe reads with fallbacks
  const currentGlucose = glucose?.value; // number | undefined
  const trend = glucose?.trend_description as "rising" | "falling" | "stable" | undefined;

  const averageToday = 118;
  const timeInRange = 92; // percentage

  const getTrendIcon = () => {
    switch (trend) {
      case "rising":
        return <ArrowUpIcon className="h-4 w-4 text-red-500" />;
      case "falling":
        return <ArrowDownIcon className="h-4 w-4 text-green-500" />;
      default:
        return <MinusIcon className="h-4 w-4 text-yellow-500" />; // stable/unknown
    }
  };

  const getTrendText = () => {
    switch (trend) {
      case "rising":
        return "Rising";
      case "falling":
        return "Falling";
      default:
        return "Stable";
    }
  };

  // Accept number | undefined and return a class safely
  const getGlucoseStatusColor = (value: number | undefined) => {
    if (value === undefined) return "text-gray-400";
    if (value < 70) return "text-red-500";
    if (value > 180) return "text-red-500";
    return "text-green-500";
  };

  return (
    <Card className="col-span-2">
      <CardHeader className="pb-2">
        <CardTitle>Current Glucose</CardTitle>
        <CardDescription>Real-time glucose monitoring</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <div className="flex items-baseline">
              <span className={`text-4xl font-bold ${getGlucoseStatusColor(currentGlucose)}`}>
                {currentGlucose ?? "N/A"}
              </span>
              <span className="ml-1 text-sm text-muted-foreground">mg/dL</span>
            </div>
            <div className="mt-1 flex items-center">
              {getTrendIcon()}
              <span className="ml-1 text-sm">{getTrendText()}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">Today's Avg</span>
              <span className="text-xl font-medium">{averageToday} mg/dL</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">Time in Range</span>
              <span className="text-xl font-medium">{glucose?.timestamp}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
