import React, { useEffect, useState, useCallback } from 'react';
import { AlertTriangle, Shield, Users, MapPin, Clock, X } from 'lucide-react';
import { riskMonitoringService, RiskAlert } from '../services/RiskMonitoringService';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface RiskAlertsProps {
    userLocation?: { lat: number; lng: number } | null;
    onAlertClick?: (alert: RiskAlert) => void;
    className?: string;
}

export const RiskAlerts: React.FC<RiskAlertsProps> = ({
    userLocation,
    onAlertClick,
    className = ""
}) => {
    const [alerts, setAlerts] = useState<RiskAlert[]>([]);
    const [isSubscribed, setIsSubscribed] = useState(false);

    // Subscribe to real-time alerts
    useEffect(() => {
        if (isSubscribed) return;

        const unsubscribe = riskMonitoringService.subscribeToAlerts((newAlert) => {
            setAlerts(prev => {
                // Add new alert if not already exists
                const exists = prev.some(alert => alert.id === newAlert.id);
                if (!exists) {
                    // Keep only last 10 alerts
                    const updated = [newAlert, ...prev].slice(0, 10);
                    return updated;
                }
                return prev;
            });
        });

        setIsSubscribed(true);

        return () => {
            unsubscribe();
            setIsSubscribed(false);
        };
    }, [isSubscribed]);

    // Load existing alerts on mount
    useEffect(() => {
        const loadAlerts = () => {
            if (userLocation) {
                const nearbyAlerts = riskMonitoringService.getAlertsForLocation(userLocation, 5); // 5km radius
                setAlerts(nearbyAlerts);
            } else {
                const allAlerts = riskMonitoringService.getActiveAlerts();
                setAlerts(allAlerts.slice(0, 10)); // Limit to 10 most recent
            }
        };

        loadAlerts();

        // Refresh alerts periodically
        const interval = setInterval(loadAlerts, 30000); // Every 30 seconds
        return () => clearInterval(interval);
    }, [userLocation]);

    // Dismiss alert
    const dismissAlert = useCallback((alertId: string) => {
        setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    }, []);

    // Get alert icon based on type
    const getAlertIcon = (type: string) => {
        switch (type) {
            case 'crime': return <Shield className="h-4 w-4" />;
            case 'disaster': return <AlertTriangle className="h-4 w-4" />;
            case 'crowd': return <Users className="h-4 w-4" />;
            default: return <MapPin className="h-4 w-4" />;
        }
    };

    // Get alert color scheme
    const getAlertColorScheme = (severity: string) => {
        switch (severity) {
            case 'critical':
                return {
                    bg: 'bg-red-50 border-red-200',
                    icon: 'text-red-600',
                    badge: 'bg-red-500',
                    text: 'text-red-800'
                };
            case 'high':
                return {
                    bg: 'bg-orange-50 border-orange-200',
                    icon: 'text-orange-600',
                    badge: 'bg-orange-500',
                    text: 'text-orange-800'
                };
            case 'medium':
                return {
                    bg: 'bg-yellow-50 border-yellow-200',
                    icon: 'text-yellow-600',
                    badge: 'bg-yellow-500',
                    text: 'text-yellow-800'
                };
            default:
                return {
                    bg: 'bg-blue-50 border-blue-200',
                    icon: 'text-blue-600',
                    badge: 'bg-blue-500',
                    text: 'text-blue-800'
                };
        }
    };

    // Format time ago
    const getTimeAgo = (timestamp: string) => {
        const now = new Date();
        const alertTime = new Date(timestamp);
        const diffMs = now.getTime() - alertTime.getTime();
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;

        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;

        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d ago`;
    };

    if (alerts.length === 0) {
        return (
            <div className={`${className}`}>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-green-700">
                            <Shield className="h-5 w-5" />
                            All Clear
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            No active risk alerts in your area. Stay vigilant and enjoy your travels!
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className={`space-y-3 ${className}`}>
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Active Risk Alerts ({alerts.length})
                </h3>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
                {alerts.map((alert) => {
                    const colorScheme = getAlertColorScheme(alert.severity);

                    return (
                        <Card
                            key={alert.id}
                            className={`${colorScheme.bg} border cursor-pointer hover:shadow-md transition-all duration-200`}
                            onClick={() => onAlertClick?.(alert)}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3 flex-1">
                                        <div className={`${colorScheme.icon} mt-0.5`}>
                                            {getAlertIcon(alert.type)}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className={`font-semibold text-sm ${colorScheme.text}`}>
                                                    {alert.title}
                                                </h4>
                                                <Badge
                                                    className={`${colorScheme.badge} text-white text-xs`}
                                                >
                                                    {alert.severity.toUpperCase()}
                                                </Badge>
                                            </div>

                                            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                                                {alert.message}
                                            </p>

                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3" />
                                                    {alert.location.area}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {getTimeAgo(alert.timestamp)}
                                                </span>
                                                {alert.confidence && (
                                                    <span>
                                                        Confidence: {(alert.confidence * 100).toFixed(0)}%
                                                    </span>
                                                )}
                                            </div>

                                            {/* Recommendations */}
                                            {alert.recommendations.length > 0 && (
                                                <div className="mt-2">
                                                    <details className="group">
                                                        <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">
                                                            View Recommendations ({alert.recommendations.length})
                                                        </summary>
                                                        <ul className="mt-1 space-y-1">
                                                            {alert.recommendations.slice(0, 3).map((rec, idx) => (
                                                                <li key={idx} className="text-xs text-muted-foreground">
                                                                    • {rec}
                                                                </li>
                                                            ))}
                                                            {alert.recommendations.length > 3 && (
                                                                <li className="text-xs text-muted-foreground italic">
                                                                    +{alert.recommendations.length - 3} more...
                                                                </li>
                                                            )}
                                                        </ul>
                                                    </details>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            dismissAlert(alert.id);
                                        }}
                                        className="h-6 w-6 p-0 hover:bg-white/50"
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

// Alert notification toast component for immediate alerts
export const AlertNotification: React.FC<{
    alert: RiskAlert;
    onDismiss: () => void;
    onAction?: () => void;
}> = ({ alert, onDismiss, onAction }) => {
    const colorScheme = alert.severity === 'critical'
        ? 'bg-red-600 border-red-700'
        : alert.severity === 'high'
            ? 'bg-orange-600 border-orange-700'
            : 'bg-yellow-600 border-yellow-700';

    useEffect(() => {
        // Auto-dismiss after 10 seconds for non-critical alerts
        if (alert.severity !== 'critical') {
            const timeout = setTimeout(onDismiss, 10000);
            return () => clearTimeout(timeout);
        }
    }, [alert.severity, onDismiss]);

    return (
        <div className={`${colorScheme} text-white p-4 rounded-lg shadow-lg border-l-4 animate-slide-down`}>
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className="text-white">
                        {alert.type === 'crime' && <Shield className="h-5 w-5" />}
                        {alert.type === 'disaster' && <AlertTriangle className="h-5 w-5" />}
                        {alert.type === 'crowd' && <Users className="h-5 w-5" />}
                    </div>
                    <div>
                        <h4 className="font-bold text-sm">{alert.title}</h4>
                        <p className="text-xs text-white/90 mt-1">{alert.message}</p>
                        {onAction && (
                            <Button
                                variant="secondary"
                                size="sm"
                                className="mt-2 h-7 px-3 text-xs"
                                onClick={onAction}
                            >
                                View Details
                            </Button>
                        )}
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDismiss}
                    className="h-6 w-6 p-0 text-white hover:bg-white/20"
                >
                    <X className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};

export default RiskAlerts;