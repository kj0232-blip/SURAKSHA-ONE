import { riskAnalysisAI } from '../ai/RiskAnalysisAI';
import { crimeDataset } from '../data/crimeData';
import { disasterDataset } from '../data/disasterData';
import { touristClusterData } from '../data/touristData';

// Risk monitoring and alert types
export interface RiskAlert {
    id: string;
    type: 'crime' | 'disaster' | 'crowd' | 'anomaly';
    severity: 'low' | 'medium' | 'high' | 'critical';
    location: {
        lat: number;
        lng: number;
        area: string;
        radius?: number;
    };
    timestamp: string;
    title: string;
    message: string;
    recommendations: string[];
    expiresAt: string;
    isActive: boolean;
    confidence: number;
    affectedTourists?: number;
    source: 'ai_prediction' | 'historical_data' | 'real_time' | 'manual';
}

export interface SafetyZone {
    id: string;
    location: {
        lat: number;
        lng: number;
        area: string;
    };
    safetyScore: number;
    riskLevel: 'safe' | 'caution' | 'warning' | 'danger';
    lastUpdated: string;
    factors: {
        crimeRisk: number;
        disasterRisk: number;
        crowdDensity: number;
        securityPresence: number;
    };
}

export interface HeatmapPoint {
    lat: number;
    lng: number;
    weight: number;
    type: 'crime' | 'disaster' | 'crowd' | 'composite';
    severity?: string;
}

export class RiskMonitoringService {
    private activeAlerts: Map<string, RiskAlert> = new Map();
    private safetyZones: Map<string, SafetyZone> = new Map();
    private alertCallbacks: Array<(alert: RiskAlert) => void> = [];
    private monitoringInterval: number | null = null;
    private lastHeatmapUpdate: number = 0;
    private heatmapCache: HeatmapPoint[] = [];

    constructor() {
        this.initializeService();
    }

    /**
     * Initialize the risk monitoring service
     */
    private async initializeService(): Promise<void> {
        console.log('🛡️ Initializing Risk Monitoring Service...');

        try {
            // Initialize AI models
            await riskAnalysisAI.initializeModels();

            // Start continuous monitoring
            this.startContinuousMonitoring();

            // Initialize safety zones from historical data
            await this.initializeSafetyZones();

            console.log('✅ Risk Monitoring Service Ready!');
        } catch (error) {
            console.error('❌ Risk Monitoring Service initialization failed:', error);
        }
    }

    /**
     * Start continuous monitoring for real-time risk assessment
     */
    private startContinuousMonitoring(): void {
        // Monitor every 30 seconds
        this.monitoringInterval = window.setInterval(async () => {
            await this.performRealTimeAnalysis();
            this.cleanupExpiredAlerts();
        }, 30000);
    }

    /**
     * Stop continuous monitoring
     */
    stopMonitoring(): void {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
    }

    /**
     * Perform real-time risk analysis across all monitored areas
     */
    private async performRealTimeAnalysis(): Promise<void> {
        try {
            const currentLocation = await this.getCurrentUserLocation();
            if (!currentLocation) return;

            // Analyze current location risks
            await Promise.all([
                this.analyzeCrimeRisk(currentLocation),
                this.analyzeDisasterRisk(currentLocation),
                this.analyzeCrowdRisk(currentLocation)
            ]);

            // Update heatmap if needed (every 5 minutes)
            if (Date.now() - this.lastHeatmapUpdate > 300000) {
                await this.updateHeatmapData();
            }

        } catch (error) {
            console.error('Real-time analysis error:', error);
        }
    }

    /**
     * Analyze crime risk for a specific location
     */
    private async analyzeCrimeRisk(location: { lat: number; lng: number }): Promise<void> {
        const now = new Date();
        const conditions = {
            hour: now.getHours(),
            dayOfWeek: now.toLocaleDateString('en', { weekday: 'long' }),
            month: now.getMonth() + 1,
            crowdLevel: this.estimateCrowdLevel(location),
            lightingCondition: this.estimateLightingCondition(now.getHours()),
            securityPresence: this.hasSecurityPresence(location),
            area: this.getAreaName(location)
        };

        const crimeRisk = await riskAnalysisAI.predictCrimeRisk(location, conditions);

        if (crimeRisk.riskScore > 0.7 || crimeRisk.severity === 'critical') {
            await this.createAlert({
                type: 'crime',
                severity: crimeRisk.severity as any,
                location: { ...location, area: conditions.area },
                title: `High Crime Risk Detected`,
                message: `${crimeRisk.severity.toUpperCase()} crime risk detected in ${conditions.area}. Probability: ${(crimeRisk.probability * 100).toFixed(1)}%`,
                recommendations: [
                    '👮 Stay in well-lit areas',
                    '👥 Avoid traveling alone',
                    '📱 Keep emergency contacts ready',
                    '🚨 Report suspicious activities'
                ],
                confidence: crimeRisk.probability,
                source: 'ai_prediction'
            });
        }
    }

    /**
     * Analyze disaster risk based on current weather and conditions
     */
    private async analyzeDisasterRisk(location: { lat: number; lng: number }): Promise<void> {
        // Simulate current weather conditions (in real app, this would come from weather API)
        const weather = await this.getCurrentWeatherConditions();

        const disasterRisk = await riskAnalysisAI.predictDisasterRisk(location, weather);

        if (disasterRisk.probability > 0.6 || disasterRisk.severity === 'critical') {
            await this.createAlert({
                type: 'disaster',
                severity: disasterRisk.severity as any,
                location: { ...location, area: this.getAreaName(location) },
                title: `${disasterRisk.type.toUpperCase()} Alert`,
                message: `${disasterRisk.severity.toUpperCase()} ${disasterRisk.type} risk predicted. Probability: ${(disasterRisk.probability * 100).toFixed(1)}%`,
                recommendations: this.getDisasterRecommendations(disasterRisk.type),
                confidence: disasterRisk.probability,
                source: 'ai_prediction'
            });
        }
    }

    /**
     * Analyze crowd density and safety risks
     */
    private async analyzeCrowdRisk(location: { lat: number; lng: number }): Promise<void> {
        const nearestCluster = this.findNearestTouristCluster(location);
        if (!nearestCluster) return;

        const crowdAnalysis = await riskAnalysisAI.analyzeCrowdSafety({
            touristCount: nearestCluster.touristCount,
            dwellTime: nearestCluster.dwellTime,
            staffPresence: nearestCluster.staffPresence,
            amenitiesCount: nearestCluster.amenitiesAvailable.length,
            weatherImpact: nearestCluster.weatherImpact,
            crowdMood: nearestCluster.crowdMood,
            density: nearestCluster.density
        });

        if (crowdAnalysis.safetyScore < 60 || crowdAnalysis.alertLevel === 'critical') {
            await this.createAlert({
                type: 'crowd',
                severity: crowdAnalysis.alertLevel as any,
                location: { ...location, area: nearestCluster.location.area },
                title: `Crowd Safety Alert`,
                message: `Safety score: ${crowdAnalysis.safetyScore.toFixed(1)}%. High crowd density detected in ${nearestCluster.location.area}`,
                recommendations: crowdAnalysis.recommendations,
                confidence: 1 - (crowdAnalysis.safetyScore / 100),
                affectedTourists: nearestCluster.touristCount,
                source: 'ai_prediction'
            });
        }
    }

    /**
     * Create a new risk alert
     */
    private async createAlert(alertData: Partial<RiskAlert>): Promise<RiskAlert> {
        const alert: RiskAlert = {
            id: this.generateAlertId(),
            timestamp: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes
            isActive: true,
            ...alertData as RiskAlert
        };

        this.activeAlerts.set(alert.id, alert);

        // Notify all callbacks
        this.alertCallbacks.forEach(callback => callback(alert));

        console.log(`🚨 New ${alert.type.toUpperCase()} Alert:`, alert.title);
        return alert;
    }

    /**
     * Subscribe to alert notifications
     */
    subscribeToAlerts(callback: (alert: RiskAlert) => void): () => void {
        this.alertCallbacks.push(callback);

        // Return unsubscribe function
        return () => {
            const index = this.alertCallbacks.indexOf(callback);
            if (index > -1) {
                this.alertCallbacks.splice(index, 1);
            }
        };
    }

    /**
     * Get all active alerts
     */
    getActiveAlerts(): RiskAlert[] {
        return Array.from(this.activeAlerts.values()).filter(alert => alert.isActive);
    }

    /**
     * Get alerts for specific location
     */
    getAlertsForLocation(location: { lat: number; lng: number }, radiusKm: number = 2): RiskAlert[] {
        return this.getActiveAlerts().filter(alert => {
            const distance = this.calculateDistance(
                location.lat, location.lng,
                alert.location.lat, alert.location.lng
            );
            return distance <= radiusKm;
        });
    }

    /**
     * Generate comprehensive risk heatmap
     */
    async generateRiskHeatmap(bounds: {
        north: number;
        south: number;
        east: number;
        west: number;
    }): Promise<HeatmapPoint[]> {
        try {
            // Use cached data if recent
            if (this.heatmapCache.length > 0 && Date.now() - this.lastHeatmapUpdate < 300000) {
                return this.heatmapCache;
            }

            console.log('🗺️ Generating Risk Heatmap...');

            const heatmapPoints: HeatmapPoint[] = [];

            // Add historical crime data points
            crimeDataset.forEach(crime => {
                if (this.isWithinBounds(crime.location, bounds)) {
                    const weight = this.calculateCrimeWeight(crime);
                    heatmapPoints.push({
                        lat: crime.location.lat,
                        lng: crime.location.lng,
                        weight,
                        type: 'crime',
                        severity: crime.severity
                    });
                }
            });

            // Add disaster risk points
            disasterDataset.forEach(disaster => {
                if (this.isWithinBounds(disaster.location, bounds)) {
                    const weight = this.calculateDisasterWeight(disaster);
                    heatmapPoints.push({
                        lat: disaster.location.lat,
                        lng: disaster.location.lng,
                        weight,
                        type: 'disaster',
                        severity: disaster.severity
                    });
                }
            });

            // Add crowd density points
            touristClusterData.forEach(cluster => {
                if (this.isWithinBounds(cluster.location, bounds)) {
                    const weight = this.calculateCrowdWeight(cluster);
                    heatmapPoints.push({
                        lat: cluster.location.lat,
                        lng: cluster.location.lng,
                        weight,
                        type: 'crowd',
                        severity: cluster.density
                    });
                }
            });

            this.heatmapCache = heatmapPoints;
            this.lastHeatmapUpdate = Date.now();

            console.log(`✅ Generated ${heatmapPoints.length} heatmap points`);
            return heatmapPoints;

        } catch (error) {
            console.error('Heatmap generation error:', error);
            return [];
        }
    }

    /**
     * Get safety zones with current risk levels
     */
    getSafetyZones(): SafetyZone[] {
        return Array.from(this.safetyZones.values());
    }

    /**
     * Get safety zone for specific location
     */
    getSafetyZoneForLocation(location: { lat: number; lng: number }): SafetyZone | null {
        const zones = this.getSafetyZones();
        return zones.find(zone => {
            const distance = this.calculateDistance(
                location.lat, location.lng,
                zone.location.lat, zone.location.lng
            );
            return distance <= 1; // Within 1km
        }) || null;
    }

    // Utility methods
    private async getCurrentUserLocation(): Promise<{ lat: number; lng: number } | null> {
        try {
            return new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(
                    position => resolve({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    }),
                    error => reject(error),
                    { timeout: 5000, maximumAge: 60000 }
                );
            });
        } catch (error) {
            console.warn('Could not get user location:', error);
            return null;
        }
    }

    private async getCurrentWeatherConditions() {
        // Simulate weather data (in production, use real weather API)
        return {
            temperature: 25 + Math.random() * 20, // 25-45°C
            humidity: 40 + Math.random() * 50,   // 40-90%
            windSpeed: Math.random() * 50,       // 0-50 km/h
            airQualityIndex: 50 + Math.random() * 300, // 50-350
            visibility: 1000 + Math.random() * 9000    // 1-10km
        };
    }

    private estimateCrowdLevel(location: { lat: number; lng: number }): string {
        const cluster = this.findNearestTouristCluster(location);
        return cluster?.density || 'medium';
    }

    private estimateLightingCondition(hour: number): string {
        if (hour >= 6 && hour <= 18) return 'good';
        if (hour >= 19 && hour <= 21) return 'poor';
        return 'none';
    }

    private hasSecurityPresence(location: { lat: number; lng: number }): boolean {
        const cluster = this.findNearestTouristCluster(location);
        return cluster?.staffPresence ? cluster.staffPresence > 5 : false;
    }

    private getAreaName(location: { lat: number; lng: number }): string {
        const cluster = this.findNearestTouristCluster(location);
        return cluster?.location.area || 'General Area';
    }

    private findNearestTouristCluster(location: { lat: number; lng: number }) {
        let nearest = null;
        let minDistance = Infinity;

        touristClusterData.forEach(cluster => {
            const distance = this.calculateDistance(
                location.lat, location.lng,
                cluster.location.lat, cluster.location.lng
            );
            if (distance < minDistance) {
                minDistance = distance;
                nearest = cluster;
            }
        });

        return nearest;
    }

    private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private isWithinBounds(location: { lat: number; lng: number }, bounds: any): boolean {
        return location.lat >= bounds.south && location.lat <= bounds.north &&
            location.lng >= bounds.west && location.lng <= bounds.east;
    }

    private calculateCrimeWeight(crime: any): number {
        const severityWeights = { low: 0.25, medium: 0.5, high: 0.75, critical: 1.0 };
        return severityWeights[crime.severity as keyof typeof severityWeights] || 0.5;
    }

    private calculateDisasterWeight(disaster: any): number {
        const severityWeights = { low: 0.3, medium: 0.6, high: 0.8, critical: 1.0 };
        return severityWeights[disaster.severity as keyof typeof severityWeights] || 0.5;
    }

    private calculateCrowdWeight(cluster: any): number {
        return 1 - (cluster.safetyScore / 100);
    }

    private getDisasterRecommendations(type: string): string[] {
        const recommendations: { [key: string]: string[] } = {
            flood: ['🏃 Move to higher ground', '🚗 Avoid driving through water', '📱 Monitor weather updates'],
            earthquake: ['🏠 Drop, cover, hold on', '🚪 Stay away from glass and heavy objects', '🔌 Check for gas leaks'],
            heatwave: ['💧 Stay hydrated', '🏠 Seek air conditioning', '🌡️ Avoid outdoor activities'],
            storm: ['🏠 Stay indoors', '⚡ Avoid metal objects', '🚗 Do not drive'],
            airPollution: ['😷 Wear N95 masks', '🏠 Stay indoors', '🚫 Avoid outdoor exercise'],
            fog: ['🚗 Drive slowly with lights on', '🔦 Use flashlights', '⏰ Delay travel if possible']
        };

        return recommendations[type] || ['⚠️ Follow local authority guidance', '📱 Stay informed'];
    }

    private generateAlertId(): string {
        return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    private cleanupExpiredAlerts(): void {
        const now = new Date().toISOString();
        for (const [id, alert] of this.activeAlerts) {
            if (alert.expiresAt < now) {
                alert.isActive = false;
                this.activeAlerts.delete(id);
            }
        }
    }

    private async initializeSafetyZones(): Promise<void> {
        // Initialize safety zones for major tourist areas
        const zones: SafetyZone[] = [
            {
                id: 'zone_red_fort',
                location: { lat: 28.6562, lng: 77.2410, area: 'Red Fort' },
                safetyScore: 72,
                riskLevel: 'caution',
                lastUpdated: new Date().toISOString(),
                factors: { crimeRisk: 0.7, disasterRisk: 0.3, crowdDensity: 0.8, securityPresence: 0.8 }
            },
            {
                id: 'zone_india_gate',
                location: { lat: 28.6129, lng: 77.2295, area: 'India Gate' },
                safetyScore: 78,
                riskLevel: 'caution',
                lastUpdated: new Date().toISOString(),
                factors: { crimeRisk: 0.6, disasterRisk: 0.2, crowdDensity: 0.9, securityPresence: 0.9 }
            },
            {
                id: 'zone_lotus_temple',
                location: { lat: 28.5535, lng: 77.2588, area: 'Lotus Temple' },
                safetyScore: 92,
                riskLevel: 'safe',
                lastUpdated: new Date().toISOString(),
                factors: { crimeRisk: 0.3, disasterRisk: 0.2, crowdDensity: 0.4, securityPresence: 0.8 }
            }
        ];

        zones.forEach(zone => {
            this.safetyZones.set(zone.id, zone);
        });
    }

    private async updateHeatmapData(): Promise<void> {
        // Refresh heatmap data periodically
        this.lastHeatmapUpdate = Date.now();
        this.heatmapCache = [];
    }

    /**
     * Dispose resources and cleanup
     */
    dispose(): void {
        this.stopMonitoring();
        this.activeAlerts.clear();
        this.safetyZones.clear();
        this.alertCallbacks = [];
        riskAnalysisAI.dispose();
    }
}

// Export singleton instance
export const riskMonitoringService = new RiskMonitoringService();