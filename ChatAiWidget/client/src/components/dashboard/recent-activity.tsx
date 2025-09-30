import { Card, CardContent } from "@/components/ui/card";

export function RecentActivity() {
  // This would typically come from an API
  const activities = [
    {
      id: "1",
      type: "website",
      title: "Website TechCorp Documentation crawling completed",
      timestamp: "2 hours ago",
      icon: "fas fa-globe text-accent",
      bgColor: "bg-accent/10"
    },
    {
      id: "2",
      type: "chatbot",
      title: "New chatbot created for E-Commerce Store",
      timestamp: "5 hours ago",
      icon: "fas fa-robot text-blue-500",
      bgColor: "bg-blue-500/10"
    },
    {
      id: "3",
      type: "conversation",
      title: "47 conversations handled successfully",
      timestamp: "1 day ago",
      icon: "fas fa-comments text-emerald-500",
      bgColor: "bg-emerald-500/10"
    },
  ];

  return (
    <Card className="mt-6">
      <div className="p-6 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
      </div>
      <CardContent className="p-6">
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-4" data-testid={`activity-${activity.id}`}>
              <div className={`w-8 h-8 ${activity.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                <i className={`${activity.icon} text-xs`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground" data-testid={`activity-title-${activity.id}`}>
                  {activity.title}
                </p>
                <p className="text-xs text-muted-foreground" data-testid={`activity-timestamp-${activity.id}`}>
                  {activity.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
