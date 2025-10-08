// Natural disaster and weather-related incidents dataset
export interface DisasterIncident {
    id: string;
    type: 'flood' | 'earthquake' | 'heatwave' | 'storm' | 'airPollution' | 'fog' | 'rainfall';
    severity: 'low' | 'medium' | 'high' | 'critical';
    location: {
        lat: number;
        lng: number;
        area: string;
        radius: number; // affected radius in km
    };
    timestamp: string;
    duration: number; // in hours
    alertLevel: 'yellow' | 'orange' | 'red';
    affectedTouristAreas: string[];
    evacuationRequired: boolean;
    transportAffected: boolean;
    weatherConditions: {
        temperature: number; // Celsius
        humidity: number;    // percentage
        windSpeed: number;   // km/h
        visibility: number;  // meters
        airQualityIndex: number;
    };
    predictedBy: 'meteorological' | 'seismic' | 'environmental' | 'manual';
    resolved: boolean;
}

// Sample disaster dataset for Delhi region
export const disasterDataset: DisasterIncident[] = [
    // Monsoon flooding incidents
    {
        id: 'disaster_001',
        type: 'flood',
        severity: 'high',
        location: { lat: 28.6562, lng: 77.2410, area: 'Red Fort Area', radius: 2.5 },
        timestamp: '2024-07-15T08:30:00Z',
        duration: 12,
        alertLevel: 'red',
        affectedTouristAreas: ['Red Fort', 'Chandni Chowk', 'Jama Masjid'],
        evacuationRequired: true,
        transportAffected: true,
        weatherConditions: {
            temperature: 28,
            humidity: 95,
            windSpeed: 25,
            visibility: 200,
            airQualityIndex: 150
        },
        predictedBy: 'meteorological',
        resolved: true
    },
    {
        id: 'disaster_002',
        type: 'flood',
        severity: 'medium',
        location: { lat: 28.6315, lng: 77.2167, area: 'Connaught Place', radius: 1.8 },
        timestamp: '2024-07-16T14:20:00Z',
        duration: 8,
        alertLevel: 'orange',
        affectedTouristAreas: ['Connaught Place', 'Janpath', 'Palika Bazaar'],
        evacuationRequired: false,
        transportAffected: true,
        weatherConditions: {
            temperature: 30,
            humidity: 88,
            windSpeed: 20,
            visibility: 500,
            airQualityIndex: 120
        },
        predictedBy: 'meteorological',
        resolved: true
    },

    // Earthquake incidents
    {
        id: 'disaster_003',
        type: 'earthquake',
        severity: 'medium',
        location: { lat: 28.6139, lng: 77.2090, area: 'Central Delhi', radius: 15 },
        timestamp: '2024-09-22T03:45:00Z',
        duration: 0.1, // 6 minutes
        alertLevel: 'orange',
        affectedTouristAreas: ['India Gate', 'Rashtrapati Bhavan', 'Parliament House', 'Connaught Place'],
        evacuationRequired: false,
        transportAffected: true,
        weatherConditions: {
            temperature: 25,
            humidity: 65,
            windSpeed: 8,
            visibility: 10000,
            airQualityIndex: 85
        },
        predictedBy: 'seismic',
        resolved: true
    },

    // Severe heatwave
    {
        id: 'disaster_004',
        type: 'heatwave',
        severity: 'critical',
        location: { lat: 28.6500, lng: 77.2000, area: 'Delhi NCR', radius: 25 },
        timestamp: '2024-05-28T12:00:00Z',
        duration: 72,
        alertLevel: 'red',
        affectedTouristAreas: ['Red Fort', 'India Gate', 'Lotus Temple', 'Akshardham', 'Qutub Minar'],
        evacuationRequired: false,
        transportAffected: false,
        weatherConditions: {
            temperature: 47,
            humidity: 25,
            windSpeed: 35,
            visibility: 8000,
            airQualityIndex: 300
        },
        predictedBy: 'meteorological',
        resolved: true
    },

    // Severe air pollution episode
    {
        id: 'disaster_005',
        type: 'airPollution',
        severity: 'critical',
        location: { lat: 28.6500, lng: 77.2300, area: 'Delhi', radius: 30 },
        timestamp: '2024-11-08T06:00:00Z',
        duration: 96,
        alertLevel: 'red',
        affectedTouristAreas: ['Red Fort', 'India Gate', 'Connaught Place', 'Lotus Temple', 'Humayun Tomb'],
        evacuationRequired: false,
        transportAffected: true,
        weatherConditions: {
            temperature: 18,
            humidity: 75,
            windSpeed: 5,
            visibility: 100,
            airQualityIndex: 450
        },
        predictedBy: 'environmental',
        resolved: false
    },

    // Dense fog incident
    {
        id: 'disaster_006',
        type: 'fog',
        severity: 'high',
        location: { lat: 28.6200, lng: 77.2200, area: 'Delhi Airport Area', radius: 8 },
        timestamp: '2024-12-25T05:30:00Z',
        duration: 18,
        alertLevel: 'orange',
        affectedTouristAreas: ['Aerocity', 'Dhaula Kuan', 'Delhi Cantonment'],
        evacuationRequired: false,
        transportAffected: true,
        weatherConditions: {
            temperature: 8,
            humidity: 98,
            windSpeed: 2,
            visibility: 50,
            airQualityIndex: 220
        },
        predictedBy: 'meteorological',
        resolved: true
    },

    // Thunderstorm with strong winds
    {
        id: 'disaster_007',
        type: 'storm',
        severity: 'high',
        location: { lat: 28.5535, lng: 77.2588, area: 'South Delhi', radius: 12 },
        timestamp: '2024-06-12T18:45:00Z',
        duration: 4,
        alertLevel: 'red',
        affectedTouristAreas: ['Lotus Temple', 'Nehru Place', 'Lajpat Nagar'],
        evacuationRequired: true,
        transportAffected: true,
        weatherConditions: {
            temperature: 35,
            humidity: 80,
            windSpeed: 85,
            visibility: 1000,
            airQualityIndex: 110
        },
        predictedBy: 'meteorological',
        resolved: true
    },

    // Heavy rainfall causing waterlogging
    {
        id: 'disaster_008',
        type: 'rainfall',
        severity: 'medium',
        location: { lat: 28.6127, lng: 77.2773, area: 'East Delhi', radius: 6 },
        timestamp: '2024-08-03T16:20:00Z',
        duration: 6,
        alertLevel: 'orange',
        affectedTouristAreas: ['Akshardham', 'Pragati Maidan', 'ITO'],
        evacuationRequired: false,
        transportAffected: true,
        weatherConditions: {
            temperature: 32,
            humidity: 92,
            windSpeed: 15,
            visibility: 800,
            airQualityIndex: 95
        },
        predictedBy: 'meteorological',
        resolved: true
    }
];

// Disaster prediction patterns for ML training
export const disasterPatterns = {
    seasonalRisk: {
        monsoon: { // June-September
            flood: 0.8,
            rainfall: 0.9,
            storm: 0.7,
            airPollution: 0.4
        },
        winter: { // December-February
            fog: 0.9,
            airPollution: 0.9,
            earthquake: 0.3,
            heatwave: 0.0
        },
        summer: { // March-May
            heatwave: 0.9,
            storm: 0.6,
            airPollution: 0.7,
            earthquake: 0.4
        },
        postMonsoon: { // October-November
            airPollution: 0.8,
            fog: 0.6,
            earthquake: 0.3,
            storm: 0.3
        }
    },

    weatherTriggers: {
        temperature: {
            extreme_high: 45, // Celsius
            extreme_low: 2
        },
        humidity: {
            flood_threshold: 85,
            fog_threshold: 95
        },
        windSpeed: {
            storm_threshold: 60, // km/h
            severe_threshold: 80
        },
        airQuality: {
            unhealthy: 150,
            hazardous: 300,
            emergency: 400
        }
    },

    historicalFrequency: {
        flood: 0.15,        // 15% probability during monsoon
        earthquake: 0.05,   // 5% annual probability
        heatwave: 0.25,     // 25% probability in summer
        airPollution: 0.60, // 60% probability in winter
        fog: 0.40,          // 40% probability in winter mornings
        storm: 0.20,        // 20% probability during pre-monsoon
        rainfall: 0.80      // 80% probability during monsoon
    }
};

export default disasterDataset;