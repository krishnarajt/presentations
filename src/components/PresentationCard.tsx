import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ExternalLink } from "lucide-react";

interface Presentation {
  id: string;
  name: string;
  description: string;
  contentImageLink: string;
  contentLink: string;
  tags: string[];
}

interface PresentationCardProps {
  presentation: Presentation;
  onClick: () => void;
}

export const PresentationCard = ({ presentation, onClick }: PresentationCardProps) => {
  return (
    <Card 
      className="group cursor-pointer transition-all duration-300 hover:shadow-cheerful hover:-translate-y-2 bg-gradient-to-br from-card to-secondary/30 border-2 border-transparent hover:border-primary/20"
      onClick={onClick}
    >
      <CardHeader className="space-y-3">
        <div className="relative overflow-hidden rounded-lg aspect-video bg-muted">
          <img 
            src={presentation.contentImageLink} 
            alt={presentation.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgdmlld0JveD0iMCAwIDgwMCA2MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI4MDAiIGhlaWdodD0iNjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik00MDAgMjAwSDUwMFY0MDBINDAwVjIwMFoiIGZpbGw9IiNEOUQ5RDkiLz4KPHN2ZyB4PSIzNzUiIHk9IjI3NSIgd2lkdGg9IjUwIiBoZWlnaHQ9IjUwIiBmaWxsPSIjOTk5OTk5Ij4KICA8cGF0aCBkPSJNMTAgMTBIMjVWNDBIMTBWMTBaIi8+CiAgPGNpcmNsZSBjeD0iMzUiIGN5PSIyMCIgcj0iNSIvPgo8L3N2Zz4KPC9zdmc+";
            }}
          />
          <div className="absolute top-2 right-2 bg-primary/90 text-primary-foreground p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <ExternalLink className="w-4 h-4" />
          </div>
        </div>
        <div className="space-y-2">
          <CardTitle className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent line-clamp-2">
            {presentation.name}
          </CardTitle>
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileText className="w-4 h-4" />
            <span className="text-sm font-medium">PDF Presentation</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <CardDescription className="text-sm leading-relaxed line-clamp-3">
          {presentation.description}
        </CardDescription>
        
        <div className="flex flex-wrap gap-2">
          {presentation.tags.slice(0, 3).map((tag, index) => (
            <Badge 
              key={tag} 
              variant="secondary" 
              className={`text-xs font-medium ${
                index === 0 ? 'bg-cheerful-orange/20 text-cheerful-orange border-cheerful-orange/30' :
                index === 1 ? 'bg-cheerful-pink/20 text-cheerful-pink border-cheerful-pink/30' :
                'bg-cheerful-blue/20 text-cheerful-blue border-cheerful-blue/30'
              }`}
            >
              {tag}
            </Badge>
          ))}
          {presentation.tags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{presentation.tags.length - 3} more
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};