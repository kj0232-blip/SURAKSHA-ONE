// Tourist cluster and movement pattern dataset for density analysis
export interface TouristCluster {
    id: string;
    location: {
        lat: number;
        lng: number;
        area: string;
        landmark: string;
    };
    timestamp: string;
    touristCount: number;
    density: 'low' | 'medium' | 'high' | 'critical';
    demographics: {
        domestic: number;
        international: number;
        families: number;
        soloTravelers: number;
        groups: number;
    };
    dwellTime: number; // average minutes spent in area
    movementPattern: 'entering' | 'leaving' | 'circulating' | 'stationary';
    safetyScore: number; // 0-100
    staffPresence: number;
    amenitiesAvailable: string[];
    crowdMood: 'calm' | 'excited' | 'restless' | 'agitated';
    weatherImpact: number; // 0-1 scale
    eventOccurring: boolean;
    peakHours: string[];
}

// Tourist cluster dataset with realistic movement patterns
export const touristClusterData: TouristCluster[] = [
    // Red Fort - Major tourist attraction
    {
        id: 'cluster_001',
        location: { lat: 28.6562, lng: 77.2410, area: 'Red Fort', landmark: 'Main Entrance' },
        timestamp: '2024-12-24T10:30:00Z',
        touristCount: 450,
        density: 'high',
        demographics: {
            domestic: 320,
            international: 130,
            families: 180,
            soloTravelers: 85,
            groups: 185
        },
        dwellTime: 75,
        movementPattern: 'entering',
        safetyScore: 72,
        staffPresence: 12,
        amenitiesAvailable: ['restrooms', 'water', 'guides', 'security', 'first-aid'],
        crowdMood: 'excited',
        weatherImpact: 0.2,
        eventOccurring: false,
        peakHours: ['10:00', '11:00', '15:00', '16:00']
    },
    {
        id: 'cluster_002',
        location: { lat: 28.6580, lng: 77.2420, area: 'Red Fort', landmark: 'Inside Complex' },
        timestamp: '2024-12-24T14:20:00Z',
        touristCount: 680,
        density: 'critical',
        demographics: {
            domestic: 480,
            international: 200,
            families: 270,
            soloTravelers: 95,
            groups: 315
        },
        dwellTime: 45,
        movementPattern: 'circulating',
        safetyScore: 65,
        staffPresence: 8,
        amenitiesAvailable: ['guides', 'security'],
        crowdMood: 'restless',
        weatherImpact: 0.4,
        eventOccurring: true,
        peakHours: ['14:00', '15:00', '16:00']
    },

    // India Gate - Very popular evening spot
    {
        id: 'cluster_003',
        location: { lat: 28.6129, lng: 77.2295, area: 'India Gate', landmark: 'Central Lawns' },
        timestamp: '2024-12-24T17:45:00Z',
        touristCount: 850,
        density: 'critical',
        demographics: {
            domestic: 720,
            international: 130,
            families: 425,
            soloTravelers: 110,
            groups: 315
        },
        dwellTime: 90,
        movementPattern: 'stationary',
        safetyScore: 78,
        staffPresence: 15,
        amenitiesAvailable: ['restrooms', 'water', 'food-stalls', 'security', 'parking'],
        crowdMood: 'calm',
        weatherImpact: 0.1,
        eventOccurring: false,
        peakHours: ['17:00', '18:00', '19:00', '20:00']
    },
    {
        id: 'cluster_004',
        location: { lat: 28.6135, lng: 77.2280, area: 'India Gate', landmark: 'Parking Area' },
        timestamp: '2024-12-24T19:30:00Z',
        touristCount: 320,
        density: 'medium',
        demographics: {
            domestic: 280,
            international: 40,
            families: 160,
            soloTravelers: 45,
            groups: 115
        },
        dwellTime: 15,
        movementPattern: 'leaving',
        safetyScore: 70,
        staffPresence: 6,
        amenitiesAvailable: ['security', 'parking'],
        crowdMood: 'calm',
        weatherImpact: 0.2,
        eventOccurring: false,
        peakHours: ['19:00', '20:00']
    },

    // Connaught Place - Commercial hub
    {
        id: 'cluster_005',
        location: { lat: 28.6315, lng: 77.2167, area: 'Connaught Place', landmark: 'Inner Circle' },
        timestamp: '2024-12-24T12:15:00Z',
        touristCount: 580,
        density: 'high',
        demographics: {
            domestic: 420,
            international: 160,
            families: 230,
            soloTravelers: 145,
            groups: 205
        },
        dwellTime: 120,
        movementPattern: 'circulating',
        safetyScore: 75,
        staffPresence: 20,
        amenitiesAvailable: ['restrooms', 'water', 'food-stalls', 'shopping', 'security', 'atm'],
        crowdMood: 'excited',
        weatherImpact: 0.3,
        eventOccurring: false,
        peakHours: ['11:00', '12:00', '15:00', '16:00', '20:00']
    },

    // Lotus Temple - Peaceful area
    {
        id: 'cluster_006',
        location: { lat: 28.5535, lng: 77.2588, area: 'Lotus Temple', landmark: 'Main Temple' },
        timestamp: '2024-12-24T11:00:00Z',
        touristCount: 280,
        density: 'medium',
        demographics: {
            domestic: 200,
            international: 80,
            families: 140,
            soloTravelers: 65,
            groups: 75
        },
        dwellTime: 60,
        movementPattern: 'entering',
        safetyScore: 92,
        staffPresence: 8,
        amenitiesAvailable: ['restrooms', 'water', 'guides', 'security', 'meditation'],
        crowdMood: 'calm',
        weatherImpact: 0.1,
        eventOccurring: false,
        peakHours: ['10:00', '11:00', '16:00', '17:00']
    },

    // Chandni Chowk - Busy market area
    {
        id: 'cluster_007',
        location: { lat: 28.6506, lng: 77.2334, area: 'Chandni Chowk', landmark: 'Main Bazaar' },
        timestamp: '2024-12-24T15:30:00Z',
        touristCount: 720,
        density: 'critical',
        demographics: {
            domestic: 520,
            international: 200,
            families: 290,
            soloTravelers: 165,
            groups: 265
        },
        dwellTime: 105,
        movementPattern: 'circulating',
        safetyScore: 68,
        staffPresence: 5,
        amenitiesAvailable: ['food-stalls', 'shopping'],
        crowdMood: 'excited',
        weatherImpact: 0.5,
        eventOccurring: false,
        peakHours: ['14:00', '15:00', '16:00', '17:00']
    },

    // Akshardham - Modern temple complex
    {
        id: 'cluster_008',
        location: { lat: 28.6127, lng: 77.2773, area: 'Akshardham', landmark: 'Temple Complex' },
        timestamp: '2024-12-24T13:45:00Z',
        touristCount: 420,
        density: 'medium',
        demographics: {
            domestic: 350,
            international: 70,
            families: 280,
            soloTravelers: 45,
            groups: 95
        },
        dwellTime: 180,
        movementPattern: 'stationary',
        safetyScore: 88,
        staffPresence: 25,
        amenitiesAvailable: ['restrooms', 'water', 'guides', 'security', 'restaurant', 'parking'],
        crowdMood: 'calm',
        weatherImpact: 0.2,
        eventOccurring: false,
        peakHours: ['10:00', '11:00', '14:00', '15:00']
    },

    // Humayun's Tomb - UNESCO site
    {
        id: 'cluster_009',
        location: { lat: 28.5933, lng: 77.2507, area: 'Humayun Tomb', landmark: 'Main Tomb' },
        timestamp: '2024-12-24T16:15:00Z',
        touristCount: 180,
        density: 'low',
        demographics: {
            domestic: 110,
            international: 70,
            families: 85,
            soloTravelers: 40,
            groups: 55
        },
        dwellTime: 50,
        movementPattern: 'entering',
        safetyScore: 85,
        staffPresence: 6,
        amenitiesAvailable: ['restrooms', 'water', 'guides', 'security'],
        crowdMood: 'calm',
        weatherImpact: 0.3,
        eventOccurring: false,
        peakHours: ['16:00', '17:00']
    },

    // Karol Bagh Market - Shopping area
    {
        id: 'cluster_010',
        location: { lat: 28.6514, lng: 77.1895, area: 'Karol Bagh', landmark: 'Main Market' },
        timestamp: '2024-12-24T20:30:00Z',
        touristCount: 490,
        density: 'high',
        demographics: {
            domestic: 440,
            international: 50,
            families: 220,
            soloTravelers: 125,
            groups: 145
        },
        dwellTime: 95,
        movementPattern: 'circulating',
        safetyScore: 62,
        staffPresence: 3,
        amenitiesAvailable: ['food-stalls', 'shopping'],
        crowdMood: 'excited',
        weatherImpact: 0.4,
        eventOccurring: false,
        peakHours: ['19:00', '20:00', '21:00']
    }
];

// Tourist movement and crowd analysis patterns
export const touristPatterns = {
    peakSeasons: {
        winter: { multiplier: 1.5, months: [11, 12, 1, 2] },
        summer: { multiplier: 0.7, months: [4, 5, 6] },
        monsoon: { multiplier: 0.5, months: [7, 8, 9] },
        postMonsoon: { multiplier: 1.2, months: [10, 3] }
    },

    dailyPatterns: {
        morning: { peak: 0.6, hours: [8, 9, 10, 11] },
        afternoon: { peak: 0.8, hours: [12, 13, 14, 15] },
        evening: { peak: 1.0, hours: [16, 17, 18, 19] },
        night: { peak: 0.4, hours: [20, 21, 22, 23] }
    },

    crowdDensityThresholds: {
        low: { min: 0, max: 200, safetyMultiplier: 1.0 },
        medium: { min: 201, max: 400, safetyMultiplier: 0.9 },
        high: { min: 401, max: 600, safetyMultiplier: 0.7 },
        critical: { min: 601, max: 1000, safetyMultiplier: 0.5 }
    },

    behaviorIndicators: {
        calm: { riskFactor: 0.2, indicators: ['organized_movement', 'normal_pace'] },
        excited: { riskFactor: 0.4, indicators: ['quick_movement', 'photo_taking'] },
        restless: { riskFactor: 0.7, indicators: ['pushing', 'complaints'] },
        agitated: { riskFactor: 0.9, indicators: ['arguments', 'panic_signs'] }
    },

    safetyCorrelations: {
        staffPresence: { correlation: 0.8, threshold: 10 },
        amenities: { correlation: 0.6, threshold: 3 },
        weatherImpact: { correlation: -0.5, threshold: 0.5 },
        dwellTime: { correlation: 0.4, threshold: 60 }
    }
};

export default touristClusterData;