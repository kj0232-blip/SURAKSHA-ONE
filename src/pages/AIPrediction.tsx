import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
    ArrowLeft,
    Brain,
    TrendingUp,
    AlertTriangle,
    Shield,
    MapPin,
    Clock,
    Target,
    BarChart3,
    Zap,
    RefreshCw,
    Settings,
    Eye,
    Calendar,
    Users,
    Map
} from 'lucide-react';
import { RiskAnalysisAI } from '@/ai/RiskAnalysisAI';
import { riskMonitoringService } from '@/services/RiskMonitoringService';
import { toast } from '@/components/ui/sonner';
import LanguageSelector from '@/components/LanguageSelector';

interface PredictionResult {
    type: 'crime' | 'disaster' | 'crowd';
    location: { lat: number; lng: number; name: string };
    confidence: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    timeframe: string;
    factors: string[];
    recommendations: string[];
    timestamp: string;
}

interface ModelMetrics {
    accuracy: number;
    precision: number;
    recall: number;
    lastTrained: string;
    dataPoints: number;
}

interface PredictionSettings {
    sensitivity: number;
    timeRange: number;
    locationRadius: number;
    autoRefresh: boolean;
    showConfidence: boolean;
    realTimeUpdates: boolean;
}

const AIPrediction = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [aiAnalyzer] = useState(() => new RiskAnalysisAI());
    const [isLoading, setIsLoading] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [predictions, setPredictions] = useState<PredictionResult[]>([]);
    const [modelMetrics, setModelMetrics] = useState<Record<string, ModelMetrics>>({
        crime: { accuracy: 0.87, precision: 0.84, recall: 0.89, lastTrained: '2024-09-16', dataPoints: 1250 },
        disaster: { accuracy: 0.92, precision: 0.91, recall: 0.93, lastTrained: '2024-09-16', dataPoints: 890 },
        crowd: { accuracy: 0.78, precision: 0.81, recall: 0.76, lastTrained: '2024-09-16', dataPoints: 567 }
    });

    const [settings, setSettings] = useState<PredictionSettings>({
        sensitivity: 75,
        timeRange: 24,
        locationRadius: 5,
        autoRefresh: true,
        showConfidence: true,
        realTimeUpdates: false
    });

    const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [selectedTab, setSelectedTab] = useState('overview');

    // Initialize AI and get current location
    useEffect(() => {
        const initializeAI = async () => {
            try {
                setIsLoading(true);

                // Get current location
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            setCurrentLocation({
                                lat: position.coords.latitude,
                                lng: position.coords.longitude
                            });
                        },
                        (error) => {
                            console.warn('Location access denied:', error);
                            // Fallback to Delhi coordinates
                            setCurrentLocation({ lat: 28.6139, lng: 77.2090 });
                        }
                    );
                } else {
                    setCurrentLocation({ lat: 28.6139, lng: 77.2090 });
                }

                // Wait for AI initialization
                await new Promise(resolve => setTimeout(resolve, 2000));

                await runPredictionAnalysis();
                setIsLoading(false);
            } catch (error) {
                console.error('AI initialization failed:', error);
                toast.error('AI Initialization Failed', {
                    description: 'Unable to initialize AI prediction models.'
                });
                setIsLoading(false);
            }
        };

        initializeAI();
    }, []);

    // Auto-refresh predictions
    useEffect(() => {
        if (!settings.autoRefresh || !currentLocation) return;

        const interval = setInterval(() => {
            if (!isAnalyzing) {
                runPredictionAnalysis();
            }
        }, 60000); // Refresh every minute

        return () => clearInterval(interval);
    }, [settings.autoRefresh, currentLocation, isAnalyzing]);

    const runPredictionAnalysis = useCallback(async () => {
        if (!currentLocation || isAnalyzing) return;

        try {
            setIsAnalyzing(true);

            // Generate mock predictions based on current settings
            const newPredictions: PredictionResult[] = await generatePredictions();

            setPredictions(newPredictions);

            if (settings.realTimeUpdates) {
                toast.success('Predictions Updated', {
                    description: `Generated ${newPredictions.length} new risk predictions`
                });
            }
        } catch (error) {
            console.error('Prediction analysis failed:', error);
            toast.error('Analysis Failed', {
                description: 'Unable to generate risk predictions.'
            });
        } finally {
            setIsAnalyzing(false);
        }
    }, [currentLocation, isAnalyzing, settings]);

    const generatePredictions = async (): Promise<PredictionResult[]> => {
        // Simulate AI prediction generation
        const locations = [
            { lat: 28.6139, lng: 77.2090, name: 'Connaught Place' },
            { lat: 28.6562, lng: 77.2410, name: 'Red Fort' },
            { lat: 28.6129, lng: 77.2295, name: 'India Gate' },
            { lat: 28.5535, lng: 77.2588, name: 'Lotus Temple' },
            { lat: 28.5244, lng: 77.1855, name: 'Qutub Minar' }
        ];

        const predictionTypes: Array<'crime' | 'disaster' | 'crowd'> = ['crime', 'disaster', 'crowd'];
        const riskLevels: Array<'low' | 'medium' | 'high' | 'critical'> = ['low', 'medium', 'high', 'critical'];

        const predictions: PredictionResult[] = [];

        for (let i = 0; i < Math.min(8, locations.length * 2); i++) {
            const location = locations[Math.floor(Math.random() * locations.length)];
            const type = predictionTypes[Math.floor(Math.random() * predictionTypes.length)];
            const riskLevel = riskLevels[Math.floor(Math.random() * riskLevels.length)];

            predictions.push({
                type,
                location,
                confidence: Math.random() * 0.4 + 0.6, // 60-100% confidence
                riskLevel,
                timeframe: `Next ${Math.floor(Math.random() * 12) + 1} hours`,
                factors: generateFactors(type),
                recommendations: generateRecommendations(type, riskLevel),
                timestamp: new Date().toISOString()
            });
        }

        return predictions.sort((a, b) => {
            const riskOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            return riskOrder[b.riskLevel] - riskOrder[a.riskLevel];
        });
    };

    const generateFactors = (type: 'crime' | 'disaster' | 'crowd'): string[] => {
        const factorMap = {
            crime: ['High foot traffic', 'Limited surveillance', 'Historical incidents', 'Economic factors', 'Time patterns'],
            disaster: ['Weather conditions', 'Seismic activity', 'Infrastructure age', 'Environmental factors', 'Seasonal patterns'],
            crowd: ['Event schedules', 'Tourist season', 'Weekend patterns', 'Festival calendar', 'Transportation hubs']
        };

        const factors = factorMap[type];
        return factors.slice(0, Math.floor(Math.random() * 3) + 2);
    };

    const generateRecommendations = (type: 'crime' | 'disaster' | 'crowd', riskLevel: string): string[] => {
        const recommendations = {
            crime: {
                low: ['Stay aware of surroundings', 'Avoid displaying valuables'],
                medium: ['Travel in groups', 'Use well-lit routes', 'Stay in populated areas'],
                high: ['Consider alternative routes', 'Inform others of plans', 'Keep emergency contacts ready'],
                critical: ['Avoid the area if possible', 'Contact local authorities', 'Have emergency plan ready']
            },
            disaster: {
                low: ['Check weather updates', 'Keep emergency kit ready'],
                medium: ['Monitor official alerts', 'Plan evacuation routes', 'Stock essential supplies'],
                high: ['Follow evacuation orders', 'Stay indoors if advised', 'Monitor emergency channels'],
                critical: ['Evacuate immediately', 'Follow emergency protocols', 'Seek official guidance']
            },
            crowd: {
                low: ['Plan arrival time', 'Check crowd density apps'],
                medium: ['Avoid peak hours', 'Use alternative entrances', 'Stay hydrated'],
                high: ['Consider postponing visit', 'Use crowd management apps', 'Stay with group'],
                critical: ['Avoid the area', 'Wait for crowd to disperse', 'Follow official guidance']
            }
        };

        return recommendations[type][riskLevel as keyof typeof recommendations[typeof type]] || [];
    };

    const updateSettings = (key: keyof PredictionSettings, value: any) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const getRiskColor = (riskLevel: string) => {
        switch (riskLevel) {
            case 'low': return 'text-green-600 bg-green-100';
            case 'medium': return 'text-yellow-600 bg-yellow-100';
            case 'high': return 'text-orange-600 bg-orange-100';
            case 'critical': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'crime': return <Shield className="h-4 w-4" />;
            case 'disaster': return <AlertTriangle className="h-4 w-4" />;
            case 'crowd': return <Users className="h-4 w-4" />;
            default: return <Target className="h-4 w-4" />;
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <Brain className="h-16 w-16 text-blue-600 animate-pulse mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Initializing AI Prediction System</h3>
                    <p className="text-muted-foreground">Training neural networks...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-lg border-b border-border">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            onClick={() => navigate('/dashboard')}
                            className="gap-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold flex items-center gap-2">
                                <Brain className="h-6 w-6 text-blue-600" />
                                AI Risk Prediction
                            </h1>
                            <p className="text-sm text-muted-foreground">Advanced predictive analytics</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            onClick={runPredictionAnalysis}
                            disabled={isAnalyzing}
                            variant="outline"
                            size="sm"
                            className="gap-2"
                        >
                            <RefreshCw className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                            {isAnalyzing ? 'Analyzing...' : 'Refresh'}
                        </Button>
                        <LanguageSelector />
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-6">
                <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="overview" className="gap-2">
                            <Eye className="h-4 w-4" />
                            Overview
                        </TabsTrigger>
                        <TabsTrigger value="predictions" className="gap-2">
                            <Target className="h-4 w-4" />
                            Predictions
                        </TabsTrigger>
                        <TabsTrigger value="analytics" className="gap-2">
                            <BarChart3 className="h-4 w-4" />
                            Analytics
                        </TabsTrigger>
                        <TabsTrigger value="settings" className="gap-2">
                            <Settings className="h-4 w-4" />
                            Settings
                        </TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-6">
                        {/* Status Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="border-blue-200 bg-blue-50">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Brain className="h-5 w-5 text-blue-600" />
                                        AI Status
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between">
                                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                                        <span className="text-sm text-muted-foreground">
                                            {predictions.length} predictions
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-orange-200 bg-orange-50">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <TrendingUp className="h-5 w-5 text-orange-600" />
                                        Risk Trends
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-sm">Overall Risk</span>
                                            <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
                                        </div>
                                        <Progress value={65} className="h-2" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-purple-200 bg-purple-50">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-purple-600" />
                                        Last Updated
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">
                                        {new Date().toLocaleTimeString()}
                                    </p>
                                    {settings.autoRefresh && (
                                        <Badge className="mt-2 bg-blue-100 text-blue-800">Auto-refresh On</Badge>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Recent Predictions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="h-5 w-5" />
                                    Recent Predictions
                                </CardTitle>
                                <CardDescription>
                                    Latest AI-generated risk predictions for your area
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {predictions.slice(0, 5).map((prediction, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                {getTypeIcon(prediction.type)}
                                                <div>
                                                    <p className="font-medium">{prediction.location.name}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {prediction.type.charAt(0).toUpperCase() + prediction.type.slice(1)} risk
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <Badge className={getRiskColor(prediction.riskLevel)}>
                                                    {prediction.riskLevel.toUpperCase()}
                                                </Badge>
                                                {settings.showConfidence && (
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {Math.round(prediction.confidence * 100)}% confidence
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Predictions Tab */}
                    <TabsContent value="predictions" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {predictions.map((prediction, index) => (
                                <Card key={index} className="border-l-4 border-l-blue-500">
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="flex items-center gap-2 text-lg">
                                                {getTypeIcon(prediction.type)}
                                                {prediction.location.name}
                                            </CardTitle>
                                            <Badge className={getRiskColor(prediction.riskLevel)}>
                                                {prediction.riskLevel.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <CardDescription>
                                            {prediction.type.charAt(0).toUpperCase() + prediction.type.slice(1)} prediction • {prediction.timeframe}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {settings.showConfidence && (
                                            <div>
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-sm font-medium">Confidence Level</span>
                                                    <span className="text-sm">{Math.round(prediction.confidence * 100)}%</span>
                                                </div>
                                                <Progress value={prediction.confidence * 100} className="h-2" />
                                            </div>
                                        )}

                                        <div>
                                            <h4 className="font-medium mb-2">Contributing Factors</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {prediction.factors.map((factor, i) => (
                                                    <Badge key={i} variant="outline" className="text-xs">
                                                        {factor}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="font-medium mb-2">Recommendations</h4>
                                            <ul className="text-sm space-y-1">
                                                {prediction.recommendations.map((rec, i) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <span className="text-blue-600 mt-1">•</span>
                                                        {rec}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <MapPin className="h-3 w-3" />
                                                {prediction.location.lat.toFixed(4)}, {prediction.location.lng.toFixed(4)}
                                            </span>
                                            <span>{new Date(prediction.timestamp).toLocaleString()}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    {/* Analytics Tab */}
                    <TabsContent value="analytics" className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {Object.entries(modelMetrics).map(([modelType, metrics]) => (
                                <Card key={modelType}>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 capitalize">
                                            {getTypeIcon(modelType)}
                                            {modelType} Model
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            <div>
                                                <div className="flex justify-between mb-1">
                                                    <span className="text-sm">Accuracy</span>
                                                    <span className="text-sm font-medium">{Math.round(metrics.accuracy * 100)}%</span>
                                                </div>
                                                <Progress value={metrics.accuracy * 100} />
                                            </div>

                                            <div>
                                                <div className="flex justify-between mb-1">
                                                    <span className="text-sm">Precision</span>
                                                    <span className="text-sm font-medium">{Math.round(metrics.precision * 100)}%</span>
                                                </div>
                                                <Progress value={metrics.precision * 100} />
                                            </div>

                                            <div>
                                                <div className="flex justify-between mb-1">
                                                    <span className="text-sm">Recall</span>
                                                    <span className="text-sm font-medium">{Math.round(metrics.recall * 100)}%</span>
                                                </div>
                                                <Progress value={metrics.recall * 100} />
                                            </div>
                                        </div>

                                        <div className="border-t pt-3 space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span>Training Data</span>
                                                <span>{metrics.dataPoints.toLocaleString()} points</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span>Last Trained</span>
                                                <span>{metrics.lastTrained}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    {/* Settings Tab */}
                    <TabsContent value="settings" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Prediction Settings</CardTitle>
                                <CardDescription>
                                    Configure AI prediction parameters and behavior
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div>
                                        <Label className="text-base font-medium">
                                            Prediction Sensitivity: {settings.sensitivity}%
                                        </Label>
                                        <p className="text-sm text-muted-foreground mb-3">
                                            Higher sensitivity detects more potential risks
                                        </p>
                                        <Slider
                                            value={[settings.sensitivity]}
                                            onValueChange={([value]) => updateSettings('sensitivity', value)}
                                            max={100}
                                            step={5}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-base font-medium">
                                            Time Range: {settings.timeRange} hours
                                        </Label>
                                        <p className="text-sm text-muted-foreground mb-3">
                                            Prediction window for risk analysis
                                        </p>
                                        <Slider
                                            value={[settings.timeRange]}
                                            onValueChange={([value]) => updateSettings('timeRange', value)}
                                            min={1}
                                            max={72}
                                            step={1}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-base font-medium">
                                            Location Radius: {settings.locationRadius} km
                                        </Label>
                                        <p className="text-sm text-muted-foreground mb-3">
                                            Geographic scope for predictions
                                        </p>
                                        <Slider
                                            value={[settings.locationRadius]}
                                            onValueChange={([value]) => updateSettings('locationRadius', value)}
                                            min={1}
                                            max={50}
                                            step={1}
                                            className="w-full"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4 border-t pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-base font-medium">Auto Refresh</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Automatically update predictions every minute
                                            </p>
                                        </div>
                                        <Switch
                                            checked={settings.autoRefresh}
                                            onCheckedChange={(checked) => updateSettings('autoRefresh', checked)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-base font-medium">Show Confidence Scores</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Display AI confidence levels for predictions
                                            </p>
                                        </div>
                                        <Switch
                                            checked={settings.showConfidence}
                                            onCheckedChange={(checked) => updateSettings('showConfidence', checked)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-base font-medium">Real-time Notifications</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Get notified when new predictions are generated
                                            </p>
                                        </div>
                                        <Switch
                                            checked={settings.realTimeUpdates}
                                            onCheckedChange={(checked) => updateSettings('realTimeUpdates', checked)}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default AIPrediction;