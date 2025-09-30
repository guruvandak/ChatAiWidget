import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Website } from "@shared/schema";

export function WebsitesList() {
  const { data: websites, isLoading } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  if (isLoading) {
    return (
      <Card>
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Managed Websites</h3>
        </div>
        <CardContent className="p-6">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse p-4 bg-secondary/50 rounded-lg border border-border">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-muted rounded-lg"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded w-32"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!websites || websites.length === 0) {
    return (
      <Card>
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Managed Websites</h3>
            <Button variant="ghost" size="sm" data-testid="link-view-all-websites">
              View All
            </Button>
          </div>
        </div>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <i className="fas fa-globe text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">No websites added yet</p>
            <p className="text-sm text-muted-foreground">Add your first website to get started</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: "default" as const, label: "Active", className: "bg-accent text-accent-foreground" },
      crawling: { variant: "secondary" as const, label: "Crawling", className: "bg-yellow-100 text-yellow-800" },
      error: { variant: "destructive" as const, label: "Error", className: "bg-red-100 text-red-800" },
      pending: { variant: "outline" as const, label: "Pending", className: "bg-gray-100 text-gray-800" },
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  };

  const getWebsiteIcon = (url: string) => {
    if (url.includes('docs') || url.includes('documentation')) return 'fas fa-book';
    if (url.includes('shop') || url.includes('store')) return 'fas fa-shopping-cart';
    if (url.includes('learn') || url.includes('academy')) return 'fas fa-graduation-cap';
    return 'fas fa-globe';
  };

  const getIconColor = (url: string) => {
    if (url.includes('docs') || url.includes('documentation')) return 'bg-primary';
    if (url.includes('shop') || url.includes('store')) return 'bg-blue-500';
    if (url.includes('learn') || url.includes('academy')) return 'bg-purple-500';
    return 'bg-gray-500';
  };

  const formatLastCrawled = (date: string | Date | null) => {
    if (!date) return "Never";
    const crawledDate = new Date(date);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - crawledDate.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${Math.floor(diffHours / 24)} days ago`;
  };

  return (
    <Card>
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Managed Websites</h3>
          <Button variant="ghost" size="sm" data-testid="link-view-all-websites">
            View All
          </Button>
        </div>
      </div>
      <CardContent className="p-6">
        <div className="space-y-4">
          {websites.map((website) => {
            const statusConfig = getStatusBadge(website.status);
            
            return (
              <div 
                key={website.id} 
                className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border border-border"
                data-testid={`website-item-${website.id}`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 ${getIconColor(website.url)} rounded-lg flex items-center justify-center`}>
                    <i className={`${getWebsiteIcon(website.url)} text-white`}></i>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground" data-testid={`website-name-${website.id}`}>
                      {website.name}
                    </h4>
                    <p className="text-sm text-muted-foreground" data-testid={`website-url-${website.id}`}>
                      {website.url}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge className={statusConfig.className} data-testid={`website-status-${website.id}`}>
                        {statusConfig.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground" data-testid={`website-last-crawled-${website.id}`}>
                        Last crawled: {formatLastCrawled(website.lastCrawled)}
                      </span>
                    </div>
                    {website.errorMessage && (
                      <p className="text-xs text-destructive mt-1" data-testid={`website-error-${website.id}`}>
                        {website.errorMessage}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    data-testid={`button-configure-${website.id}`}
                  >
                    <i className="fas fa-cog text-sm"></i>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    data-testid={`button-embed-code-${website.id}`}
                  >
                    <i className="fas fa-code text-sm"></i>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    data-testid={`button-preview-${website.id}`}
                  >
                    <i className="fas fa-external-link-alt text-sm"></i>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
