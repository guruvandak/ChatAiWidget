import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Website, Chatbot } from "@shared/schema";

export default function Embed() {
  const { toast } = useToast();
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string>("");
  const [selectedChatbotId, setSelectedChatbotId] = useState<string>("");
  const [embedCode, setEmbedCode] = useState<string>("");

  const { data: websites } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  const { data: chatbots } = useQuery<Chatbot[]>({
    queryKey: ["/api/websites", selectedWebsiteId, "chatbots"],
    enabled: !!selectedWebsiteId,
  });

  const handleGetEmbedCode = async () => {
    if (!selectedChatbotId) {
      toast({
        title: "No chatbot selected",
        description: "Please select a chatbot first",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/chatbots/${selectedChatbotId}/embed-code`);
      const data = await response.json();
      setEmbedCode(data.embedCode);
    } catch (error) {
      toast({
        title: "Failed to generate embed code",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleCopyEmbedCode = async () => {
    if (!embedCode) return;

    try {
      await navigator.clipboard.writeText(embedCode);
      toast({
        title: "Copied!",
        description: "Embed code copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Embed Code Generator" 
          subtitle="Generate and copy embed codes for your chatbots"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Select Chatbot
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Website
                    </label>
                    <Select onValueChange={setSelectedWebsiteId} data-testid="select-website">
                      <SelectTrigger>
                        <SelectValue placeholder="Select a website" />
                      </SelectTrigger>
                      <SelectContent>
                        {websites?.filter(w => w.status === 'active').map((website) => (
                          <SelectItem key={website.id} value={website.id}>
                            {website.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Chatbot
                    </label>
                    <Select 
                      onValueChange={setSelectedChatbotId} 
                      disabled={!selectedWebsiteId}
                      data-testid="select-chatbot"
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a chatbot" />
                      </SelectTrigger>
                      <SelectContent>
                        {chatbots?.map((chatbot) => (
                          <SelectItem key={chatbot.id} value={chatbot.id}>
                            {chatbot.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  onClick={handleGetEmbedCode}
                  disabled={!selectedChatbotId}
                  data-testid="button-generate-embed-code"
                >
                  Generate Embed Code
                </Button>
              </CardContent>
            </Card>

            {embedCode && (
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Generated Embed Code</h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleCopyEmbedCode}
                      data-testid="button-copy-embed-code"
                    >
                      <i className="fas fa-copy mr-1"></i>
                      Copy Code
                    </Button>
                  </div>
                  
                  <div className="bg-slate-800 text-slate-200 p-4 rounded-lg text-xs overflow-x-auto font-mono">
                    <pre data-testid="embed-code-content">{embedCode}</pre>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mt-3">
                    <i className="fas fa-info-circle mr-1"></i>
                    Copy this code and paste it into your website's HTML to add the chatbot widget
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}