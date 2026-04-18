import { useNavigate } from "react-router-dom";
import { scenarios } from "@/data/scenarios";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

const difficultyColors: Record<string, string> = {
  beginner: "bg-status-success/20 text-status-success border-status-success/30",
  intermediate: "bg-status-warning/20 text-status-warning border-status-warning/30",
  advanced: "bg-status-error/20 text-status-error border-status-error/30",
};

export default function ScenarioSelect() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-8 text-center">
        <h1 className="text-2xl font-bold text-foreground">LangGraph Architecture Simulator</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-lg mx-auto">
          Design AI agent architectures visually, then test them against real grading criteria.
          Master patterns like routing, evaluation loops, and context management.
        </p>
      </header>

      {/* Scenarios Grid */}
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenarios.map((scenario) => (
            <Card
              key={scenario.id}
              className="cursor-pointer group hover:border-primary/50 transition-all hover:shadow-md"
              onClick={() => navigate(`/simulator/${scenario.id}`)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 mb-1">
                  <Badge className={difficultyColors[scenario.difficulty] + " text-[10px] px-1.5 py-0 border"}>
                    {scenario.difficulty}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    {scenario.type}
                  </Badge>
                </div>
                <CardTitle className="text-sm group-hover:text-primary transition-colors">
                  {scenario.title}
                </CardTitle>
                <CardDescription className="text-xs">{scenario.subtitle}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground line-clamp-2">{scenario.brief}</p>
                <div className="flex items-center gap-1 mt-3 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  Start <ArrowRight className="h-3 w-3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
