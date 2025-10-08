import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, MessageCircle, X, MapPin, Clock, Star, Minimize2, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTranslation } from 'react-i18next';
import { aiTravelChatbot, ChatMessage, ItinerarySuggestion } from '@/services/AITravelChatbot';
import { toast } from '@/components/ui/sonner';

interface TravelChatbotProps {
    userLocation?: { lat: number; lng: number } | null;
    onItinerarySuggestion?: (itinerary: ItinerarySuggestion) => void;
    className?: string;
}

export const TravelChatbot: React.FC<TravelChatbotProps> = ({
    userLocation,
    onItinerarySuggestion,
    className = ""
}) => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Initialize chatbot and load messages
    useEffect(() => {
        const loadMessages = () => {
            const history = aiTravelChatbot.getConversationHistory();
            setMessages(history);
        };

        loadMessages();

        // Subscribe to new messages
        const unsubscribe = aiTravelChatbot.subscribeToMessages((message) => {
            setMessages(prev => [...prev, message]);

            // Handle itinerary suggestions
            if (message.metadata?.itinerary && onItinerarySuggestion) {
                onItinerarySuggestion(message.metadata.itinerary);
            }
        });

        return unsubscribe;
    }, [onItinerarySuggestion]);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Monitor typing status
    useEffect(() => {
        const checkTyping = () => {
            setIsTyping(aiTravelChatbot.isAssistantTyping());
        };

        const interval = setInterval(checkTyping, 100);
        return () => clearInterval(interval);
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = async () => {
        if (!inputText.trim()) return;

        try {
            setInputText('');
            await aiTravelChatbot.sendMessage(inputText, userLocation || undefined);
        } catch (error) {
            console.error('Failed to send message:', error);
            toast.error('Failed to send message', {
                description: 'Please try again.'
            });
        }
    };

    const handleQuickSuggestion = async (suggestion: string) => {
        try {
            await aiTravelChatbot.processQuickSuggestion(suggestion);
        } catch (error) {
            console.error('Failed to process suggestion:', error);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const toggleChat = () => {
        setIsOpen(!isOpen);
        if (!isOpen) {
            setIsMinimized(false);
            // Focus input when opening
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    const toggleMinimize = () => {
        setIsMinimized(!isMinimized);
    };

    const clearHistory = () => {
        aiTravelChatbot.clearHistory();
        toast.success('Chat history cleared');
    };

    const formatMessageContent = (content: string) => {
        // Simple formatting for better readability
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold text
            .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic text
            .replace(/\n/g, '<br>'); // Line breaks
    };

    const getMessageIcon = (message: ChatMessage) => {
        if (message.role === 'user') return null;

        switch (message.type) {
            case 'suggestion':
                return <Sparkles className="h-3 w-3 text-blue-500" />;
            case 'itinerary':
                return <MapPin className="h-3 w-3 text-green-500" />;
            case 'warning':
                return <span className="h-3 w-3 text-red-500">⚠️</span>;
            default:
                return <Bot className="h-3 w-3 text-gray-500" />;
        }
    };

    const renderItinerarySuggestion = (itinerary: ItinerarySuggestion) => (
        <Card className="mt-3 border-blue-200 bg-blue-50">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-600" />
                    {itinerary.title}
                </CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {itinerary.duration}
                    </span>
                    <span>{itinerary.totalCost}</span>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="space-y-2">
                    {itinerary.locations.slice(0, 3).map((location, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-white rounded-lg">
                            <div>
                                <p className="font-medium text-sm">{location.name}</p>
                                <p className="text-xs text-muted-foreground">{location.duration}</p>
                            </div>
                            <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 text-yellow-500" />
                                <span className="text-xs">{(location.safetyScore / 10).toFixed(1)}</span>
                            </div>
                        </div>
                    ))}
                    {itinerary.locations.length > 3 && (
                        <p className="text-xs text-center text-muted-foreground">
                            +{itinerary.locations.length - 3} more locations...
                        </p>
                    )}
                </div>

                <Button
                    size="sm"
                    className="w-full"
                    onClick={() => onItinerarySuggestion?.(itinerary)}
                >
                    Add to My Itineraries
                </Button>
            </CardContent>
        </Card>
    );

    // Floating chat button
    if (!isOpen) {
        return (
            <div className={`fixed bottom-20 right-6 z-40 ${className}`}>
                <Button
                    onClick={toggleChat}
                    className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                    size="icon"
                >
                    <MessageCircle className="h-6 w-6" />
                </Button>
                <div className="absolute -top-3 -right-1 h-4 w-4 bg-red-500 rounded-full animate-pulse" />
            </div>
        );
    }

    return (
        <div className={`fixed bottom-6 right-6 z-40 ${className}`}>
            <Card className={`w-80 transition-all duration-300 shadow-xl ${isMinimized ? 'h-16' : 'h-96'}`}>
                {/* Chat Header */}
                <CardHeader className="pb-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8 bg-white/20">
                                <AvatarFallback className="bg-transparent">
                                    <Bot className="h-5 w-5" />
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-sm">Travel Assistant</CardTitle>
                                <p className="text-xs opacity-90">Always here to help!</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={toggleMinimize}
                                className="h-6 w-6 p-0 hover:bg-white/20"
                            >
                                {isMinimized ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={toggleChat}
                                className="h-6 w-6 p-0 hover:bg-white/20"
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                </CardHeader>

                {/* Chat Content */}
                {!isMinimized && (
                    <CardContent className="p-0 flex flex-col h-80">
                        {/* Messages Area */}
                        <ScrollArea className="flex-1 p-4">
                            <div className="space-y-4">
                                {messages.map((message, index) => (
                                    <div
                                        key={message.id}
                                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[80%] rounded-lg p-3 ${message.role === 'user'
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-gray-100 text-gray-900'
                                                }`}
                                        >
                                            <div className="flex items-start gap-2">
                                                {getMessageIcon(message)}
                                                <div className="flex-1">
                                                    <div
                                                        className="text-sm"
                                                        dangerouslySetInnerHTML={{
                                                            __html: formatMessageContent(message.content)
                                                        }}
                                                    />

                                                    {/* Render itinerary if present */}
                                                    {message.metadata?.itinerary && renderItinerarySuggestion(message.metadata.itinerary)}

                                                    {/* Quick suggestions */}
                                                    {message.metadata?.suggestions && message.role === 'assistant' && (
                                                        <div className="mt-3 space-y-2">
                                                            <p className="text-xs opacity-70">Quick suggestions:</p>
                                                            <div className="flex flex-wrap gap-1">
                                                                {message.metadata.suggestions.slice(0, 3).map((suggestion, i) => (
                                                                    <Button
                                                                        key={i}
                                                                        variant="outline"
                                                                        size="sm"
                                                                        className="text-xs h-6 px-2"
                                                                        onClick={() => handleQuickSuggestion(suggestion)}
                                                                    >
                                                                        {suggestion}
                                                                    </Button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="text-xs opacity-70 mt-2 text-right">
                                                {new Date(message.timestamp).toLocaleTimeString()}
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Typing indicator */}
                                {isTyping && (
                                    <div className="flex justify-start">
                                        <div className="bg-gray-100 rounded-lg p-3 max-w-[80%]">
                                            <div className="flex items-center gap-2">
                                                <Bot className="h-4 w-4 text-gray-500" />
                                                <div className="flex space-x-1">
                                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div ref={messagesEndRef} />
                            </div>
                        </ScrollArea>

                        {/* Input Area */}
                        <div className="p-4 border-t bg-gray-50">
                            <div className="flex items-center gap-2">
                                <Input
                                    ref={inputRef}
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Ask about travel plans, safety, or recommendations..."
                                    className="flex-1 text-sm"
                                    disabled={isTyping}
                                />
                                <Button
                                    onClick={handleSendMessage}
                                    disabled={!inputText.trim() || isTyping}
                                    size="sm"
                                    className="px-3"
                                >
                                    <Send className="h-4 w-4" />
                                </Button>
                            </div>

                            {/* Quick actions */}
                            <div className="flex gap-1 mt-2">
                                {aiTravelChatbot.getQuickSuggestions().slice(0, 2).map((suggestion, index) => (
                                    <Button
                                        key={index}
                                        variant="ghost"
                                        size="sm"
                                        className="text-xs h-6 px-2"
                                        onClick={() => handleQuickSuggestion(suggestion)}
                                    >
                                        {suggestion}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>
        </div>
    );
};