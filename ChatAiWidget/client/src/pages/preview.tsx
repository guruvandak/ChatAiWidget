import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { ChatbotPreview } from "@/components/chatbot/chatbot-preview";

export default function Preview() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Chatbot Preview" 
          subtitle="Test your chatbot before deployment"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-card rounded-lg shadow-sm border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Interactive Chatbot Preview
              </h3>
              <p className="text-muted-foreground mb-6">
                Test your chatbot's responses and behavior in a controlled environment.
                The chatbot will use your website's content to provide accurate answers.
              </p>
              
              <div className="relative h-96 bg-secondary/20 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                <div className="text-center">
                  <i className="fas fa-robot text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground">
                    Click the chat button in the bottom right to start testing
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      <ChatbotPreview />
    </div>
  );
}
