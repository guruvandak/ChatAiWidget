import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";

interface DashboardStats {
  totalWebsites: number;
  activeChatbots: number;
  monthlyConversations: number;
  avgResponseTime: number;
}

export function StatsGrid() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-4 bg-muted rounded mb-2"></div>
            <div className="h-8 bg-muted rounded mb-2"></div>
            <div className="h-3 bg-muted rounded w-20"></div>
          </Card>
        ))}
      </div>
    );
  }

  const statsConfig = [
    {
      title: "Total Websites",
      value: stats?.totalWebsites || 0,
      icon: "fas fa-globe text-primary",
      bgColor: "bg-primary/10",
      change: "+2 this month",
    },
    {
      title: "Active Chatbots",
      value: stats?.activeChatbots || 0,
      icon: "fas fa-robot text-accent",
      bgColor: "bg-accent/10",
      change: "+1 this week",
    },
    {
      title: "Monthly Conversations",
      value: stats?.monthlyConversations || 0,
      icon: "fas fa-comments text-blue-500",
      bgColor: "bg-blue-500/10",
      change: "+23% from last month",
    },
    {
      title: "Avg Response Time",
      value: `${((stats?.avgResponseTime || 0) / 1000).toFixed(1)}s`,
      icon: "fas fa-clock text-emerald-500",
      bgColor: "bg-emerald-500/10",
      change: "-0.3s improved",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {statsConfig.map((stat, index) => (
        <Card key={index} className="p-6" data-testid={`stat-card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <p className="text-2xl font-bold text-foreground" data-testid={`stat-value-${index}`}>
                {stat.value}
              </p>
            </div>
            <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              <i className={`${stat.icon} text-xl`}></i>
            </div>
          </div>
          <p className="text-xs text-accent mt-2">
            <i className="fas fa-arrow-up mr-1"></i>
            {stat.change}
          </p>
        </Card>
      ))}
    </div>
  );
}
