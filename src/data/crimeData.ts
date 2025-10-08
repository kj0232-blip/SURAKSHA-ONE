// Crime incident dataset for Delhi, India with realistic coordinates and patterns
export interface CrimeIncident {
    id: string;
    type: 'theft' | 'assault' | 'fraud' | 'harassment' | 'pickpocket' | 'scam' | 'robbery';
    severity: 'low' | 'medium' | 'high' | 'critical';
    location: {
        lat: number;
        lng: number;
        area: string;
        landmark?: string;
    };
    timestamp: string;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night' | 'lateNight';
    dayOfWeek: string;
    month: number;
    victimType: 'tourist' | 'local' | 'business';
    reportedBy: 'police' | 'tourist' | 'witness' | 'media';
    resolved: boolean;
    touristRelated: boolean;
    crowdLevel: 'low' | 'medium' | 'high';
    lightingCondition: 'good' | 'poor' | 'none';
    securityPresence: boolean;
}

// Sample crime data with realistic patterns around Delhi tourist areas
export const crimeDataset: CrimeIncident[] = [
    // Red Fort Area - High tourist density, moderate crime
    {
        id: 'crime_001',
        type: 'pickpocket',
        severity: 'medium',
        location: { lat: 28.6562, lng: 77.2410, area: 'Red Fort', landmark: 'Main Entrance' },
        timestamp: '2024-12-15T14:30:00Z',
        timeOfDay: 'afternoon',
        dayOfWeek: 'Saturday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'tourist',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: true
    },
    {
        id: 'crime_002',
        type: 'scam',
        severity: 'medium',
        location: { lat: 28.6580, lng: 77.2420, area: 'Red Fort', landmark: 'Parking Area' },
        timestamp: '2024-12-20T16:45:00Z',
        timeOfDay: 'evening',
        dayOfWeek: 'Friday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'police',
        resolved: false,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: false
    },

    // India Gate Area - Very high tourist density
    {
        id: 'crime_003',
        type: 'harassment',
        severity: 'low',
        location: { lat: 28.6129, lng: 77.2295, area: 'India Gate', landmark: 'Lawns' },
        timestamp: '2024-12-18T19:20:00Z',
        timeOfDay: 'evening',
        dayOfWeek: 'Wednesday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'witness',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: true
    },
    {
        id: 'crime_004',
        type: 'theft',
        severity: 'high',
        location: { lat: 28.6135, lng: 77.2280, area: 'India Gate', landmark: 'Parking' },
        timestamp: '2024-12-22T21:30:00Z',
        timeOfDay: 'night',
        dayOfWeek: 'Sunday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'police',
        resolved: false,
        touristRelated: true,
        crowdLevel: 'medium',
        lightingCondition: 'poor',
        securityPresence: false
    },

    // Connaught Place - Commercial hub, varied crime types
    {
        id: 'crime_005',
        type: 'fraud',
        severity: 'high',
        location: { lat: 28.6315, lng: 77.2167, area: 'Connaught Place', landmark: 'Inner Circle' },
        timestamp: '2024-12-14T13:15:00Z',
        timeOfDay: 'afternoon',
        dayOfWeek: 'Thursday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'tourist',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: true
    },
    {
        id: 'crime_006',
        type: 'pickpocket',
        severity: 'medium',
        location: { lat: 28.6320, lng: 77.2190, area: 'Connaught Place', landmark: 'Metro Station' },
        timestamp: '2024-12-16T17:45:00Z',
        timeOfDay: 'evening',
        dayOfWeek: 'Monday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'police',
        resolved: false,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: false
    },

    // Lotus Temple - Generally safer area
    {
        id: 'crime_007',
        type: 'harassment',
        severity: 'low',
        location: { lat: 28.5535, lng: 77.2588, area: 'Lotus Temple', landmark: 'Garden Area' },
        timestamp: '2024-12-19T11:30:00Z',
        timeOfDay: 'morning',
        dayOfWeek: 'Thursday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'witness',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'medium',
        lightingCondition: 'good',
        securityPresence: true
    },

    // Karol Bagh - Commercial area, night incidents
    {
        id: 'crime_008',
        type: 'robbery',
        severity: 'critical',
        location: { lat: 28.6514, lng: 77.1895, area: 'Karol Bagh', landmark: 'Market Area' },
        timestamp: '2024-12-23T23:15:00Z',
        timeOfDay: 'lateNight',
        dayOfWeek: 'Saturday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'police',
        resolved: false,
        touristRelated: true,
        crowdLevel: 'low',
        lightingCondition: 'poor',
        securityPresence: false
    },
    {
        id: 'crime_009',
        type: 'assault',
        severity: 'high',
        location: { lat: 28.6520, lng: 77.1910, area: 'Karol Bagh', landmark: 'Side Street' },
        timestamp: '2024-12-21T22:45:00Z',
        timeOfDay: 'night',
        dayOfWeek: 'Friday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'tourist',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'low',
        lightingCondition: 'none',
        securityPresence: false
    },

    // Chandni Chowk - High density, varied incidents
    {
        id: 'crime_010',
        type: 'pickpocket',
        severity: 'medium',
        location: { lat: 28.6506, lng: 77.2334, area: 'Chandni Chowk', landmark: 'Main Bazaar' },
        timestamp: '2024-12-17T15:20:00Z',
        timeOfDay: 'afternoon',
        dayOfWeek: 'Tuesday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'witness',
        resolved: false,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: false
    },
    {
        id: 'crime_011',
        type: 'scam',
        severity: 'medium',
        location: { lat: 28.6510, lng: 77.2350, area: 'Chandni Chowk', landmark: 'Spice Market' },
        timestamp: '2024-12-13T12:30:00Z',
        timeOfDay: 'afternoon',
        dayOfWeek: 'Wednesday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'tourist',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: true
    },

    // Humayun's Tomb - Moderate tourist area
    {
        id: 'crime_012',
        type: 'theft',
        severity: 'medium',
        location: { lat: 28.5933, lng: 77.2507, area: 'Humayun Tomb', landmark: 'Entrance Gate' },
        timestamp: '2024-12-12T16:00:00Z',
        timeOfDay: 'evening',
        dayOfWeek: 'Tuesday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'police',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'medium',
        lightingCondition: 'good',
        securityPresence: true
    },

    // Akshardham - Generally safe but isolated incidents
    {
        id: 'crime_013',
        type: 'harassment',
        severity: 'low',
        location: { lat: 28.6127, lng: 77.2773, area: 'Akshardham', landmark: 'Parking Area' },
        timestamp: '2024-12-11T18:30:00Z',
        timeOfDay: 'evening',
        dayOfWeek: 'Monday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'witness',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'low',
        lightingCondition: 'good',
        securityPresence: true
    },

    // Rajouri Garden - Shopping area incidents
    {
        id: 'crime_014',
        type: 'pickpocket',
        severity: 'medium',
        location: { lat: 28.6467, lng: 77.1203, area: 'Rajouri Garden', landmark: 'Metro Station' },
        timestamp: '2024-12-10T19:45:00Z',
        timeOfDay: 'evening',
        dayOfWeek: 'Sunday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'police',
        resolved: false,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: false
    },
    {
        id: 'crime_015',
        type: 'fraud',
        severity: 'high',
        location: { lat: 28.6470, lng: 77.1210, area: 'Rajouri Garden', landmark: 'Shopping Complex' },
        timestamp: '2024-12-09T14:20:00Z',
        timeOfDay: 'afternoon',
        dayOfWeek: 'Saturday',
        month: 12,
        victimType: 'tourist',
        reportedBy: 'tourist',
        resolved: true,
        touristRelated: true,
        crowdLevel: 'high',
        lightingCondition: 'good',
        securityPresence: true
    }
];

// Historical crime trends for machine learning training
export const crimePatterns = {
    timeOfDayRisk: {
        morning: 0.2,     // 6AM - 12PM
        afternoon: 0.4,   // 12PM - 6PM  
        evening: 0.6,     // 6PM - 9PM
        night: 0.8,       // 9PM - 12AM
        lateNight: 0.9    // 12AM - 6AM
    },
    dayOfWeekRisk: {
        Monday: 0.3,
        Tuesday: 0.3,
        Wednesday: 0.4,
        Thursday: 0.4,
        Friday: 0.6,
        Saturday: 0.8,
        Sunday: 0.7
    },
    seasonalRisk: {
        1: 0.4,  // January
        2: 0.4,  // February
        3: 0.5,  // March
        4: 0.6,  // April
        5: 0.7,  // May
        6: 0.8,  // June
        7: 0.9,  // July
        8: 0.8,  // August
        9: 0.7,  // September
        10: 0.8, // October (festival season)
        11: 0.9, // November (peak tourist season)
        12: 0.9  // December (peak tourist season)
    },
    areaRiskScore: {
        'Red Fort': 0.7,
        'India Gate': 0.6,
        'Connaught Place': 0.8,
        'Lotus Temple': 0.3,
        'Karol Bagh': 0.9,
        'Chandni Chowk': 0.8,
        'Humayun Tomb': 0.4,
        'Akshardham': 0.2,
        'Rajouri Garden': 0.7
    }
};

export default crimeDataset;