import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Presentation {
  id: string;
  name: string;
  description: string;
  contentImageLink: string;
  contentLink: string;
  tags: string[];
}

interface AddPresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (presentation: Omit<Presentation, 'id'>) => void;
}

// Hardcoded password hash for "admin123" - replace with your preferred password
const ADMIN_PASSWORD_HASH = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8"; // SHA-256 of "password"

const hashPassword = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const AddPresentationModal = ({ isOpen, onClose, onAdd }: AddPresentationModalProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [contentImageLink, setContentImageLink] = useState("");
  const [contentLink, setContentLink] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const addTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      setTags([...tags, currentTag.trim()]);
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setContentImageLink("");
    setContentLink("");
    setTags([]);
    setCurrentTag("");
    setPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !description.trim() || !contentLink.trim() || !password.trim()) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields including the password.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const hashedPassword = await hashPassword(password);
      
      if (hashedPassword !== ADMIN_PASSWORD_HASH) {
        toast({
          title: "Access denied",
          description: "Incorrect password. Only administrators can add presentations.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      const newPresentation = {
        name: name.trim(),
        description: description.trim(),
        contentImageLink: contentImageLink.trim() || "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=600&fit=crop&crop=center",
        contentLink: contentLink.trim(),
        tags: tags
      };

      onAdd(newPresentation);
      resetForm();
      onClose();
      
      toast({
        title: "Success!",
        description: "Presentation added successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add presentation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl bg-gradient-primary bg-clip-text text-transparent">
            <Plus className="w-5 h-5 text-primary" />
            Add New Presentation
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Presentation Name *
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter presentation title..."
              className="border-2 focus:border-primary/50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Description *
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this presentation covers..."
              rows={3}
              className="border-2 focus:border-primary/50 resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageLink" className="text-sm font-medium">
              Image URL (optional)
            </Label>
            <Input
              id="imageLink"
              value={contentImageLink}
              onChange={(e) => setContentImageLink(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="border-2 focus:border-primary/50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contentLink" className="text-sm font-medium">
              PDF URL *
            </Label>
            <Input
              id="contentLink"
              value={contentLink}
              onChange={(e) => setContentLink(e.target.value)}
              placeholder="https://example.com/presentation.pdf"
              className="border-2 focus:border-primary/50"
            />
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Tags</Label>
            <div className="flex gap-2">
              <Input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add a tag..."
                className="border-2 focus:border-primary/50"
              />
              <Button type="button" onClick={addTag} variant="outline" size="sm">
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <X 
                      className="w-3 h-3 cursor-pointer hover:text-destructive" 
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 border-t pt-4">
            <Label htmlFor="password" className="text-sm font-medium flex items-center gap-2">
              <Lock className="w-4 h-4" />
              Admin Password *
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password..."
              className="border-2 focus:border-primary/50"
            />
            <p className="text-xs text-muted-foreground">
              Administrator authentication required to add presentations.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose} 
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-gradient-primary hover:opacity-90" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Adding..." : "Add Presentation"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};