import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Clock } from "lucide-react";

interface RecentSearchCardProps {
  title: string;
  matchPercentage: number;
  tags: string[];
  candidateCount: number;
  postedAt: string;
}

export function RecentSearchCard({
  title,
  matchPercentage,
  tags,
  candidateCount,
  postedAt,
}: RecentSearchCardProps) {
  return (
    <Card className="group hover:border-blue-500/50 transition-all duration-300 shadow-sm hover:shadow-md bg-white border-slate-100 min-w-[320px]">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h4 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">
            {title}
          </h4>
          <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 font-bold px-2 py-0.5 border">
            {matchPercentage}%
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="bg-slate-50 text-slate-600 border-slate-100 font-medium">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            <span>{candidateCount} candidates</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>{postedAt}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
