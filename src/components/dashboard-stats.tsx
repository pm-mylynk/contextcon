import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatItemProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconColor: string;
  bgColor: string;
}

function StatItem({ label, value, icon: Icon, iconColor, bgColor }: StatItemProps) {
  return (
    <Card className="border-none shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex flex-col gap-4">
          <div className={cn("p-2.5 rounded-xl w-fit", bgColor)}>
            <Icon className={cn("h-5 w-5", iconColor)} />
          </div>
          <div className="space-y-1">
            <h3 className="text-3xl font-bold tracking-tight text-slate-900">{value}</h3>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import { Search, Users, Target, Briefcase } from "lucide-react";

export function DashboardStats() {
  const stats = [
    {
      label: "Total Searches",
      value: "24",
      icon: Search,
      iconColor: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Candidates Found",
      value: "1,247",
      icon: Users,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      label: "Values Matches",
      value: "89%",
      icon: Target,
      iconColor: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      label: "Active Roles",
      value: "6",
      icon: Briefcase,
      iconColor: "text-amber-600",
      bgColor: "bg-amber-50",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <StatItem key={stat.label} {...stat} />
      ))}
    </div>
  );
}
