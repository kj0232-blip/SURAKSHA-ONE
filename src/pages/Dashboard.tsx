import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SOSButton } from '@/components/ui/sos-button';
import { SafetyScore } from '@/components/ui/safety-score';
import {
  MapPin,
  Route,
  Bell,
  Settings,
  User,
  Navigation,
  Clock,
  AlertCircle,
  Shield,
  LogOut,
  Phone,
  Brain,
  Sparkles
} from 'lucide-react';
import GoogleMap from '@/components/GoogleMap';
import { HeatmapControls } from '@/components/RiskHeatmap';
import LanguageSelector from '@/components/LanguageSelector';
import RiskAlerts, { AlertNotification } from '@/components/RiskAlerts';
import { riskMonitoringService, RiskAlert } from '@/services/RiskMonitoringService';
import { SOSDialog } from '@/components/SOSDialog';
import { emergencyService, EmergencyAlert } from '@/services/EmergencyService';
import { toast } from '@/components/ui/sonner';

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [userLocation, setUserLocation] = React.useState<{ lat: number; lng: number } | null>(null);
  const [activeAlert, setActiveAlert] = React.useState<RiskAlert | null>(null);
  const [riskScore, setRiskScore] = React.useState<number>(85);
  const [showSOSDialog, setShowSOSDialog] = React.useState(false);
  const [emergencyAlerts, setEmergencyAlerts] = React.useState<EmergencyAlert[]>([]);

  const currentItinerary = {
    title: "Delhi Heritage Tour",
    location: "Red Fort, Delhi",
    nextStop: t('dashboard.nextStop') + ": India Gate",
    timeRemaining: t('dashboard.timeRemaining') + ": 2 hours 30 minutes"
  };

  const recentAlerts = [
    { type: 'warning', message: t('alerts.heavyTraffic'), time: t('alerts.timeAgo.5min') },
    { type: 'info', message: t('alerts.touristHotspot'), time: t('alerts.timeAgo.15min') },
    { type: 'success', message: t('alerts.safeZone'), time: t('alerts.timeAgo.30min') }
  ];

  const quickActions = [
    {
      title: t('itinerary.title'),
      description: t('dashboard.viewManagePlans'),
      icon: Route,
      action: () => navigate('/itinerary'),
      color: 'bg-primary'
    },
    {
      title: t('blockchain.title'),
      description: t('dashboard.secureDigitalIdentity'),
      icon: Shield,
      action: () => navigate('/register'),
      color: 'bg-blue-600'
    },
    {
      title: t('profile.title'),
      description: t('dashboard.updatePersonalInfo'),
      icon: User,
      action: () => navigate('/profile'),
      color: 'bg-accent'
    },
    {
      title: t('settings.title'),
      description: t('dashboard.appPreferencesSecurity'),
      icon: Settings,
      action: () => navigate('/settings'),
      color: 'bg-secondary'
    },
    {
      title: 'AI Prediction System',
      description: 'Advanced risk analysis and predictive insights',
      icon: Brain,
      action: () => navigate('/ai-prediction'),
      color: 'bg-gradient-to-r from-purple-500 to-pink-500'
    }
  ];

  const handleLogout = () => {
    navigate('/');
  };

  const handleSOS = () => {
    if (!userLocation) {
      toast.error('Location Required', {
        description: 'Please enable location services to use emergency features.'
      });
      return;
    }
    setShowSOSDialog(true);
  };

  const handleEmergencyTriggered = React.useCallback((alert: EmergencyAlert) => {
    setEmergencyAlerts(prev => [alert, ...prev].slice(0, 10)); // Keep last 10 alerts

    // Update risk score for active emergencies
    setRiskScore(prev => Math.max(prev - 30, 10));

    toast.success('Emergency Alert Active', {
      description: `Emergency services notified for ${alert.type} emergency.`,
      duration: 10000
    });
  }, []);

  // Handle location updates from Google Maps
  const handleLocationUpdate = React.useCallback((location: { lat: number; lng: number }) => {
    setUserLocation(location);
  }, []);

  // Load emergency alerts on mount
  React.useEffect(() => {
    const loadEmergencyAlerts = () => {
      const alerts = emergencyService.getActiveAlerts().filter(alert => alert.status === 'active');
      setEmergencyAlerts(alerts);
    };

    loadEmergencyAlerts();

    // Subscribe to emergency alerts
    const emergencyUnsubscribe = emergencyService.subscribeToAlerts((alert) => {
      if (alert.status === 'active') {
        handleEmergencyTriggered(alert);
      } else {
        setEmergencyAlerts(prev => prev.filter(a => a.id !== alert.id));
      }
    });

    return emergencyUnsubscribe;
  }, [handleEmergencyTriggered]);

  // Handle risk alert notifications
  React.useEffect(() => {
    const unsubscribe = riskMonitoringService.subscribeToAlerts((alert) => {
      // Show critical alerts as notifications
      if (alert.severity === 'critical' || alert.severity === 'high') {
        setActiveAlert(alert);
      }

      // Update risk score based on alerts
      if (alert.type === 'crime') {
        setRiskScore(prev => Math.max(prev - 15, 20));
      } else if (alert.type === 'disaster') {
        setRiskScore(prev => Math.max(prev - 20, 15));
      }
    });

    return () => unsubscribe();
  }, []);

  // Dismiss active alert notification
  const dismissAlert = () => {
    setActiveAlert(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">{t('app.name')}</h1>
                <p className="text-xs text-muted-foreground">{t('app.tagline')}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <LanguageSelector />
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate('/register')}
                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Shield className="h-4 w-4" />
                {t('navigation.blockchainId')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                {t('navigation.logout')}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Current Status & Quick Actions */}
          <div className="space-y-6">
            {/* Safety Score */}
            <SafetyScore score={riskScore} className="animate-slide-up" />

            {/* Risk Alerts */}
            <div className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
              <RiskAlerts
                userLocation={userLocation}
                onAlertClick={(alert) => {
                  console.log('Alert clicked:', alert);
                  // Could navigate to detailed alert view
                }}
              />
            </div>

            {/* Blockchain Registration Status */}
            <Card className="animate-slide-up border-blue-200 bg-blue-50/50" style={{ animationDelay: '0.05s' }}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    {t('dashboard.digitalIdentity')}
                  </CardTitle>
                  <Badge className="bg-yellow-100 text-yellow-800">{t('dashboard.setupRequired')}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {t('dashboard.secureProfile')}
                </p>
                <Button
                  onClick={() => navigate('/register')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  size="sm"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  {t('dashboard.completeRegistration')}
                </Button>
              </CardContent>
            </Card>

            {/* Current Itinerary */}
            <Card className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{t('dashboard.currentTrip')}</CardTitle>
                  <Badge className="bg-success/20 text-success">{t('dashboard.active')}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">{currentItinerary.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {currentItinerary.location}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Navigation className="h-4 w-4" />
                    Next: {currentItinerary.nextStop}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-accent">
                    <Clock className="h-4 w-4" />
                    {currentItinerary.timeRemaining} remaining
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Card
                    key={action.title}
                    className="cursor-pointer hover:shadow-glow transition-all duration-300 group"
                    onClick={action.action}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${action.color} group-hover:scale-110 transition-transform duration-200`}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{action.title}</h3>
                          <p className="text-sm text-muted-foreground">{action.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Center Column - Map Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Map Placeholder */}
            <Card className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {t('dashboard.liveLocation')}
                </CardTitle>
                <CardDescription>
                  {t('dashboard.trackJourney')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96 rounded-lg overflow-hidden">
                  <GoogleMap
                    center={{ lat: 28.6139, lng: 77.2090 }} // Delhi, India
                    zoom={12}
                    enableLiveLocation={true}
                    enableRiskMonitoring={false}
                    onLocationUpdate={handleLocationUpdate}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Heatmap Controls - Now above Recent Alerts */}
            <div className="animate-slide-up" style={{ animationDelay: '0.35s' }}>
              <HeatmapControls
                isVisible={true}
                heatmapType={'all'}
                onVisibilityChange={() => { }}
                onTypeChange={() => { }}
                dataCount={0}
                isLoading={false}
              />
            </div>

            {/* Recent Alerts */}
            <Card className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  {t('dashboard.recentAlerts')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentAlerts.map((alert, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border/50"
                    >
                      <AlertCircle className={`h-4 w-4 mt-0.5 ${alert.type === 'success' ? 'text-success' :
                        alert.type === 'warning' ? 'text-warning' :
                          'text-primary'
                        }`} />
                      <div className="flex-1">
                        <p className="text-sm text-foreground">{alert.message}</p>
                        <p className="text-xs text-muted-foreground">{alert.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Floating SOS Button */}
      <SOSButton
        onEmergency={handleSOS}
        userLocation={userLocation}
        onEmergencyTriggered={handleEmergencyTriggered}
      />

      {/* SOS Emergency Dialog */}
      <SOSDialog
        isOpen={showSOSDialog}
        onClose={() => setShowSOSDialog(false)}
        userLocation={userLocation}
        onEmergencyTriggered={handleEmergencyTriggered}
      />

      {/* Alert Notification Overlay */}
      {activeAlert && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          <AlertNotification
            alert={activeAlert}
            onDismiss={dismissAlert}
            onAction={() => {
              console.log('Navigate to alert details');
              dismissAlert();
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Dashboard;