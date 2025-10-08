import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { TravelChatbot } from '@/components/TravelChatbot';
import { ItinerarySuggestion } from '@/services/AITravelChatbot';
import { toast } from '@/components/ui/sonner';
import {
  ArrowLeft,
  Plus,
  MapPin,
  Clock,
  Calendar,
  Edit,
  Trash2,
  Shield,
  AlertTriangle,
  CheckCircle,
  Bot,
  Sparkles
} from 'lucide-react';

const Itinerary = () => {
  const navigate = useNavigate();
  const [showAddForm, setShowAddForm] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<ItinerarySuggestion[]>([]);

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Location access denied:', error);
          // Fallback to Delhi coordinates
          setUserLocation({ lat: 28.6139, lng: 77.2090 });
        }
      );
    } else {
      setUserLocation({ lat: 28.6139, lng: 77.2090 });
    }
  }, []);

  const itineraries = [
    {
      id: 1,
      title: "Delhi Heritage Tour",
      destinations: ["Red Fort", "India Gate", "Lotus Temple", "Qutub Minar"],
      startDate: "2024-01-15",
      endDate: "2024-01-17",
      status: "active",
      safetyRating: "high",
      estimatedDuration: "3 days"
    },
    {
      id: 2,
      title: "Golden Triangle Experience",
      destinations: ["Delhi", "Agra", "Jaipur"],
      startDate: "2024-02-01",
      endDate: "2024-02-07",
      status: "upcoming",
      safetyRating: "medium",
      estimatedDuration: "7 days"
    },
    {
      id: 3,
      title: "Kerala Backwaters",
      destinations: ["Kochi", "Alleppey", "Munnar", "Thekkady"],
      startDate: "2023-12-10",
      endDate: "2023-12-15",
      status: "completed",
      safetyRating: "high",
      estimatedDuration: "5 days"
    }
  ];

  const getSafetyBadge = (rating: string) => {
    switch (rating) {
      case 'high':
        return <Badge className="bg-success/20 text-success gap-1"><CheckCircle className="h-3 w-3" />Safe</Badge>;
      case 'medium':
        return <Badge className="bg-warning/20 text-warning gap-1"><AlertTriangle className="h-3 w-3" />Caution</Badge>;
      default:
        return <Badge className="bg-emergency/20 text-emergency gap-1"><Shield className="h-3 w-3" />Monitor</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-primary/20 text-primary">Active</Badge>;
      case 'upcoming':
        return <Badge className="bg-accent/20 text-accent">Upcoming</Badge>;
      case 'completed':
        return <Badge className="bg-muted text-muted-foreground">Completed</Badge>;
      default:
        return <Badge>Draft</Badge>;
    }
  };

  // Handle AI itinerary suggestions
  const handleItinerarySuggestion = (suggestion: ItinerarySuggestion) => {
    setAiSuggestions(prev => [suggestion, ...prev].slice(0, 5)); // Keep last 5 suggestions

    toast.success('AI Suggestion Added!', {
      description: `New itinerary suggestion: ${suggestion.title}`,
      duration: 5000,
    });
  };

  // Add AI suggestion to itineraries
  const addSuggestionToItinerary = (suggestion: ItinerarySuggestion) => {
    const newItinerary = {
      id: Date.now(),
      title: suggestion.title,
      destinations: suggestion.locations.map(loc => loc.name),
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + (parseInt(suggestion.duration) || 3) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'draft' as const,
      safetyRating: 'high' as const,
      estimatedDuration: suggestion.duration
    };

    toast.success('Itinerary Added!', {
      description: `${suggestion.title} has been added to your itineraries.`
    });

    // Remove from suggestions after adding
    setAiSuggestions(prev => prev.filter(s => s.title !== suggestion.title));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard')}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-xl font-bold text-foreground">My Itineraries</h1>
                <p className="text-sm text-muted-foreground">Plan and manage your travel routes</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate('/register')}
                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Shield className="h-4 w-4" />
                Blockchain ID
              </Button>
              <Button
                onClick={() => setShowAddForm(true)}
                className="gap-2 bg-gradient-primary hover:shadow-glow transition-all duration-300"
              >
                <Plus className="h-4 w-4" />
                Add Itinerary
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Add New Itinerary Form */}
        {showAddForm && (
          <Card className="mb-6 animate-slide-up">
            <CardHeader>
              <CardTitle>Create New Itinerary</CardTitle>
              <CardDescription>Plan your next safe journey</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Trip Title</label>
                  <Input placeholder="Enter trip name" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Duration</label>
                  <Input placeholder="e.g., 5 days" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Date</label>
                  <Input type="date" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">End Date</label>
                  <Input type="date" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Destinations</label>
                  <Input placeholder="Enter destinations separated by commas" />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
                <Button className="bg-gradient-primary" onClick={() => setShowAddForm(false)}>
                  Save Itinerary
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Itineraries Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {itineraries.map((itinerary, index) => (
            <Card
              key={itinerary.id}
              className="hover:shadow-glow transition-all duration-300 cursor-pointer animate-slide-up group"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {itinerary.title}
                    </CardTitle>
                    <div className="flex gap-2">
                      {getStatusBadge(itinerary.status)}
                      {getSafetyBadge(itinerary.safetyRating)}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Destinations */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    Destinations
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {itinerary.destinations.slice(0, 3).map((dest, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {dest}
                      </Badge>
                    ))}
                    {itinerary.destinations.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{itinerary.destinations.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Duration and Dates */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Duration
                    </div>
                    <p className="font-medium">{itinerary.estimatedDuration}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Dates
                    </div>
                    <p className="font-medium text-xs">
                      {new Date(itinerary.startDate).toLocaleDateString()} -
                      {new Date(itinerary.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* View Details Button */}
                <Button
                  className="w-full mt-4"
                  variant={itinerary.status === 'active' ? 'default' : 'outline'}
                >
                  {itinerary.status === 'active' ? 'View Live Trip' : 'View Details'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {itineraries.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <MapPin className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Itineraries Yet</h3>
              <p className="text-muted-foreground mb-6">
                Create your first travel itinerary to get started with safe journey planning
              </p>
              <Button onClick={() => setShowAddForm(true)}>
                Create First Itinerary
              </Button>
            </CardContent>
          </Card>
        )}

        {/* AI Suggestions Section */}
        {aiSuggestions.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <Bot className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-bold">AI Travel Suggestions</h2>
              <Badge className="bg-blue-100 text-blue-800">
                <Sparkles className="h-3 w-3 mr-1" />
                New
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {aiSuggestions.map((suggestion, index) => (
                <Card key={index} className="border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-blue-600" />
                      {suggestion.title}
                    </CardTitle>
                    <CardDescription>
                      {suggestion.duration} • {suggestion.totalCost}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Destinations:</p>
                      <div className="flex flex-wrap gap-1">
                        {suggestion.locations.slice(0, 4).map((location, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {location.name}
                          </Badge>
                        ))}
                        {suggestion.locations.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{suggestion.locations.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Best Time:</p>
                      <p className="text-xs text-muted-foreground">{suggestion.bestTime}</p>
                    </div>

                    {suggestion.safetyNotes && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium flex items-center gap-1">
                          <Shield className="h-3 w-3 text-green-600" />
                          Safety Notes:
                        </p>
                        <ul className="text-xs text-muted-foreground space-y-1">
                          {suggestion.safetyNotes.slice(0, 2).map((note, i) => (
                            <li key={i}>• {note}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => addSuggestionToItinerary(suggestion)}
                      >
                        Add to Itineraries
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setAiSuggestions(prev => prev.filter(s => s.title !== suggestion.title))}
                      >
                        Dismiss
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Travel Chatbot */}
      <TravelChatbot
        userLocation={userLocation}
        onItinerarySuggestion={handleItinerarySuggestion}
      />
    </div>
  );
};

export default Itinerary;