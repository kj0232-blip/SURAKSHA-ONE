import { toast } from '@/components/ui/sonner';

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
    type?: 'text' | 'suggestion' | 'itinerary' | 'warning';
    metadata?: {
        suggestions?: string[];
        locations?: Array<{ name: string; lat: number; lng: number }>;
        itinerary?: ItinerarySuggestion;
    };
}

export interface ItinerarySuggestion {
    title: string;
    duration: string;
    locations: Array<{
        name: string;
        address: string;
        lat: number;
        lng: number;
        duration: string;
        description: string;
        tips: string[];
        safetyScore: number;
    }>;
    totalCost?: string;
    bestTime?: string;
    safetyNotes?: string[];
}

export interface ChatContext {
    userLocation?: { lat: number; lng: number };
    userPreferences?: {
        interests: string[];
        budget: 'low' | 'medium' | 'high';
        travelStyle: 'solo' | 'couple' | 'family' | 'group';
        duration: number; // days
    };
    currentItinerary?: any;
    conversationHistory: ChatMessage[];
}

export class AITravelChatbot {
    private context: ChatContext;
    private isTyping: boolean = false;
    private messageListeners: ((message: ChatMessage) => void)[] = [];

    // Predefined responses and knowledge base
    private responses = {
        greeting: [
            "Hello! I'm your AI travel assistant. I can help you plan itineraries, find safe places, and get travel recommendations. How can I help you today?",
            "Hi there! Ready to explore? I can suggest amazing places to visit, help with travel planning, and keep you safe. What are you looking for?",
            "Welcome! I'm here to make your travel experience amazing and safe. Ask me about destinations, itineraries, or safety tips!"
        ],
        help: [
            "I can help you with:\n• Creating custom itineraries\n• Finding safe tourist spots\n• Getting local travel tips\n• Emergency assistance\n• Weather and safety updates\n• Restaurant and hotel recommendations",
            "Here's what I can do for you:\n• Plan your perfect trip\n• Suggest hidden gems and popular attractions\n• Provide real-time safety information\n• Help with bookings and reservations\n• Give local cultural tips\n• Emergency guidance"
        ],
        safety: [
            "Safety is my priority! I provide real-time risk assessments, safe route suggestions, emergency contact info, and crowd density updates.",
            "I monitor safety conditions continuously and can alert you about potential risks, suggest safer alternatives, and provide emergency assistance when needed."
        ],
        itinerary: [
            "I'd love to create a custom itinerary for you! Could you tell me:\n• Where you want to go\n• How many days you have\n• Your interests (culture, food, adventure, etc.)\n• Your budget preference",
            "Let's plan an amazing trip! Share your destination, travel dates, interests, and budget, and I'll create a personalized itinerary with safety considerations."
        ]
    };

    private destinations = {
        delhi: {
            name: "Delhi",
            attractions: [
                { name: "Red Fort", lat: 28.6562, lng: 77.2410, safety: 85, description: "Historic Mughal fortress", duration: "2-3 hours" },
                { name: "India Gate", lat: 28.6129, lng: 77.2295, safety: 90, description: "War memorial and popular gathering spot", duration: "1-2 hours" },
                { name: "Qutub Minar", lat: 28.5244, lng: 77.1855, safety: 88, description: "UNESCO World Heritage minaret", duration: "2 hours" },
                { name: "Lotus Temple", lat: 28.5535, lng: 77.2588, safety: 95, description: "Beautiful Bahá'í House of Worship", duration: "1-2 hours" },
                { name: "Connaught Place", lat: 28.6315, lng: 77.2167, safety: 75, description: "Shopping and dining hub", duration: "2-4 hours" },
                { name: "Humayun's Tomb", lat: 28.5933, lng: 77.2507, safety: 90, description: "Mughal architecture masterpiece", duration: "1-2 hours" }
            ]
        },
        mumbai: {
            name: "Mumbai",
            attractions: [
                { name: "Gateway of India", lat: 19.0330, lng: 72.8347, safety: 88, description: "Iconic colonial monument", duration: "1-2 hours" },
                { name: "Marine Drive", lat: 18.9441, lng: 72.8226, safety: 82, description: "Scenic waterfront promenade", duration: "2-3 hours" },
                { name: "Elephanta Caves", lat: 18.9633, lng: 72.9311, safety: 80, description: "Ancient rock-cut temples", duration: "4-5 hours" },
                { name: "Chhatrapati Shivaji Terminus", lat: 18.9401, lng: 72.8352, safety: 75, description: "UNESCO World Heritage railway station", duration: "1 hour" }
            ]
        },
        jaipur: {
            name: "Jaipur",
            attractions: [
                { name: "Hawa Mahal", lat: 26.9239, lng: 75.8267, safety: 85, description: "Palace of Winds", duration: "1-2 hours" },
                { name: "Amber Fort", lat: 26.9855, lng: 75.8513, safety: 90, description: "Hilltop fort with elephant rides", duration: "3-4 hours" },
                { name: "City Palace", lat: 26.9255, lng: 75.8235, safety: 88, description: "Royal residence and museums", duration: "2-3 hours" },
                { name: "Jantar Mantar", lat: 26.9247, lng: 75.8249, safety: 90, description: "Astronomical observatory", duration: "1-2 hours" }
            ]
        }
    };

    constructor() {
        this.context = {
            conversationHistory: [],
            userPreferences: {
                interests: [],
                budget: 'medium',
                travelStyle: 'solo',
                duration: 3
            }
        };
        this.initializeChat();
    }

    private initializeChat(): void {
        // Add initial greeting message
        const greeting = this.createMessage(
            'assistant',
            this.getRandomResponse('greeting'),
            'suggestion'
        );

        greeting.metadata = {
            suggestions: [
                "Plan a 3-day itinerary for Delhi",
                "Show me safe places to visit",
                "What are the best restaurants nearby?",
                "Help with emergency contacts",
                "Give me travel safety tips"
            ]
        };

        this.context.conversationHistory.push(greeting);
    }

    /**
     * Send message to chatbot and get response
     */
    async sendMessage(content: string, userLocation?: { lat: number; lng: number }): Promise<ChatMessage> {
        // Add user message
        const userMessage = this.createMessage('user', content);
        this.context.conversationHistory.push(userMessage);

        // Update context
        if (userLocation) {
            this.context.userLocation = userLocation;
        }

        // Notify listeners
        this.notifyListeners(userMessage);

        // Set typing indicator
        this.setTyping(true);

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));

        // Generate response
        const response = await this.generateResponse(content);
        this.context.conversationHistory.push(response);

        this.setTyping(false);
        this.notifyListeners(response);

        return response;
    }

    /**
     * Generate AI response based on user input
     */
    private async generateResponse(userInput: string): Promise<ChatMessage> {
        const input = userInput.toLowerCase().trim();

        // Intent detection
        if (this.containsKeywords(input, ['hello', 'hi', 'hey', 'start'])) {
            return this.createMessage('assistant', this.getRandomResponse('greeting'), 'text');
        }

        if (this.containsKeywords(input, ['help', 'what can you do', 'features'])) {
            return this.createMessage('assistant', this.getRandomResponse('help'), 'text');
        }

        if (this.containsKeywords(input, ['safety', 'safe', 'security', 'danger', 'risk'])) {
            return this.createSafetyResponse();
        }

        if (this.containsKeywords(input, ['itinerary', 'plan', 'trip', 'visit', 'travel', 'places'])) {
            return this.createItineraryResponse(input);
        }

        if (this.containsKeywords(input, ['restaurant', 'food', 'eat', 'dining', 'cuisine'])) {
            return this.createFoodResponse();
        }

        if (this.containsKeywords(input, ['weather', 'temperature', 'rain', 'climate'])) {
            return this.createWeatherResponse();
        }

        if (this.containsKeywords(input, ['emergency', 'help', 'urgent', 'sos', 'police'])) {
            return this.createEmergencyResponse();
        }

        if (this.containsKeywords(input, ['hotel', 'accommodation', 'stay', 'booking'])) {
            return this.createAccommodationResponse();
        }

        // Default response with suggestions
        return this.createDefaultResponse();
    }

    private containsKeywords(input: string, keywords: string[]): boolean {
        return keywords.some(keyword => input.includes(keyword));
    }

    private createSafetyResponse(): ChatMessage {
        const safetyTips = [
            "• Stay in well-lit, populated areas especially at night",
            "• Keep copies of important documents in separate bags",
            "• Use official transportation and avoid unlicensed taxis",
            "• Stay connected - share your location with trusted contacts",
            "• Trust your instincts and avoid situations that feel unsafe",
            "• Keep emergency numbers handy: Police (100), Ambulance (108)"
        ];

        const response = this.createMessage(
            'assistant',
            `Here are important safety tips for your travels:\n\n${safetyTips.join('\n')}\n\nI'm also monitoring real-time safety conditions and will alert you of any risks in your area. Stay safe!`,
            'warning'
        );

        response.metadata = {
            suggestions: [
                "Show me safe routes to my destination",
                "What's the current risk level in my area?",
                "Emergency contact information",
                "Safe places to stay nearby"
            ]
        };

        return response;
    }

    private createItineraryResponse(input: string): ChatMessage {
        // Detect destination from input
        let destination = 'delhi'; // default
        if (input.includes('mumbai') || input.includes('bombay')) destination = 'mumbai';
        if (input.includes('jaipur') || input.includes('pink city')) destination = 'jaipur';

        const dest = this.destinations[destination as keyof typeof this.destinations];

        // Create sample itinerary
        const itinerary: ItinerarySuggestion = {
            title: `3-Day ${dest.name} Adventure`,
            duration: "3 days",
            locations: dest.attractions.slice(0, 6).map((attraction, index) => ({
                name: attraction.name,
                address: `${attraction.name}, ${dest.name}`,
                lat: attraction.lat,
                lng: attraction.lng,
                duration: attraction.duration,
                description: attraction.description,
                tips: [
                    "Best visited in morning hours",
                    "Carry water and wear comfortable shoes",
                    "Photography may require permits"
                ],
                safetyScore: attraction.safety
            })),
            totalCost: "₹2,500 - ₹5,000 per person",
            bestTime: "October to March (pleasant weather)",
            safetyNotes: [
                "All locations have good safety ratings",
                "Use official tour guides when available",
                "Keep belongings secure in crowded areas"
            ]
        };

        const response = this.createMessage(
            'assistant',
            `I've created a fantastic ${dest.name} itinerary for you! This includes the city's must-see attractions with safety considerations.`,
            'itinerary'
        );

        response.metadata = {
            itinerary,
            suggestions: [
                "Modify this itinerary",
                "Add more days to the trip",
                "Show nearby restaurants",
                "Book accommodations",
                "Get transportation options"
            ]
        };

        return response;
    }

    private createFoodResponse(): ChatMessage {
        const foodRecommendations = [
            "🍛 **Karim's** - Famous for Mughlai cuisine (Old Delhi)",
            "🥘 **Paranthe Wali Gali** - Traditional stuffed parathas",
            "🍨 **India Gate Ice Cream** - Street-side kulfi and ice cream",
            "🫖 **Giani's** - Popular for lassi and traditional sweets",
            "🍕 **Connaught Place** - Various cuisines and cafes"
        ];

        const response = this.createMessage(
            'assistant',
            `Here are some great food spots I recommend:\n\n${foodRecommendations.join('\n')}\n\nAll these places are tourist-friendly with good hygiene standards. Would you like directions to any of these?`,
            'suggestion'
        );

        response.metadata = {
            suggestions: [
                "Show restaurants near me",
                "Vegetarian food options",
                "Street food safety tips",
                "Fine dining recommendations",
                "Local specialties to try"
            ]
        };

        return response;
    }

    private createWeatherResponse(): ChatMessage {
        // Mock weather data
        const weather = {
            temperature: "28°C",
            condition: "Partly Cloudy",
            humidity: "65%",
            windSpeed: "12 km/h"
        };

        const response = this.createMessage(
            'assistant',
            `Current weather conditions:\n\n🌡️ Temperature: ${weather.temperature}\n☁️ Condition: ${weather.condition}\n💧 Humidity: ${weather.humidity}\n💨 Wind: ${weather.windSpeed}\n\nPerfect weather for sightseeing! Don't forget sunscreen and stay hydrated.`,
            'text'
        );

        response.metadata = {
            suggestions: [
                "5-day weather forecast",
                "Best time to visit attractions",
                "What to wear today",
                "Indoor activities for rainy days"
            ]
        };

        return response;
    }

    private createEmergencyResponse(): ChatMessage {
        const emergencyContacts = [
            "🚔 Police: 100",
            "🚑 Ambulance: 108",
            "🔥 Fire Brigade: 101",
            "👩‍⚕️ Women Helpline: 1091",
            "🏛️ Tourist Helpline: 1363"
        ];

        const response = this.createMessage(
            'assistant',
            `**Emergency Contacts:**\n\n${emergencyContacts.join('\n')}\n\nIf this is an urgent situation, please call the appropriate number immediately. I can also help you share your location with emergency contacts or find the nearest hospital/police station.`,
            'warning'
        );

        response.metadata = {
            suggestions: [
                "Share my location with emergency contacts",
                "Find nearest hospital",
                "Find nearest police station",
                "Contact travel insurance",
                "Embassy contact information"
            ]
        };

        return response;
    }

    private createAccommodationResponse(): ChatMessage {
        const hotels = [
            "🏨 **The Imperial** - Luxury heritage hotel (5⭐)",
            "🏨 **ITC Maurya** - Premium business hotel (5⭐)",
            "🏨 **Hotel Ashok** - Government-run hotel (4⭐)",
            "🏨 **Hotel Palace Heights** - Mid-range option (3⭐)",
            "🏨 **Zostel Delhi** - Budget backpacker hostel"
        ];

        const response = this.createMessage(
            'assistant',
            `Here are accommodation options across different budgets:\n\n${hotels.join('\n')}\n\nAll recommendations are verified for safety and are in well-connected areas. Would you like me to check availability for specific dates?`,
            'suggestion'
        );

        response.metadata = {
            suggestions: [
                "Check hotel availability",
                "Compare prices",
                "Hotels near attractions",
                "Budget-friendly options",
                "Booking assistance"
            ]
        };

        return response;
    }

    private createDefaultResponse(): ChatMessage {
        const defaultResponses = [
            "I'd be happy to help you with that! I can assist with travel planning, safety information, local recommendations, and more. What specific information are you looking for?",
            "That's interesting! Let me help you explore your options. I can provide information about destinations, create itineraries, suggest safe places, and much more.",
            "I'm here to make your travel experience amazing! Could you be more specific about what you need? I can help with planning, safety, recommendations, or any travel-related questions."
        ];

        const response = this.createMessage(
            'assistant',
            this.getRandomResponse(defaultResponses),
            'text'
        );

        response.metadata = {
            suggestions: [
                "Plan a custom itinerary",
                "Safety tips and information",
                "Local food recommendations",
                "Weather and best time to visit",
                "Emergency assistance"
            ]
        };

        return response;
    }

    /**
     * Create a new message
     */
    private createMessage(
        role: 'user' | 'assistant',
        content: string,
        type: ChatMessage['type'] = 'text'
    ): ChatMessage {
        return {
            id: this.generateMessageId(),
            role,
            content,
            timestamp: new Date().toISOString(),
            type
        };
    }

    /**
     * Get random response from array
     */
    private getRandomResponse(responses: string[] | string): string {
        if (typeof responses === 'string') {
            return this.responses[responses as keyof typeof this.responses][0] || responses;
        }
        return responses[Math.floor(Math.random() * responses.length)];
    }

    /**
     * Generate unique message ID
     */
    private generateMessageId(): string {
        return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Set typing indicator
     */
    private setTyping(typing: boolean): void {
        this.isTyping = typing;
    }

    /**
     * Subscribe to message updates
     */
    subscribeToMessages(callback: (message: ChatMessage) => void): () => void {
        this.messageListeners.push(callback);

        return () => {
            const index = this.messageListeners.indexOf(callback);
            if (index > -1) {
                this.messageListeners.splice(index, 1);
            }
        };
    }

    /**
     * Notify all listeners of new message
     */
    private notifyListeners(message: ChatMessage): void {
        this.messageListeners.forEach(listener => {
            try {
                listener(message);
            } catch (error) {
                console.error('Error notifying message listener:', error);
            }
        });
    }

    /**
     * Get conversation history
     */
    getConversationHistory(): ChatMessage[] {
        return [...this.context.conversationHistory];
    }

    /**
     * Get typing status
     */
    isAssistantTyping(): boolean {
        return this.isTyping;
    }

    /**
     * Clear conversation history
     */
    clearHistory(): void {
        this.context.conversationHistory = [];
        this.initializeChat();
    }

    /**
     * Update user preferences
     */
    updateUserPreferences(preferences: Partial<ChatContext['userPreferences']>): void {
        this.context.userPreferences = {
            ...this.context.userPreferences,
            ...preferences
        };
    }

    /**
     * Get quick suggestions based on context
     */
    getQuickSuggestions(): string[] {
        const defaultSuggestions = [
            "Plan a 3-day itinerary",
            "Show me safe places nearby",
            "Best restaurants in the area",
            "Current weather conditions",
            "Emergency contact information"
        ];

        return defaultSuggestions;
    }

    /**
     * Process quick suggestion click
     */
    async processQuickSuggestion(suggestion: string): Promise<ChatMessage> {
        return this.sendMessage(suggestion, this.context.userLocation);
    }
}

// Create singleton instance
export const aiTravelChatbot = new AITravelChatbot();