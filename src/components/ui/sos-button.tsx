import React, { useState, useEffect } from 'react';
import { AlertTriangle, Phone, MapPin, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { emergencyService, EmergencyAlert } from '@/services/EmergencyService';

interface SOSButtonProps {
  className?: string;
  onEmergency?: () => void;
  userLocation?: { lat: number; lng: number } | null;
  onEmergencyTriggered?: (alert: EmergencyAlert) => void;
}

export function SOSButton({
  className,
  onEmergency,
  userLocation,
  onEmergencyTriggered
}: SOSButtonProps) {
  const { t } = useTranslation();
  const [isActivated, setIsActivated] = useState(false);
  const [activeAlerts, setActiveAlerts] = useState<EmergencyAlert[]>([]);
  const [isPressed, setIsPressed] = useState(false);
  const [pressTimer, setPressTimer] = useState<NodeJS.Timeout | null>(null);

  // Monitor active emergency alerts
  useEffect(() => {
    const loadActiveAlerts = () => {
      const alerts = emergencyService.getActiveAlerts().filter(alert => alert.status === 'active');
      setActiveAlerts(alerts);
    };

    loadActiveAlerts();

    // Subscribe to emergency alerts
    const unsubscribe = emergencyService.subscribeToAlerts((alert) => {
      if (alert.status === 'active') {
        setActiveAlerts(prev => {
          const exists = prev.some(a => a.id === alert.id);
          return exists ? prev : [...prev, alert];
        });
      } else {
        setActiveAlerts(prev => prev.filter(a => a.id !== alert.id));
      }
    });

    return unsubscribe;
  }, []);

  const handleSOSClick = () => {
    setIsActivated(true);

    // Call the original onEmergency handler if provided
    onEmergency?.();

    // Reset animation after 3 seconds
    setTimeout(() => setIsActivated(false), 3000);
  };

  // Long press functionality for quick emergency
  const handleMouseDown = () => {
    setIsPressed(true);
    const timer = setTimeout(() => {
      handleQuickEmergency();
    }, 2000); // 2 second hold for quick emergency
    setPressTimer(timer);
  };

  const handleMouseUp = () => {
    setIsPressed(false);
    if (pressTimer) {
      clearTimeout(pressTimer);
      setPressTimer(null);
    }
  };

  const handleQuickEmergency = async () => {
    if (!userLocation) {
      console.warn('Location not available for emergency');
      return;
    }

    try {
      setIsActivated(true);

      // Trigger general emergency with current location
      const alert = await emergencyService.triggerEmergency(
        userLocation,
        'general',
        'Quick emergency alert triggered via SOS button'
      );

      onEmergencyTriggered?.(alert);

    } catch (error) {
      console.error('Quick emergency failed:', error);
    } finally {
      setIsActivated(false);
      setIsPressed(false);
    }
  };

  // Calculate pulse animation based on active alerts
  const shouldPulse = activeAlerts.length > 0 || isActivated || isPressed;
  const buttonColor = activeAlerts.length > 0
    ? "bg-red-700 hover:bg-red-800"
    : "bg-red-600 hover:bg-red-700";

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Active Alert Indicator */}
      {activeAlerts.length > 0 && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold animate-bounce">
          {activeAlerts.length}
        </div>
      )}

      {/* SOS Button */}
      <Button
        onClick={handleSOSClick}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        className={cn(
          "h-16 w-16 rounded-full",
          "text-white shadow-lg",
          "transition-all duration-300",
          "border-4 border-white",
          buttonColor,
          shouldPulse && "animate-pulse scale-110",
          isPressed && "scale-95 bg-red-800",
          "hover:shadow-xl hover:scale-105",
          "active:scale-95",
          className
        )}
        size="icon"
        title={isPressed ? t('emergency.quickAlert') : t('emergency.sosButton')}
      >
        {activeAlerts.length > 0 ? (
          <Shield className="h-8 w-8 animate-pulse" />
        ) : (
          <AlertTriangle className="h-8 w-8" />
        )}
      </Button>

      {/* Press and Hold Indicator */}
      {isPressed && (
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
          {t('emergency.holdForQuick')}
        </div>
      )}

      {/* Active Alerts Status */}
      {activeAlerts.length > 0 && (
        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 bg-red-600 text-white text-xs px-3 py-1 rounded-full whitespace-nowrap animate-pulse">
          {t('emergency.alertActive')}
        </div>
      )}
    </div>
  );
}