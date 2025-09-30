import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export function QuickActions() {
  const actions = [
    {
      title: "Add New Website",
      icon: "fas fa-plus text-primary",
      bgColor: "bg-primary/10",
      href: "/websites",
      testId: "action-add-website"
    },
    {
      title: "Create Chatbot",
      icon: "fas fa-robot text-accent",
      bgColor: "bg-accent/10",
      href: "/chatbots",
      testId: "action-create-chatbot"
    },
    {
      title: "Preview Chatbot",
      icon: "fas fa-eye text-blue-500",
      bgColor: "bg-blue-500/10",
      href: "/preview",
      testId: "action-preview-chatbot"
    },
    {
      title: "View Analytics",
      icon: "fas fa-chart-bar text-purple-500",
      bgColor: "bg-purple-500/10",
      href: "/analytics",
      testId: "action-view-analytics"
    },
  ];

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="space-y-3">
          {actions.map((action, index) => (
            <Link key={index} href={action.href}>
              <Button
                variant="ghost"
                className="w-full justify-between p-3 h-auto"
                data-testid={action.testId}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 ${action.bgColor} rounded-lg flex items-center justify-center`}>
                    <i className={`${action.icon} text-sm`}></i>
                  </div>
                  <span className="text-sm font-medium text-foreground">{action.title}</span>
                </div>
                <i className="fas fa-chevron-right text-muted-foreground text-xs"></i>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
