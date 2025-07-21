import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ExternalLink, Trash2, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Presentation {
  id: string;
  name: string;
  description: string;
  contentImageLink: string;
  contentLink: string;
  tags: string[];
}

interface PresentationViewerProps {
  presentation: Presentation;
  onBack: () => void;
  onDelete: (id: string) => void;
}

// Same password hash as in AddPresentationModal
const ADMIN_PASSWORD_HASH = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8";

const hashPassword = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const PresentationViewer = ({ presentation, onBack, onDelete }: PresentationViewerProps) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!deletePassword.trim()) {
      toast({
        title: "Password required",
        description: "Please enter the admin password to delete this presentation.",
        variant: "destructive",
      });
      return;
    }

    setIsDeleting(true);
    
    try {
      const hashedPassword = await hashPassword(deletePassword);
      
      if (hashedPassword !== ADMIN_PASSWORD_HASH) {
        toast({
          title: "Access denied",
          description: "Incorrect password. Only administrators can delete presentations.",
          variant: "destructive",
        });
        setIsDeleting(false);
        return;
      }

      onDelete(presentation.id);
      setIsDeleteModalOpen(false);
      setDeletePassword("");
      
      toast({
        title: "Deleted",
        description: "Presentation has been deleted successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete presentation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const openInNewTab = () => {
    window.open(presentation.contentLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="outline" 
              onClick={onBack}
              className="gap-2 hover:bg-primary/10 hover:text-primary hover:border-primary"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Presentations
            </Button>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={openInNewTab}
                className="gap-2 hover:bg-accent/10 hover:text-accent hover:border-accent"
              >
                <ExternalLink className="w-4 h-4" />
                Open in New Tab
              </Button>
              
              <Button
                variant="outline"
                onClick={() => setIsDeleteModalOpen(true)}
                className="gap-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Presentation Info */}
          <div className="space-y-4">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              {presentation.name}
            </h1>
            
            <p className="text-lg text-muted-foreground leading-relaxed">
              {presentation.description}
            </p>
            
            <div className="flex flex-wrap gap-2">
              {presentation.tags.map((tag, index) => (
                <Badge 
                  key={tag} 
                  variant="outline"
                  className={`${
                    index % 4 === 0 ? 'bg-cheerful-orange/10 text-cheerful-orange border-cheerful-orange/30' :
                    index % 4 === 1 ? 'bg-cheerful-pink/10 text-cheerful-pink border-cheerful-pink/30' :
                    index % 4 === 2 ? 'bg-cheerful-blue/10 text-cheerful-blue border-cheerful-blue/30' :
                    'bg-cheerful-green/10 text-cheerful-green border-cheerful-green/30'
                  }`}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* PDF Viewer */}
          <div className="bg-card rounded-lg border-2 border-border shadow-card overflow-hidden">
            <div className="p-4 bg-muted/50 border-b border-border">
              <h3 className="font-semibold text-sm text-muted-foreground">PDF Document</h3>
            </div>
            <div className="aspect-[4/3] w-full">
              <iframe
                src={`${presentation.contentLink}#toolbar=1&navpanes=1&scrollbar=1`}
                className="w-full h-full border-0"
                title={presentation.name}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="w-5 h-5" />
              Delete Presentation
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete "<strong>{presentation.name}</strong>"? 
              This action cannot be undone.
            </p>
            
            <div className="space-y-2">
              <Label htmlFor="deletePassword" className="text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Admin Password
              </Label>
              <Input
                id="deletePassword"
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Enter admin password..."
                className="border-2 focus:border-destructive/50"
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeletePassword("");
                }}
                className="flex-1"
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                className="flex-1"
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};