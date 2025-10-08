import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Shield, MapPin, Users, AlertTriangle } from 'lucide-react';
import heroImage from '@/assets/hero-tourism.jpg';
import LanguageSelector from '@/components/LanguageSelector';

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate authentication
    navigate('/dashboard');
  };

  const features = [
    { icon: Shield, title: t('dashboard.digitalIdentity'), desc: t('dashboard.secureProfile') },
    { icon: MapPin, title: t('dashboard.liveLocation'), desc: t('dashboard.trackJourney') },
    { icon: AlertTriangle, title: t('dashboard.sosEmergency'), desc: t('dashboard.tapForHelp') },
    { icon: Users, title: t('profile.familyNotifications'), desc: t('profile.emergencyContacts') }
  ];

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 items-center">
        {/* Hero Section */}
        <div className="text-center lg:text-left space-y-6 animate-slide-up">
          <div className="space-y-4">
            <Badge className="bg-gradient-tricolor text-foreground px-4 py-2 text-sm font-semibold">
              {t('app.description')}
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              {t('app.name')}
              <span className="block text-primary">Connect</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-lg">
              {t('app.tagline')}
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="flex items-start gap-3 p-4 bg-card/10 backdrop-blur-sm rounded-lg border border-border/20 animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex-shrink-0 p-2 bg-primary/20 rounded-lg">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold text-sm text-foreground">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Auth Card */}
        <div className="flex justify-center lg:justify-end animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <Card className="w-full max-w-md bg-card/95 backdrop-blur-lg border-border/20 shadow-glow">
            <CardHeader className="text-center space-y-2">
              <div className="flex justify-end mb-2">
                <LanguageSelector />
              </div>
              <CardTitle className="text-2xl font-bold">
                {isLogin ? t('auth.login') : t('auth.register')}
              </CardTitle>
              <CardDescription>
                {isLogin
                  ? t('dashboard.title')
                  : t('auth.register')
                }
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleAuth} className="space-y-4">
                {!isLogin && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="name">{t('auth.name')}</Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder={t('auth.enterName')}
                        value={credentials.name}
                        onChange={(e) => setCredentials(prev => ({ ...prev, name: e.target.value }))}
                        required
                        className="bg-background/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">{t('auth.phone')}</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder={t('auth.enterPhone')}
                        value={credentials.phone}
                        onChange={(e) => setCredentials(prev => ({ ...prev, phone: e.target.value }))}
                        required
                        className="bg-background/50"
                      />
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">{t('auth.email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('auth.enterEmail')}
                    value={credentials.email}
                    onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                    required
                    className="bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">{t('auth.password')}</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder={t('auth.enterPassword')}
                    value={credentials.password}
                    onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                    required
                    className="bg-background/50"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
                >
                  {isLogin ? t('auth.login') : t('auth.register')}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-sm text-primary hover:text-primary-glow transition-colors"
                  >
                    {isLogin
                      ? t('auth.dontHaveAccount')
                      : t('auth.alreadyHaveAccount')
                    }
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;