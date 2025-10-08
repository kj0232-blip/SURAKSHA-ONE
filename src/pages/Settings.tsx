import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmergencyContacts } from '@/components/EmergencyContacts';
import {
  ArrowLeft,
  Globe,
  Bell,
  Shield,
  Moon,
  Volume2,
  Smartphone,
  Map,
  Lock,
  HelpCircle,
  LogOut,
  Phone
} from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    language: 'en',
    notifications: true,
    locationSharing: true,
    emergencyAlerts: true,
    voiceAlerts: false,
    offlineMode: true,
    darkMode: false,
    soundEnabled: true
  });

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी (Hindi)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
    { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
    { code: 'or', name: 'ଓଡ଼ିଆ (Odia)' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'as', name: 'অসমীয়া (Assamese)' }
  ];

  const toggleSetting = (key: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const ToggleSwitch = ({ enabled, onToggle, disabled = false }: {
    enabled: boolean;
    onToggle: () => void;
    disabled?: boolean;
  }) => (
    <div
      className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${enabled ? 'bg-success' : 'bg-muted'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} relative`}
      onClick={disabled ? undefined : onToggle}
    >
      <div className={`w-5 h-5 rounded-full bg-white transition-transform absolute top-0.5 ${enabled ? 'translate-x-5' : 'translate-x-0.5'
        }`} />
    </div>
  );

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
                <h1 className="text-xl font-bold text-foreground">Settings</h1>
                <p className="text-sm text-muted-foreground">Customize your app experience</p>
              </div>
            </div>

            <Button
              variant="default"
              size="sm"
              onClick={() => navigate('/register')}
              className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Shield className="h-4 w-4" />
              Blockchain ID
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-6">
          {/* Language & Accessibility */}
          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Language & Accessibility
              </CardTitle>
              <CardDescription>
                Choose your preferred language and accessibility options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Interface Language</label>
                <Select value={settings.language} onValueChange={(value) =>
                  setSettings(prev => ({ ...prev, language: value }))
                }>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">Voice Alerts</div>
                  <div className="text-xs text-muted-foreground">
                    Enable voice notifications for elderly/disabled users
                  </div>
                </div>
                <ToggleSwitch
                  enabled={settings.voiceAlerts}
                  onToggle={() => toggleSetting('voiceAlerts')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notifications
              </CardTitle>
              <CardDescription>
                Control when and how you receive alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">Push Notifications</div>
                  <div className="text-xs text-muted-foreground">
                    Receive alerts for safety updates and emergencies
                  </div>
                </div>
                <ToggleSwitch
                  enabled={settings.notifications}
                  onToggle={() => toggleSetting('notifications')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">Emergency Alerts</div>
                  <div className="text-xs text-muted-foreground">
                    Critical safety alerts (cannot be disabled)
                  </div>
                </div>
                <ToggleSwitch
                  enabled={settings.emergencyAlerts}
                  onToggle={() => { }}
                  disabled={true}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">Sound Effects</div>
                  <div className="text-xs text-muted-foreground">
                    Play sounds for notifications and alerts
                  </div>
                </div>
                <ToggleSwitch
                  enabled={settings.soundEnabled}
                  onToggle={() => toggleSetting('soundEnabled')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy & Security */}
          <Card className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Security
              </CardTitle>
              <CardDescription>
                Manage your privacy and security preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">Location Sharing</div>
                  <div className="text-xs text-muted-foreground">
                    Share your location with emergency contacts
                  </div>
                </div>
                <ToggleSwitch
                  enabled={settings.locationSharing}
                  onToggle={() => toggleSetting('locationSharing')}
                />
              </div>

              <div className="space-y-4">
                <div className="text-sm font-medium text-foreground">Data Security</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                    <Lock className="h-4 w-4 text-success" />
                    <span className="text-sm">End-to-end Encryption</span>
                    <Badge className="bg-success/20 text-success ml-auto">Active</Badge>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                    <Shield className="h-4 w-4 text-success" />
                    <span className="text-sm">Blockchain Verified</span>
                    <Badge className="bg-success/20 text-success ml-auto">Secure</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* App Preferences */}
          <Card className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                App Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">Offline Mode</div>
                  <div className="text-xs text-muted-foreground">
                    Cache data for offline emergency features
                  </div>
                </div>
                <ToggleSwitch
                  enabled={settings.offlineMode}
                  onToggle={() => toggleSetting('offlineMode')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">Dark Mode</div>
                  <div className="text-xs text-muted-foreground">
                    Use dark theme for better battery life
                  </div>
                </div>
                <ToggleSwitch
                  enabled={settings.darkMode}
                  onToggle={() => toggleSetting('darkMode')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contacts */}
          <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <EmergencyContacts />
          </div>

          {/* Help & Support */}
          <Card className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                Help & Support
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Button variant="outline" className="justify-start gap-2">
                  <HelpCircle className="h-4 w-4" />
                  User Guide
                </Button>
                <Button variant="outline" className="justify-start gap-2">
                  <Shield className="h-4 w-4" />
                  Safety Tips
                </Button>
                <Button variant="outline" className="justify-start gap-2">
                  <Bell className="h-4 w-4" />
                  Emergency Contacts
                </Button>
                <Button variant="outline" className="justify-start gap-2">
                  <Volume2 className="h-4 w-4" />
                  Feedback
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-emergency/20 animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <CardHeader>
              <CardTitle className="text-emergency">Account Actions</CardTitle>
              <CardDescription>
                Irreversible actions for your account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="gap-2">
                  Export My Data
                </Button>
                <Button variant="outline" className="gap-2 text-emergency border-emergency/20 hover:bg-emergency/10">
                  <LogOut className="h-4 w-4" />
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;