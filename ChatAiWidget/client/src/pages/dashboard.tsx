import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { WebsitesList } from "@/components/dashboard/websites-list";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { EmbedCodePreview } from "@/components/dashboard/embed-code-preview";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { ChatbotPreview } from "@/components/chatbot/chatbot-preview";

export default function Dashboard() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Dashboard Overview" 
          subtitle="Monitor your chatbot performance and manage websites"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <StatsGrid />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <WebsitesList />
            </div>
            
            <div className="space-y-6">
              <QuickActions />
              <EmbedCodePreview />
            </div>
          </div>
          
          <RecentActivity />
        </main>
      </div>
      
      <ChatbotPreview />
    </div>
  );
}
