import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  ArrowLeft,
  Edit,
  Save,
  User,
  Phone,
  Mail,
  MapPin,
  Users,
  Shield,
  QrCode,
  Camera
} from 'lucide-react';

const Profile = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@email.com',
    phone: '+91 98765 43210',
    address: 'New Delhi, India',
    emergencyContact1: 'Priya Kumar - +91 98765 43211',
    emergencyContact2: 'Amit Sharma - +91 98765 43212',
    touristId: 'TID-2024-DEL-001234',
    memberSince: '2023-12-15'
  });

  const handleSave = () => {
    setIsEditing(false);
    // Save logic would go here
  };

  const safetyPreferences = [
    { label: 'Real-time Location Sharing', enabled: true },
    { label: 'Geo-fence Alerts', enabled: true },
    { label: 'Emergency Auto-Alert', enabled: true },
    { label: 'Family Notifications', enabled: false },
    { label: 'SMS Backup Alerts', enabled: true }
  ];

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
                <h1 className="text-xl font-bold text-foreground">Profile</h1>
                <p className="text-sm text-muted-foreground">Manage your account and safety settings</p>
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
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className="gap-2"
                variant={isEditing ? "default" : "outline"}
              >
                {isEditing ? (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4" />
                    Edit Profile
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <div className="space-y-6">
            {/* Avatar & Basic Info */}
            <Card className="animate-slide-up">
              <CardHeader className="text-center">
                <div className="relative inline-block">
                  <Avatar className="h-24 w-24 mx-auto">
                    <AvatarImage src="/placeholder-avatar.jpg" />
                    <AvatarFallback className="text-2xl font-bold bg-gradient-primary text-primary-foreground">
                      {profile.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <Button
                      size="sm"
                      className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full"
                    >
                      <Camera className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <CardTitle className="text-xl">{profile.name}</CardTitle>
                <CardDescription>Tourist ID: {profile.touristId}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-center gap-2">
                  <Badge className="bg-success/20 text-success">
                    <Shield className="h-3 w-3 mr-1" />
                    Verified Traveler
                  </Badge>
                </div>
                <div className="text-center text-sm text-muted-foreground">
                  Member since {new Date(profile.memberSince).toLocaleDateString()}
                </div>
                <Button className="w-full gap-2" variant="outline">
                  <QrCode className="h-4 w-4" />
                  Show Digital ID
                </Button>
              </CardContent>
            </Card>

            {/* Safety Preferences */}
            <Card className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <CardHeader>
                <CardTitle className="text-lg">Safety Preferences</CardTitle>
                <CardDescription>Configure your safety and alert settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {safetyPreferences.map((pref, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{pref.label}</span>
                    <div className={`w-10 h-5 rounded-full transition-colors ${pref.enabled ? 'bg-success' : 'bg-muted'
                      } relative cursor-pointer`}>
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-0.5 ${pref.enabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Profile Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={profile.name}
                      onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                      disabled={!isEditing}
                      className={!isEditing ? 'bg-muted/50' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                      disabled={!isEditing}
                      className={!isEditing ? 'bg-muted/50' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                      disabled={!isEditing}
                      className={!isEditing ? 'bg-muted/50' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={profile.address}
                      onChange={(e) => setProfile(prev => ({ ...prev, address: e.target.value }))}
                      disabled={!isEditing}
                      className={!isEditing ? 'bg-muted/50' : ''}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Emergency Contacts */}
            <Card className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Emergency Contacts
                </CardTitle>
                <CardDescription>
                  These contacts will be notified during emergency situations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="emergency1">Primary Emergency Contact</Label>
                  <Input
                    id="emergency1"
                    value={profile.emergencyContact1}
                    onChange={(e) => setProfile(prev => ({ ...prev, emergencyContact1: e.target.value }))}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-muted/50' : ''}
                    placeholder="Name - Phone Number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergency2">Secondary Emergency Contact</Label>
                  <Input
                    id="emergency2"
                    value={profile.emergencyContact2}
                    onChange={(e) => setProfile(prev => ({ ...prev, emergencyContact2: e.target.value }))}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-muted/50' : ''}
                    placeholder="Name - Phone Number"
                  />
                </div>
                {isEditing && (
                  <Button variant="outline" className="gap-2">
                    <Users className="h-4 w-4" />
                    Add More Contacts
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Travel Statistics */}
            <Card className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <CardHeader>
                <CardTitle>Travel Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-primary">12</div>
                    <div className="text-sm text-muted-foreground">Trips Completed</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-accent">8</div>
                    <div className="text-sm text-muted-foreground">Cities Visited</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-success">95%</div>
                    <div className="text-sm text-muted-foreground">Safety Score</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-secondary">0</div>
                    <div className="text-sm text-muted-foreground">Incidents</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;