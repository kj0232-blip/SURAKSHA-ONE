import React, { useEffect, useState, useRef } from 'react';
import { riskMonitoringService, HeatmapPoint } from '../services/RiskMonitoringService';

interface RiskHeatmapProps {
    map: google.maps.Map;
    isVisible: boolean;
    heatmapType: 'all' | 'crime' | 'disaster' | 'crowd';
    onDataUpdate?: (points: HeatmapPoint[]) => void;
}

export const RiskHeatmap: React.FC<RiskHeatmapProps> = ({
    map,
    isVisible,
    heatmapType,
    onDataUpdate
}) => {
    const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const heatmapLayer = useRef<google.maps.visualization.HeatmapLayer | null>(null);
    const crimeLayer = useRef<google.maps.visualization.HeatmapLayer | null>(null);
    const disasterLayer = useRef<google.maps.visualization.HeatmapLayer | null>(null);
    const crowdLayer = useRef<google.maps.visualization.HeatmapLayer | null>(null);

    /**
     * Initialize heatmap layers
     */
    useEffect(() => {
        if (!map || !window.google?.maps?.visualization) return;

        // Initialize different heatmap layers
        const initializeLayer = (gradient: string[]): google.maps.visualization.HeatmapLayer => {
            return new google.maps.visualization.HeatmapLayer({
                data: [],
                map: null, // Initially hidden
                radius: 25,
                opacity: 0.7,
                gradient: gradient
            });
        };

        // Crime heatmap - Red gradient
        crimeLayer.current = initializeLayer([
            'rgba(255, 255, 255, 0)',
            'rgba(255, 165, 0, 0.5)',   // Orange
            'rgba(255, 69, 0, 0.7)',    // Red-Orange
            'rgba(255, 0, 0, 0.8)',     // Red
            'rgba(139, 0, 0, 1)'        // Dark Red
        ]);

        // Disaster heatmap - Purple gradient
        disasterLayer.current = initializeLayer([
            'rgba(255, 255, 255, 0)',
            'rgba(186, 85, 211, 0.5)',  // Medium Orchid
            'rgba(138, 43, 226, 0.7)',  // Blue Violet
            'rgba(75, 0, 130, 0.8)',    // Indigo
            'rgba(72, 61, 139, 1)'      // Dark Slate Blue
        ]);

        // Crowd density heatmap - Blue gradient
        crowdLayer.current = initializeLayer([
            'rgba(255, 255, 255, 0)',
            'rgba(173, 216, 230, 0.5)',  // Light Blue
            'rgba(100, 149, 237, 0.7)',  // Cornflower Blue
            'rgba(0, 100, 200, 0.8)',    // Strong Blue
            'rgba(0, 0, 139, 1)'         // Dark Blue
        ]);

        // Combined heatmap - Multi-color gradient
        heatmapLayer.current = initializeLayer([
            'rgba(255, 255, 255, 0)',
            'rgba(0, 255, 0, 0.4)',      // Green (Safe)
            'rgba(255, 255, 0, 0.6)',    // Yellow (Caution)
            'rgba(255, 165, 0, 0.8)',    // Orange (Warning)
            'rgba(255, 0, 0, 1)'         // Red (Danger)
        ]);

        return () => {
            // Cleanup layers
            [heatmapLayer, crimeLayer, disasterLayer, crowdLayer].forEach(layer => {
                if (layer.current) {
                    layer.current.setMap(null);
                }
            });
        };
    }, [map]);

    /**
     * Load heatmap data from risk monitoring service
     */
    const loadHeatmapData = async () => {
        if (!map) return;

        setIsLoading(true);
        try {
            const bounds = map.getBounds();
            if (!bounds) {
                setIsLoading(false);
                return;
            }

            const mapBounds = {
                north: bounds.getNorthEast().lat(),
                south: bounds.getSouthWest().lat(),
                east: bounds.getNorthEast().lng(),
                west: bounds.getSouthWest().lng()
            };

            const points = await riskMonitoringService.generateRiskHeatmap(mapBounds);
            setHeatmapData(points);
            onDataUpdate?.(points);

            console.log(`📊 Loaded ${points.length} heatmap points`);
        } catch (error) {
            console.error('Failed to load heatmap data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Update heatmap visualization based on current settings
     */
    useEffect(() => {
        if (!heatmapData.length || !map) return;

        // Hide all layers first
        heatmapLayer.current?.setMap(null);
        crimeLayer.current?.setMap(null);
        disasterLayer.current?.setMap(null);
        crowdLayer.current?.setMap(null);

        if (!isVisible) return;

        // Filter data based on type
        const filterData = (type: string) => {
            return heatmapData
                .filter(point => type === 'all' || point.type === type)
                .map(point => new google.maps.LatLng(point.lat, point.lng));
        };

        // Create weighted points for heatmap
        const createWeightedData = (points: HeatmapPoint[]) => {
            return points.map(point => ({
                location: new google.maps.LatLng(point.lat, point.lng),
                weight: point.weight
            }));
        };

        switch (heatmapType) {
            case 'all':
                if (heatmapLayer.current) {
                    heatmapLayer.current.setData(createWeightedData(heatmapData));
                    heatmapLayer.current.setMap(map);
                }
                break;

            case 'crime':
                if (crimeLayer.current) {
                    const crimeData = heatmapData.filter(p => p.type === 'crime');
                    crimeLayer.current.setData(createWeightedData(crimeData));
                    crimeLayer.current.setMap(map);
                }
                break;

            case 'disaster':
                if (disasterLayer.current) {
                    const disasterData = heatmapData.filter(p => p.type === 'disaster');
                    disasterLayer.current.setData(createWeightedData(disasterData));
                    disasterLayer.current.setMap(map);
                }
                break;

            case 'crowd':
                if (crowdLayer.current) {
                    const crowdData = heatmapData.filter(p => p.type === 'crowd');
                    crowdLayer.current.setData(createWeightedData(crowdData));
                    crowdLayer.current.setMap(map);
                }
                break;
        }
    }, [heatmapData, heatmapType, isVisible, map]);

    /**
     * Load data when map bounds change or component mounts
     */
    useEffect(() => {
        if (!map) return;

        loadHeatmapData();

        // Reload data when map bounds change
        const boundsChangedListener = map.addListener('bounds_changed', () => {
            setTimeout(loadHeatmapData, 1000); // Debounce
        });

        return () => {
            google.maps.event.removeListener(boundsChangedListener);
        };
    }, [map]);

    // This component doesn't render anything visible - it manages Google Maps layers
    return null;
};

// Heatmap control component for UI
interface HeatmapControlsProps {
    isVisible: boolean;
    heatmapType: 'all' | 'crime' | 'disaster' | 'crowd';
    onVisibilityChange: (visible: boolean) => void;
    onTypeChange: (type: 'all' | 'crime' | 'disaster' | 'crowd') => void;
    dataCount?: number;
    isLoading?: boolean;
}

export const HeatmapControls: React.FC<HeatmapControlsProps> = ({
    isVisible,
    heatmapType,
    onVisibilityChange,
    onTypeChange,
    dataCount = 0,
    isLoading = false
}) => {
    const heatmapTypes = [
        { id: 'all', label: 'All Risks', icon: '🗺️', color: 'bg-gradient-to-r from-green-400 to-red-500' },
        { id: 'crime', label: 'Crime Risk', icon: '🚔', color: 'bg-red-500' },
        { id: 'disaster', label: 'Disaster Risk', icon: '🌪️', color: 'bg-purple-500' },
        { id: 'crowd', label: 'Crowd Density', icon: '👥', color: 'bg-blue-500' }
    ] as const;

    return (
        <div className="bg-white rounded-lg shadow-lg p-4 max-w-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    📊 Risk Heatmap
                    {isLoading && <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>}
                </h3>
                <button
                    onClick={() => onVisibilityChange(!isVisible)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${isVisible
                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                >
                    {isVisible ? 'Hide' : 'Show'}
                </button>
            </div>

            {isVisible && (
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        {heatmapTypes.map((type) => (
                            <button
                                key={type.id}
                                onClick={() => onTypeChange(type.id)}
                                className={`p-2 rounded-lg text-xs font-medium transition-all duration-200 ${heatmapType === type.id
                                        ? `${type.color} text-white shadow-md transform scale-105`
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <div className="flex flex-col items-center gap-1">
                                    <span className="text-sm">{type.icon}</span>
                                    <span>{type.label}</span>
                                </div>
                            </button>
                        ))}
                    </div>

                    <div className="pt-2 border-t border-gray-200">
                        <div className="flex items-center justify-between text-xs text-gray-600">
                            <span>Data Points:</span>
                            <span className="font-semibold">{dataCount.toLocaleString()}</span>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="space-y-2">
                        <h4 className="text-xs font-medium text-gray-700">Risk Levels:</h4>
                        <div className="space-y-1">
                            {[
                                { color: 'bg-green-400', label: 'Low Risk', level: '0-25%' },
                                { color: 'bg-yellow-400', label: 'Medium Risk', level: '25-50%' },
                                { color: 'bg-orange-400', label: 'High Risk', level: '50-75%' },
                                { color: 'bg-red-500', label: 'Critical Risk', level: '75-100%' }
                            ].map((item, index) => (
                                <div key={index} className="flex items-center gap-2 text-xs">
                                    <div className={`w-3 h-3 rounded ${item.color}`}></div>
                                    <span className="text-gray-700">{item.label}</span>
                                    <span className="text-gray-500 ml-auto">{item.level}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RiskHeatmap;