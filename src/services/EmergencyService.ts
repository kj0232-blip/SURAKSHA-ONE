import { toast } from '@/components/ui/sonner';

export interface EmergencyContact {
    name: string;
    phone: string;
    relationship: string;
    priority: number; // 1 = highest priority
}

export interface EmergencyAlert {
    id: string;
    timestamp: string;
    location: {
        lat: number;
        lng: number;
        address?: string;
    };
    type: 'medical' | 'security' | 'accident' | 'general';
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'active' | 'resolved' | 'false_alarm';
    message?: string;
    contactsNotified: string[];
    emergencyServices: string[];
}

export class EmergencyService {
    private emergencyContacts: EmergencyContact[] = [];
    private activeAlerts: EmergencyAlert[] = [];
    private alertListeners: ((alert: EmergencyAlert) => void)[] = [];

    constructor() {
        this.loadEmergencyContacts();
        this.initializeDefaultContacts();
    }

    /**
     * Initialize default emergency contacts
     */
    private initializeDefaultContacts(): void {
        const defaultContacts: EmergencyContact[] = [
            { name: 'Police', phone: '100', relationship: 'Emergency Service', priority: 1 },
            { name: 'Fire Brigade', phone: '101', relationship: 'Emergency Service', priority: 1 },
            { name: 'Ambulance', phone: '108', relationship: 'Medical Emergency', priority: 1 },
            { name: 'Women Helpline', phone: '1091', relationship: 'Safety Service', priority: 2 },
            { name: 'Tourist Helpline', phone: '1363', relationship: 'Tourist Service', priority: 3 },
        ];

        // Only add if no contacts exist
        if (this.emergencyContacts.length === 0) {
            this.emergencyContacts = defaultContacts;
            this.saveEmergencyContacts();
        }
    }

    /**
     * Trigger emergency alert
     */
    async triggerEmergency(
        location: { lat: number; lng: number },
        type: EmergencyAlert['type'] = 'general',
        message?: string
    ): Promise<EmergencyAlert> {
        try {
            // Get location address if possible
            const address = await this.reverseGeocode(location);

            // Create emergency alert
            const alert: EmergencyAlert = {
                id: this.generateAlertId(),
                timestamp: new Date().toISOString(),
                location: {
                    ...location,
                    address
                },
                type,
                severity: this.determineSeverity(type),
                status: 'active',
                message,
                contactsNotified: [],
                emergencyServices: []
            };

            // Add to active alerts
            this.activeAlerts.push(alert);

            // Notify emergency contacts
            await this.notifyEmergencyContacts(alert);

            // Notify emergency services based on type
            await this.notifyEmergencyServices(alert);

            // Show success notification
            toast.success('Emergency Alert Sent!', {
                description: `Emergency services and contacts have been notified. Location: ${address || 'Coordinates shared'}`
            });

            // Notify listeners
            this.notifyListeners(alert);

            // Save to storage
            this.saveActiveAlerts();

            return alert;

        } catch (error) {
            console.error('Error triggering emergency:', error);
            toast.error('Emergency Alert Failed', {
                description: 'Unable to send emergency alert. Please call emergency services directly.'
            });
            throw error;
        }
    }

    /**
     * Notify emergency contacts
     */
    private async notifyEmergencyContacts(alert: EmergencyAlert): Promise<void> {
        const personalContacts = this.emergencyContacts.filter(
            contact => !['Police', 'Fire Brigade', 'Ambulance', 'Women Helpline', 'Tourist Helpline'].includes(contact.name)
        );

        for (const contact of personalContacts.slice(0, 3)) { // Notify top 3 personal contacts
            try {
                await this.sendSMSAlert(contact, alert);
                alert.contactsNotified.push(contact.name);
            } catch (error) {
                console.error(`Failed to notify ${contact.name}:`, error);
            }
        }
    }

    /**
     * Notify emergency services
     */
    private async notifyEmergencyServices(alert: EmergencyAlert): Promise<void> {
        const serviceNumbers = this.getEmergencyServiceNumbers(alert.type);

        for (const service of serviceNumbers) {
            try {
                // In a real app, this would make actual emergency calls
                // For now, we'll show instructions to the user
                alert.emergencyServices.push(service.name);

                toast.info(`Call ${service.name}`, {
                    description: `Dial ${service.phone} for immediate assistance`,
                    duration: 10000 // Show for 10 seconds
                });
            } catch (error) {
                console.error(`Failed to notify ${service.name}:`, error);
            }
        }
    }

    /**
     * Send SMS alert to contact
     */
    private async sendSMSAlert(contact: EmergencyContact, alert: EmergencyAlert): Promise<void> {
        const message = this.formatEmergencyMessage(alert);

        // In a real application, you would integrate with SMS API
        // For demo purposes, we'll show a notification
        toast.info(`Notifying ${contact.name}`, {
            description: `SMS sent to ${contact.phone}: ${message.substring(0, 50)}...`
        });

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    /**
     * Format emergency message
     */
    private formatEmergencyMessage(alert: EmergencyAlert): string {
        const { location, type, timestamp } = alert;
        const time = new Date(timestamp).toLocaleString();

        return `🚨 EMERGENCY ALERT 🚨\n` +
            `Type: ${type.toUpperCase()}\n` +
            `Time: ${time}\n` +
            `Location: ${location.address || `${location.lat}, ${location.lng}`}\n` +
            `${alert.message || 'Immediate assistance needed'}\n` +
            `This is an automated emergency alert from Suraksha One.`;
    }

    /**
     * Get emergency service numbers based on type
     */
    private getEmergencyServiceNumbers(type: EmergencyAlert['type']): EmergencyContact[] {
        switch (type) {
            case 'medical':
                return this.emergencyContacts.filter(c =>
                    ['Ambulance', 'Police'].includes(c.name)
                );
            case 'security':
                return this.emergencyContacts.filter(c =>
                    ['Police', 'Women Helpline'].includes(c.name)
                );
            case 'accident':
                return this.emergencyContacts.filter(c =>
                    ['Police', 'Ambulance', 'Fire Brigade'].includes(c.name)
                );
            default:
                return this.emergencyContacts.filter(c =>
                    ['Police', 'Tourist Helpline'].includes(c.name)
                );
        }
    }

    /**
     * Determine severity based on type
     */
    private determineSeverity(type: EmergencyAlert['type']): EmergencyAlert['severity'] {
        switch (type) {
            case 'medical':
            case 'accident':
                return 'critical';
            case 'security':
                return 'high';
            default:
                return 'medium';
        }
    }

    /**
     * Reverse geocode location to address
     */
    private async reverseGeocode(location: { lat: number; lng: number }): Promise<string | undefined> {
        try {
            const geocoder = new google.maps.Geocoder();
            const response = await geocoder.geocode({
                location: { lat: location.lat, lng: location.lng }
            });

            if (response.results && response.results.length > 0) {
                return response.results[0].formatted_address;
            }
        } catch (error) {
            console.error('Geocoding failed:', error);
        }
        return undefined;
    }

    /**
     * Add emergency contact
     */
    addEmergencyContact(contact: Omit<EmergencyContact, 'priority'>): void {
        const newContact: EmergencyContact = {
            ...contact,
            priority: this.emergencyContacts.length + 1
        };

        this.emergencyContacts.push(newContact);
        this.saveEmergencyContacts();

        toast.success('Emergency Contact Added', {
            description: `${contact.name} has been added to your emergency contacts.`
        });
    }

    /**
     * Remove emergency contact
     */
    removeEmergencyContact(name: string): void {
        this.emergencyContacts = this.emergencyContacts.filter(c => c.name !== name);
        this.saveEmergencyContacts();

        toast.info('Emergency Contact Removed', {
            description: `${name} has been removed from your emergency contacts.`
        });
    }

    /**
     * Update emergency contact
     */
    updateEmergencyContact(name: string, updates: Partial<EmergencyContact>): void {
        const index = this.emergencyContacts.findIndex(c => c.name === name);
        if (index !== -1) {
            this.emergencyContacts[index] = { ...this.emergencyContacts[index], ...updates };
            this.saveEmergencyContacts();

            toast.success('Emergency Contact Updated', {
                description: `${name} contact information has been updated.`
            });
        }
    }

    /**
     * Get all emergency contacts
     */
    getEmergencyContacts(): EmergencyContact[] {
        return [...this.emergencyContacts];
    }

    /**
     * Get active alerts
     */
    getActiveAlerts(): EmergencyAlert[] {
        return [...this.activeAlerts];
    }

    /**
     * Resolve alert
     */
    resolveAlert(alertId: string): void {
        const alert = this.activeAlerts.find(a => a.id === alertId);
        if (alert) {
            alert.status = 'resolved';
            this.saveActiveAlerts();

            toast.success('Emergency Resolved', {
                description: 'Emergency alert has been marked as resolved.'
            });
        }
    }

    /**
     * Mark alert as false alarm
     */
    markAsFalseAlarm(alertId: string): void {
        const alert = this.activeAlerts.find(a => a.id === alertId);
        if (alert) {
            alert.status = 'false_alarm';
            this.saveActiveAlerts();

            toast.info('False Alarm', {
                description: 'Emergency alert has been marked as false alarm.'
            });
        }
    }

    /**
     * Subscribe to alert updates
     */
    subscribeToAlerts(callback: (alert: EmergencyAlert) => void): () => void {
        this.alertListeners.push(callback);

        return () => {
            const index = this.alertListeners.indexOf(callback);
            if (index > -1) {
                this.alertListeners.splice(index, 1);
            }
        };
    }

    /**
     * Notify all listeners
     */
    private notifyListeners(alert: EmergencyAlert): void {
        this.alertListeners.forEach(callback => {
            try {
                callback(alert);
            } catch (error) {
                console.error('Error notifying alert listener:', error);
            }
        });
    }

    /**
     * Generate unique alert ID
     */
    private generateAlertId(): string {
        return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Load emergency contacts from storage
     */
    private loadEmergencyContacts(): void {
        try {
            const stored = localStorage.getItem('emergencyContacts');
            if (stored) {
                this.emergencyContacts = JSON.parse(stored);
            }
        } catch (error) {
            console.error('Failed to load emergency contacts:', error);
        }
    }

    /**
     * Save emergency contacts to storage
     */
    private saveEmergencyContacts(): void {
        try {
            localStorage.setItem('emergencyContacts', JSON.stringify(this.emergencyContacts));
        } catch (error) {
            console.error('Failed to save emergency contacts:', error);
        }
    }

    /**
     * Load active alerts from storage
     */
    private loadActiveAlerts(): void {
        try {
            const stored = localStorage.getItem('activeAlerts');
            if (stored) {
                this.activeAlerts = JSON.parse(stored);
            }
        } catch (error) {
            console.error('Failed to load active alerts:', error);
        }
    }

    /**
     * Save active alerts to storage
     */
    private saveActiveAlerts(): void {
        try {
            localStorage.setItem('activeAlerts', JSON.stringify(this.activeAlerts));
        } catch (error) {
            console.error('Failed to save active alerts:', error);
        }
    }

    /**
     * Get emergency instructions based on type
     */
    getEmergencyInstructions(type: EmergencyAlert['type']): string[] {
        switch (type) {
            case 'medical':
                return [
                    "Stay calm and assess the situation",
                    "Call 108 for ambulance service",
                    "Provide first aid if trained",
                    "Clear the airway if unconscious",
                    "Stay with the person until help arrives"
                ];
            case 'security':
                return [
                    "Move to a safe location immediately",
                    "Call 100 for police assistance",
                    "Do not confront the threat",
                    "Alert nearby people if safe to do so",
                    "Preserve evidence if possible"
                ];
            case 'accident':
                return [
                    "Ensure your own safety first",
                    "Call 100 (Police) and 108 (Ambulance)",
                    "Do not move injured persons unless in immediate danger",
                    "Direct traffic around the scene if safe",
                    "Provide assistance as trained"
                ];
            default:
                return [
                    "Stay calm and assess the situation",
                    "Call appropriate emergency services",
                    "Follow local emergency procedures",
                    "Contact your emergency contacts",
                    "Seek help from authorities"
                ];
        }
    }

    /**
     * Clean up resources
     */
    dispose(): void {
        this.alertListeners = [];
        this.saveEmergencyContacts();
        this.saveActiveAlerts();
    }
}

// Create singleton instance
export const emergencyService = new EmergencyService();