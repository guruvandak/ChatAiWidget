import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertWebsiteSchema } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const formSchema = insertWebsiteSchema.extend({
  crawlDepth: z.number().min(1).max(3),
});

type FormData = z.infer<typeof formSchema>;

interface AddWebsiteModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddWebsiteModal({ open, onClose }: AddWebsiteModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      url: "",
      crawlDepth: 2,
      enableScheduling: false,
    },
  });

  const createWebsiteMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/websites", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/websites"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Website added successfully",
        description: "Crawling has started in the background",
      });
      form.reset();
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Failed to add website",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createWebsiteMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-add-website">
        <DialogHeader>
          <DialogTitle>Add New Website</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Website Name</Label>
            <Input
              id="name"
              placeholder="My Documentation Site"
              {...form.register("name")}
              data-testid="input-website-name"
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>
            )}
          </div>
          
          <div>
            <Label htmlFor="url">Website URL</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://docs.example.com"
              {...form.register("url")}
              data-testid="input-website-url"
            />
            {form.formState.errors.url && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.url.message}</p>
            )}
          </div>
          
          <div>
            <Label htmlFor="crawlDepth">Crawl Depth</Label>
            <Select 
              onValueChange={(value) => form.setValue("crawlDepth", parseInt(value))}
              defaultValue="2"
            >
              <SelectTrigger data-testid="select-crawl-depth">
                <SelectValue placeholder="Select crawl depth" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Level (Homepage only)</SelectItem>
                <SelectItem value="2">2 Levels (Recommended)</SelectItem>
                <SelectItem value="3">3 Levels (Deep crawl)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="enableScheduling"
              {...form.register("enableScheduling")}
              data-testid="checkbox-enable-scheduling"
            />
            <Label htmlFor="enableScheduling" className="text-sm">
              Enable automatic re-crawling
            </Label>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={onClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createWebsiteMutation.isPending}
              data-testid="button-start-crawling"
            >
              {createWebsiteMutation.isPending ? "Starting..." : "Start Crawling"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
