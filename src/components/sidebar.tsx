"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Search,
  Building2,
  Clock,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navigation = [
  { name: "Command Center", href: "/", icon: LayoutDashboard },
  { name: "Candidate Discovery", href: "/search", icon: Search },
  { name: "Values Hub", href: "/values", icon: Building2 },
  { name: "Past Searches", href: "/searches", icon: Clock },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col bg-surface-low border-r border-border/5">
      {/* Logo */}
      <div className="flex h-20 items-center px-6">
        <Link href="/" className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-xl bg-primary-gradient flex items-center justify-center shadow-lg shadow-primary/20">
            <div className="w-5 h-5 border-2 border-white/90 rounded-[4px]" />
          </div>
          <span className="font-bold text-lg text-foreground tracking-tight">TalentScope</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        <div className="metadata-label px-3 mb-4">Core Workspace</div>
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-sm transition-all group relative",
                isActive
                  ? "text-foreground font-bold"
                  : "text-muted-foreground font-medium hover:text-foreground"
              )}
            >
              {isActive && (
                <div className="absolute left-0 w-1.5 h-1.5 rounded-full bg-primary" />
              )}
              <item.icon className={cn(
                "h-5 w-5 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              )} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info / User */}
      <div className="mt-auto p-4 border-t border-border/5 space-y-4">
        <div className="px-4 py-3 rounded-xl bg-surface-high/50">
          <div className="flex items-center gap-3 mb-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">System Status</p>
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
          </div>
          <p className="text-xs font-semibold text-foreground">Operational • V2.4.0</p>
        </div>

        <div className="flex items-center gap-3 px-2 py-3 rounded-xl hover:bg-surface-high/50 transition-colors cursor-pointer group">
          <Avatar className="h-9 w-9">
            <AvatarImage src="" />
            <AvatarFallback className="bg-primary text-white text-xs font-bold">JD</AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">Jane Doe</span>
            <span className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground truncate">Recruiting Lead</span>
          </div>
        </div>
      </div>
    </div>
  );
}
