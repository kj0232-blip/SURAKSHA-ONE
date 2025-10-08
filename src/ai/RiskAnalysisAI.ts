import * as tf from '@tensorflow/tfjs';
import { CrimeIncident, crimeDataset, crimePatterns } from '../data/crimeData';
import { DisasterIncident, disasterDataset, disasterPatterns } from '../data/disasterData';
import { TouristCluster, touristClusterData, touristPatterns } from '../data/touristData';

// AI-powered risk analysis and prediction models
export class RiskAnalysisAI {
    private crimeModel: tf.LayersModel | null = null;
    private disasterModel: tf.LayersModel | null = null;
    private crowdModel: tf.LayersModel | null = null;
    private isInitialized = false;

    constructor() {
        this.initializeModels();
    }

    /**
     * Initialize and train all AI models
     */
    async initializeModels(): Promise<void> {
        try {
            console.log('🤖 Initializing AI Risk Monitoring Models...');

            // Initialize TensorFlow backend
            await tf.ready();

            // Train all models in parallel
            await Promise.all([
                this.trainCrimePredictor(),
                this.trainDisasterPredictor(),
                this.trainCrowdAnalyzer()
            ]);

            this.isInitialized = true;
            console.log('✅ AI Models Successfully Initialized!');
        } catch (error) {
            console.error('❌ AI Model Initialization Failed:', error);
        }
    }

    /**
     * Train crime prediction model using historical data
     */
    private async trainCrimePredictor(): Promise<void> {
        console.log('🚔 Training Crime Prediction Model...');

        // Prepare training data
        const features = this.prepareCrimeFeatures(crimeDataset);
        const labels = this.prepareCrimeLabels(crimeDataset);

        // Create neural network model for crime prediction
        this.crimeModel = tf.sequential({
            layers: [
                tf.layers.dense({
                    inputShape: [features.shape[1]],
                    units: 64,
                    activation: 'relu',
                    kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                }),
                tf.layers.dropout({ rate: 0.3 }),
                tf.layers.dense({
                    units: 32,
                    activation: 'relu',
                    kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                }),
                tf.layers.dropout({ rate: 0.2 }),
                tf.layers.dense({
                    units: 16,
                    activation: 'relu'
                }),
                tf.layers.dense({
                    units: 4, // 4 severity levels: low, medium, high, critical
                    activation: 'softmax'
                })
            ]
        });

        // Compile model
        this.crimeModel.compile({
            optimizer: tf.train.adam(0.001),
            loss: 'categoricalCrossentropy',
            metrics: ['accuracy']
        });

        // Train model
        await this.crimeModel.fit(features, labels, {
            epochs: 50,
            batchSize: 8,
            validationSplit: 0.2,
            verbose: 0,
            callbacks: {
                onEpochEnd: (epoch, logs) => {
                    if (epoch % 10 === 0) {
                        console.log(`Crime Model - Epoch ${epoch}: loss=${logs?.loss?.toFixed(4)}, accuracy=${logs?.acc?.toFixed(4)}`);
                    }
                }
            }
        });

        features.dispose();
        labels.dispose();
        console.log('✅ Crime Prediction Model Trained');
    }

    /**
     * Train disaster prediction model
     */
    private async trainDisasterPredictor(): Promise<void> {
        console.log('🌪️ Training Disaster Prediction Model...');

        const features = this.prepareDisasterFeatures(disasterDataset);
        const labels = this.prepareDisasterLabels(disasterDataset);

        this.disasterModel = tf.sequential({
            layers: [
                tf.layers.dense({
                    inputShape: [features.shape[1]],
                    units: 48,
                    activation: 'relu'
                }),
                tf.layers.dropout({ rate: 0.3 }),
                tf.layers.dense({
                    units: 24,
                    activation: 'relu'
                }),
                tf.layers.dense({
                    units: 12,
                    activation: 'relu'
                }),
                tf.layers.dense({
                    units: 4, // 4 severity levels
                    activation: 'softmax'
                })
            ]
        });

        this.disasterModel.compile({
            optimizer: tf.train.adam(0.001),
            loss: 'categoricalCrossentropy',
            metrics: ['accuracy']
        });

        await this.disasterModel.fit(features, labels, {
            epochs: 40,
            batchSize: 4,
            validationSplit: 0.25,
            verbose: 0
        });

        features.dispose();
        labels.dispose();
        console.log('✅ Disaster Prediction Model Trained');
    }

    /**
     * Train crowd density and safety analyzer
     */
    private async trainCrowdAnalyzer(): Promise<void> {
        console.log('👥 Training Crowd Analysis Model...');

        const features = this.prepareCrowdFeatures(touristClusterData);
        const labels = this.prepareCrowdLabels(touristClusterData);

        this.crowdModel = tf.sequential({
            layers: [
                tf.layers.dense({
                    inputShape: [features.shape[1]],
                    units: 32,
                    activation: 'relu'
                }),
                tf.layers.dropout({ rate: 0.2 }),
                tf.layers.dense({
                    units: 16,
                    activation: 'relu'
                }),
                tf.layers.dense({
                    units: 1,
                    activation: 'sigmoid' // Safety score 0-1
                })
            ]
        });

        this.crowdModel.compile({
            optimizer: tf.train.adam(0.002),
            loss: 'meanSquaredError',
            metrics: ['mae']
        });

        await this.crowdModel.fit(features, labels, {
            epochs: 30,
            batchSize: 5,
            validationSplit: 0.2,
            verbose: 0
        });

        features.dispose();
        labels.dispose();
        console.log('✅ Crowd Analysis Model Trained');
    }

    /**
     * Prepare features for crime prediction
     */
    private prepareCrimeFeatures(data: CrimeIncident[]): tf.Tensor2D {
        const features = data.map(incident => [
            incident.location.lat,
            incident.location.lng,
            this.timeToHour(incident.timestamp),
            this.dayOfWeekToNumber(incident.dayOfWeek),
            incident.month,
            this.crowdLevelToNumber(incident.crowdLevel),
            incident.lightingCondition === 'good' ? 1 : incident.lightingCondition === 'poor' ? 0.5 : 0,
            incident.securityPresence ? 1 : 0,
            crimePatterns.areaRiskScore[incident.location.area as keyof typeof crimePatterns.areaRiskScore] || 0.5
        ]);

        return tf.tensor2d(features);
    }

    /**
     * Prepare labels for crime prediction (one-hot encoded severity)
     */
    private prepareCrimeLabels(data: CrimeIncident[]): tf.Tensor2D {
        const severityMap = { low: 0, medium: 1, high: 2, critical: 3 };
        const labels = data.map(incident => {
            const oneHot = [0, 0, 0, 0];
            oneHot[severityMap[incident.severity]] = 1;
            return oneHot;
        });

        return tf.tensor2d(labels);
    }

    /**
     * Prepare features for disaster prediction
     */
    private prepareDisasterFeatures(data: DisasterIncident[]): tf.Tensor2D {
        const features = data.map(disaster => [
            disaster.location.lat,
            disaster.location.lng,
            this.timeToHour(disaster.timestamp),
            disaster.weatherConditions.temperature,
            disaster.weatherConditions.humidity,
            disaster.weatherConditions.windSpeed,
            disaster.weatherConditions.airQualityIndex,
            disaster.weatherConditions.visibility / 1000, // normalize visibility
            this.getMonthFromTimestamp(disaster.timestamp)
        ]);

        return tf.tensor2d(features);
    }

    /**
     * Prepare labels for disaster prediction
     */
    private prepareDisasterLabels(data: DisasterIncident[]): tf.Tensor2D {
        const severityMap = { low: 0, medium: 1, high: 2, critical: 3 };
        const labels = data.map(disaster => {
            const oneHot = [0, 0, 0, 0];
            oneHot[severityMap[disaster.severity]] = 1;
            return oneHot;
        });

        return tf.tensor2d(labels);
    }

    /**
     * Prepare features for crowd analysis
     */
    private prepareCrowdFeatures(data: TouristCluster[]): tf.Tensor2D {
        const features = data.map(cluster => [
            cluster.touristCount,
            cluster.dwellTime,
            cluster.staffPresence,
            cluster.amenitiesAvailable.length,
            cluster.weatherImpact,
            this.crowdMoodToNumber(cluster.crowdMood),
            this.densityToNumber(cluster.density),
            this.timeToHour(cluster.timestamp)
        ]);

        return tf.tensor2d(features);
    }

    /**
     * Prepare labels for crowd analysis (normalized safety scores)
     */
    private prepareCrowdLabels(data: TouristCluster[]): tf.Tensor2D {
        const labels = data.map(cluster => [cluster.safetyScore / 100]);
        return tf.tensor2d(labels);
    }

    /**
     * Predict crime risk for a given location and conditions
     */
    async predictCrimeRisk(location: { lat: number; lng: number }, conditions: {
        hour: number;
        dayOfWeek: string;
        month: number;
        crowdLevel: string;
        lightingCondition: string;
        securityPresence: boolean;
        area: string;
    }): Promise<{ severity: string; probability: number; riskScore: number }> {
        if (!this.crimeModel || !this.isInitialized) {
            await this.initializeModels();
        }

        const features = tf.tensor2d([[
            location.lat,
            location.lng,
            conditions.hour,
            this.dayOfWeekToNumber(conditions.dayOfWeek),
            conditions.month,
            this.crowdLevelToNumber(conditions.crowdLevel),
            conditions.lightingCondition === 'good' ? 1 : conditions.lightingCondition === 'poor' ? 0.5 : 0,
            conditions.securityPresence ? 1 : 0,
            crimePatterns.areaRiskScore[conditions.area as keyof typeof crimePatterns.areaRiskScore] || 0.5
        ]]);

        const prediction = this.crimeModel!.predict(features) as tf.Tensor;
        const probabilities = await prediction.data();

        const severityMap = ['low', 'medium', 'high', 'critical'];
        const maxIndex = probabilities.indexOf(Math.max(...probabilities));
        const riskScore = maxIndex * 0.33 + probabilities[maxIndex]; // Weighted risk score

        features.dispose();
        prediction.dispose();

        return {
            severity: severityMap[maxIndex],
            probability: probabilities[maxIndex],
            riskScore: Math.min(riskScore, 1)
        };
    }

    /**
     * Predict disaster risk based on current conditions
     */
    async predictDisasterRisk(location: { lat: number; lng: number }, weather: {
        temperature: number;
        humidity: number;
        windSpeed: number;
        airQualityIndex: number;
        visibility: number;
    }): Promise<{ type: string; severity: string; probability: number }> {
        if (!this.disasterModel || !this.isInitialized) {
            await this.initializeModels();
        }

        const currentHour = new Date().getHours();
        const currentMonth = new Date().getMonth() + 1;

        const features = tf.tensor2d([[
            location.lat,
            location.lng,
            currentHour,
            weather.temperature,
            weather.humidity,
            weather.windSpeed,
            weather.airQualityIndex,
            weather.visibility / 1000,
            currentMonth
        ]]);

        const prediction = this.disasterModel!.predict(features) as tf.Tensor;
        const probabilities = await prediction.data();

        const severityMap = ['low', 'medium', 'high', 'critical'];
        const maxIndex = probabilities.indexOf(Math.max(...probabilities));

        // Determine most likely disaster type based on conditions
        let disasterType = 'general';
        if (weather.airQualityIndex > 300) disasterType = 'airPollution';
        else if (weather.temperature > 40) disasterType = 'heatwave';
        else if (weather.humidity > 90 && weather.visibility < 500) disasterType = 'fog';
        else if (weather.windSpeed > 60) disasterType = 'storm';
        else if (weather.humidity > 85) disasterType = 'flood';

        features.dispose();
        prediction.dispose();

        return {
            type: disasterType,
            severity: severityMap[maxIndex],
            probability: probabilities[maxIndex]
        };
    }

    /**
     * Analyze crowd safety and generate recommendations
     */
    async analyzeCrowdSafety(cluster: {
        touristCount: number;
        dwellTime: number;
        staffPresence: number;
        amenitiesCount: number;
        weatherImpact: number;
        crowdMood: string;
        density: string;
    }): Promise<{ safetyScore: number; recommendations: string[]; alertLevel: string }> {
        if (!this.crowdModel || !this.isInitialized) {
            await this.initializeModels();
        }

        const currentHour = new Date().getHours();

        const features = tf.tensor2d([[
            cluster.touristCount,
            cluster.dwellTime,
            cluster.staffPresence,
            cluster.amenitiesCount,
            cluster.weatherImpact,
            this.crowdMoodToNumber(cluster.crowdMood),
            this.densityToNumber(cluster.density),
            currentHour
        ]]);

        const prediction = this.crowdModel!.predict(features) as tf.Tensor;
        const safetyScore = (await prediction.data())[0];

        const recommendations = this.generateSafetyRecommendations(safetyScore, cluster);
        const alertLevel = this.determineAlertLevel(safetyScore);

        features.dispose();
        prediction.dispose();

        return {
            safetyScore: safetyScore * 100,
            recommendations,
            alertLevel
        };
    }

    /**
     * Generate comprehensive risk heatmap data
     */
    async generateRiskHeatmap(bounds: {
        north: number;
        south: number;
        east: number;
        west: number;
    }): Promise<Array<{ lat: number; lng: number; weight: number; type: 'crime' | 'disaster' | 'crowd' }>> {
        const heatmapPoints: Array<{ lat: number; lng: number; weight: number; type: 'crime' | 'disaster' | 'crowd' }> = [];

        // Generate grid points for analysis
        const gridSize = 0.01; // ~1km resolution
        for (let lat = bounds.south; lat <= bounds.north; lat += gridSize) {
            for (let lng = bounds.west; lng <= bounds.east; lng += gridSize) {

                // Predict crime risk
                const crimeRisk = await this.predictCrimeRisk(
                    { lat, lng },
                    {
                        hour: new Date().getHours(),
                        dayOfWeek: new Date().toLocaleDateString('en', { weekday: 'long' }),
                        month: new Date().getMonth() + 1,
                        crowdLevel: 'medium',
                        lightingCondition: 'good',
                        securityPresence: true,
                        area: 'General'
                    }
                );

                heatmapPoints.push({
                    lat,
                    lng,
                    weight: crimeRisk.riskScore,
                    type: 'crime'
                });
            }
        }

        return heatmapPoints;
    }

    // Utility methods
    private timeToHour(timestamp: string): number {
        return new Date(timestamp).getHours();
    }

    private getMonthFromTimestamp(timestamp: string): number {
        return new Date(timestamp).getMonth() + 1;
    }

    private dayOfWeekToNumber(day: string): number {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return days.indexOf(day);
    }

    private crowdLevelToNumber(level: string): number {
        const levels = { low: 0.25, medium: 0.5, high: 0.75, critical: 1.0 };
        return levels[level as keyof typeof levels] || 0.5;
    }

    private densityToNumber(density: string): number {
        const levels = { low: 0.25, medium: 0.5, high: 0.75, critical: 1.0 };
        return levels[density as keyof typeof levels] || 0.5;
    }

    private crowdMoodToNumber(mood: string): number {
        const moods = { calm: 0.2, excited: 0.4, restless: 0.7, agitated: 0.9 };
        return moods[mood as keyof typeof moods] || 0.5;
    }

    private generateSafetyRecommendations(safetyScore: number, cluster: any): string[] {
        const recommendations = [];

        if (safetyScore < 0.3) {
            recommendations.push('⚠️ High Risk Area - Consider alternative location');
            recommendations.push('👮 Increase security presence immediately');
            recommendations.push('📢 Issue crowd dispersal alerts');
        } else if (safetyScore < 0.6) {
            recommendations.push('⚡ Monitor crowd density closely');
            recommendations.push('🚨 Prepare emergency response team');
        } else if (safetyScore < 0.8) {
            recommendations.push('👁️ Maintain regular monitoring');
            recommendations.push('ℹ️ Provide visitor safety information');
        }

        if (cluster.staffPresence < 5) {
            recommendations.push('👥 Deploy additional staff members');
        }

        if (cluster.amenitiesCount < 3) {
            recommendations.push('🏢 Add basic amenities (restrooms, water, first aid)');
        }

        return recommendations;
    }

    private determineAlertLevel(safetyScore: number): string {
        if (safetyScore < 0.3) return 'critical';
        if (safetyScore < 0.6) return 'high';
        if (safetyScore < 0.8) return 'medium';
        return 'low';
    }

    /**
     * Cleanup models and free memory
     */
    dispose(): void {
        this.crimeModel?.dispose();
        this.disasterModel?.dispose();
        this.crowdModel?.dispose();
        console.log('🗑️ AI Models disposed');
    }
}

// Export singleton instance
export const riskAnalysisAI = new RiskAnalysisAI();