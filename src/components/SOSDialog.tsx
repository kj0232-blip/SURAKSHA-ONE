import React, { useState } from 'react';
import { AlertTriangle, Phone, MapPin, Shield, Heart, Car, HelpCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { emergencyService, EmergencyAlert } from '@/services/EmergencyService';
import { toast } from '@/components/ui/sonner';

interface SOSDialogProps {
    isOpen: boolean;
    onClose: () => void;
    userLocation: { lat: number; lng: number } | null;
    onEmergencyTriggered: (alert: EmergencyAlert) => void;
}

export const SOSDialog: React.FC<SOSDialogProps> = ({
    isOpen,
    onClose,
    userLocation,
    onEmergencyTriggered,
}) => {
    const { t } = useTranslation();
    const [selectedType, setSelectedType] = useState<EmergencyAlert['type'] | null>(null);
    const [isTriggering, setIsTriggering] = useState(false);
    const [countdown, setCountdown] = useState<number | null>(null);

    const emergencyTypes = [
        {
            type: 'medical' as const,
            icon: Heart,
            title: t('emergency.types.medical'),
            description: t('emergency.descriptions.medical'),
            color: 'bg-red-500',
            services: ['Ambulance (108)', 'Police (100)']
        },
        {
            type: 'security' as const,
            icon: Shield,
            title: t('emergency.types.security'),
            description: t('emergency.descriptions.security'),
            color: 'bg-orange-500',
            services: ['Police (100)', 'Women Helpline (1091)']
        },
        {
            type: 'accident' as const,
            icon: Car,
            title: t('emergency.types.accident'),
            description: t('emergency.descriptions.accident'),
            color: 'bg-yellow-500',
            services: ['Police (100)', 'Ambulance (108)', 'Fire Brigade (101)']
        },
        {
            type: 'general' as const,
            icon: HelpCircle,
            title: t('emergency.types.general'),
            description: t('emergency.descriptions.general'),
            color: 'bg-blue-500',
            services: ['Police (100)', 'Tourist Helpline (1363)']
        }
    ];

    const handleEmergencyTypeSelect = (type: EmergencyAlert['type']) => {
        setSelectedType(type);
    };

    const handleConfirmEmergency = async () => {
        if (!selectedType || !userLocation) {
            toast.error('Unable to Send Alert', {
                description: 'Please select emergency type and ensure location is available.'
            });
            return;
        }

        setIsTriggering(true);

        try {
            // Start countdown
            let count = 5;
            setCountdown(count);

            const countdownInterval = setInterval(() => {
                count--;
                setCountdown(count);

                if (count === 0) {
                    clearInterval(countdownInterval);
                    setCountdown(null);
                }
            }, 1000);

            // Wait for countdown
            await new Promise(resolve => setTimeout(resolve, 5000));

            // Trigger emergency
            const alert = await emergencyService.triggerEmergency(
                userLocation,
                selectedType,
                `Emergency alert triggered from Suraksha One app`
            );

            onEmergencyTriggered(alert);

            toast.success('Emergency Alert Sent!', {
                description: 'Emergency services and contacts have been notified.'
            });

            onClose();
            setSelectedType(null);

        } catch (error) {
            console.error('Failed to trigger emergency:', error);
            toast.error('Emergency Alert Failed', {
                description: 'Please call emergency services directly.'
            });
        } finally {
            setIsTriggering(false);
            setCountdown(null);
        }
    };

    const handleCancel = () => {
        if (isTriggering) {
            setIsTriggering(false);
            setCountdown(null);
            toast.info('Emergency Alert Cancelled', {
                description: 'Emergency alert has been cancelled.'
            });
        }
        onClose();
        setSelectedType(null);
    };

    const getSelectedEmergencyType = () => {
        return emergencyTypes.find(type => type.type === selectedType);
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="h-5 w-5" />
                        {isTriggering ? t('emergency.sending') : t('emergency.title')}
                    </DialogTitle>
                    <DialogDescription>
                        {isTriggering
                            ? t('emergency.sendingDescription')
                            : t('emergency.description')
                        }
                    </DialogDescription>
                </DialogHeader>

                {/* Countdown Display */}
                {countdown !== null && (
                    <div className="flex flex-col items-center py-6">
                        <div className="text-4xl font-bold text-red-600 mb-2">
                            {countdown}
                        </div>
                        <p className="text-sm text-muted-foreground text-center">
                            {t('emergency.countdown')}
                        </p>
                        <Button
                            variant="outline"
                            onClick={handleCancel}
                            className="mt-4"
                        >
                            <X className="h-4 w-4 mr-2" />
                            {t('emergency.cancel')}
                        </Button>
                    </div>
                )}

                {/* Emergency Type Selection */}
                {!isTriggering && !selectedType && (
                    <div className="grid grid-cols-2 gap-3">
                        {emergencyTypes.map((emergency) => {
                            const Icon = emergency.icon;
                            return (
                                <Card
                                    key={emergency.type}
                                    className="cursor-pointer hover:border-red-300 transition-colors"
                                    onClick={() => handleEmergencyTypeSelect(emergency.type)}
                                >
                                    <CardContent className="p-4 text-center">
                                        <div className={`${emergency.color} w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2`}>
                                            <Icon className="h-6 w-6 text-white" />
                                        </div>
                                        <h3 className="font-semibold text-sm mb-1">{emergency.title}</h3>
                                        <p className="text-xs text-muted-foreground">
                                            {emergency.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* Selected Emergency Type Confirmation */}
                {!isTriggering && selectedType && (
                    <div className="space-y-4">
                        <Card className="border-red-200">
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className={`${getSelectedEmergencyType()?.color} w-10 h-10 rounded-full flex items-center justify-center`}>
                                        {React.createElement(getSelectedEmergencyType()?.icon || AlertTriangle, {
                                            className: "h-5 w-5 text-white"
                                        })}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-sm mb-1">
                                            {getSelectedEmergencyType()?.title}
                                        </h3>
                                        <p className="text-xs text-muted-foreground mb-2">
                                            {getSelectedEmergencyType()?.description}
                                        </p>
                                        <div className="space-y-1">
                                            <p className="text-xs font-medium">{t('emergency.servicesContacted')}:</p>
                                            <div className="flex flex-wrap gap-1">
                                                {getSelectedEmergencyType()?.services.map((service, index) => (
                                                    <Badge key={index} variant="secondary" className="text-xs">
                                                        {service}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Location Information */}
                        {userLocation && (
                            <Card className="border-blue-200">
                                <CardContent className="p-3">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-blue-600" />
                                        <div>
                                            <p className="text-xs font-medium">{t('emergency.location')}:</p>
                                            <p className="text-xs text-muted-foreground">
                                                {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Instructions */}
                        <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                            <h4 className="text-sm font-medium text-yellow-800 mb-1">
                                {t('emergency.instructions.title')}:
                            </h4>
                            <ul className="text-xs text-yellow-700 space-y-1">
                                {emergencyService.getEmergencyInstructions(selectedType).slice(0, 3).map((instruction, index) => (
                                    <li key={index}>• {instruction}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {/* Dialog Footer */}
                {!isTriggering && (
                    <DialogFooter>
                        {selectedType ? (
                            <>
                                <Button variant="outline" onClick={() => setSelectedType(null)}>
                                    {t('common.back')}
                                </Button>
                                <Button
                                    onClick={handleConfirmEmergency}
                                    className="bg-red-600 hover:bg-red-700"
                                >
                                    <AlertTriangle className="h-4 w-4 mr-2" />
                                    {t('emergency.confirm')}
                                </Button>
                            </>
                        ) : (
                            <Button variant="outline" onClick={handleCancel}>
                                {t('common.cancel')}
                            </Button>
                        )}
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
};