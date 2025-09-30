import { Button } from "@/components/ui/button";
import { AddWebsiteModal } from "@/components/modals/add-website-modal";
import { useState } from "react";

interface HeaderProps {
  title: string;
  subtitle: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <>
      <header className="bg-card shadow-sm border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">{title}</h2>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => setShowAddModal(true)}
              data-testid="button-add-website"
            >
              <i className="fas fa-plus mr-2"></i>
              Add Website
            </Button>
            <div className="relative">
              <button className="p-2 text-muted-foreground hover:text-foreground relative" data-testid="button-notifications">
                <i className="fas fa-bell text-lg"></i>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full"></span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AddWebsiteModal 
        open={showAddModal} 
        onClose={() => setShowAddModal(false)} 
      />
    </>
  );
}
