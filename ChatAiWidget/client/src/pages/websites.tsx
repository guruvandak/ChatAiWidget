import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { WebsitesList } from "@/components/dashboard/websites-list";

export default function Websites() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Website Management" 
          subtitle="Manage your crawled websites and their content"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <WebsitesList />
        </main>
      </div>
    </div>
  );
}
