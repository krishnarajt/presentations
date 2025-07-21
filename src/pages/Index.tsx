import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Presentation, Sparkles } from "lucide-react";
import { PresentationCard } from "@/components/PresentationCard";
import { SearchAndFilter } from "@/components/SearchAndFilter";
import { AddPresentationModal } from "@/components/AddPresentationModal";
import { PresentationViewer } from "@/components/PresentationViewer";
import presentationsData from "@/data/presentations.json";
import { useToast } from "@/hooks/use-toast";

interface Presentation {
  id: string;
  name: string;
  description: string;
  contentImageLink: string;
  contentLink: string;
  tags: string[];
}

const Index = () => {
  const [presentations, setPresentations] = useState<Presentation[]>(presentationsData);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPresentation, setSelectedPresentation] = useState<Presentation | null>(null);
  const { toast } = useToast();

  // Get all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    presentations.forEach(presentation => {
      presentation.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [presentations]);

  // Filter presentations based on search and tags
  const filteredPresentations = useMemo(() => {
    return presentations.filter(presentation => {
      // Search filter
      const matchesSearch = searchQuery === "" || 
        presentation.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        presentation.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        presentation.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      // Tag filter
      const matchesTags = selectedTags.length === 0 || 
        selectedTags.every(selectedTag => presentation.tags.includes(selectedTag));

      return matchesSearch && matchesTags;
    });
  }, [presentations, searchQuery, selectedTags]);

  const handleAddPresentation = (newPresentation: Omit<Presentation, 'id'>) => {
    const presentation: Presentation = {
      ...newPresentation,
      id: Date.now().toString()
    };
    setPresentations(prev => [presentation, ...prev]);
  };

  const handleDeletePresentation = (id: string) => {
    setPresentations(prev => prev.filter(p => p.id !== id));
    setSelectedPresentation(null);
  };

  const handleCardClick = (presentation: Presentation) => {
    setSelectedPresentation(presentation);
  };

  const handleBackToGrid = () => {
    setSelectedPresentation(null);
  };

  if (selectedPresentation) {
    return (
      <PresentationViewer
        presentation={selectedPresentation}
        onBack={handleBackToGrid}
        onDelete={handleDeletePresentation}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-muted/50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-primary rounded-full">
              <Presentation className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              My Presentations
            </h1>
            <Sparkles className="w-8 h-8 text-cheerful-orange animate-pulse" />
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover and explore my collection of technical presentations. 
            From React hooks to database design, find the perfect resource for your learning journey.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8">
          <SearchAndFilter
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedTags={selectedTags}
            setSelectedTags={setSelectedTags}
            allTags={allTags}
          />
        </div>

        {/* Add Presentation Button */}
        <div className="flex justify-end mb-8">
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="gap-2 bg-gradient-primary hover:opacity-90 text-white font-medium px-6 py-3 rounded-lg shadow-cheerful"
          >
            <Plus className="w-5 h-5" />
            Add Presentation
          </Button>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            Showing {filteredPresentations.length} of {presentations.length} presentations
          </p>
        </div>

        {/* Presentations Grid */}
        {filteredPresentations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPresentations.map((presentation) => (
              <PresentationCard
                key={presentation.id}
                presentation={presentation}
                onClick={() => handleCardClick(presentation)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="mb-4 opacity-50">
              <Presentation className="w-16 h-16 mx-auto text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No presentations found</h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery || selectedTags.length > 0 
                ? "Try adjusting your search criteria or filters." 
                : "Get started by adding your first presentation!"}
            </p>
            {!searchQuery && selectedTags.length === 0 && (
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="gap-2 bg-gradient-primary hover:opacity-90"
              >
                <Plus className="w-4 h-4" />
                Add Your First Presentation
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Add Presentation Modal */}
      <AddPresentationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddPresentation}
      />
    </div>
  );
};

export default Index;
