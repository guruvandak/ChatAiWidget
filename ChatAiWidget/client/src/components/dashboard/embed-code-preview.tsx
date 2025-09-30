import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function EmbedCodePreview() {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const embedCode = `<!-- ChatBot Widget -->
<script>
  window.chatbotConfig = {
    apiKey: 'cb_1234567890abcdef',
    theme: 'light',
    position: 'bottom-right'
  };
</script>
<script src="${window.location.origin}/widget.js"></script>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Embed code copied to clipboard",
      });
      
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Embed Code</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleCopy}
            data-testid="button-copy-embed-code"
          >
            <i className={`${copied ? 'fas fa-check' : 'fas fa-copy'} mr-1`}></i>
            {copied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
        <div className="bg-slate-800 text-slate-200 p-4 rounded-lg text-xs overflow-x-auto font-mono">
          <pre data-testid="embed-code-content">{embedCode}</pre>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          <i className="fas fa-info-circle mr-1"></i>
          This embed code will display a chatbot widget on your website
        </p>
      </CardContent>
    </Card>
  );
}
