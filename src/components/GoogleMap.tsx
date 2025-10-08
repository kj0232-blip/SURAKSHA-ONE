import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Loader2, Navigation, MapPin } from 'lucide-react';
import { RiskHeatmap, HeatmapControls } from './RiskHeatmap';
import { HeatmapPoint } from '../services/RiskMonitoringService';

declare global {
    interface Window {
        google: any;
        initMap: () => void;
    }
}

interface GoogleMapProps {
    center?: { lat: number; lng: number };
    zoom?: number;
    className?: string;
    enableLiveLocation?: boolean;
    enableRiskMonitoring?: boolean;
    onLocationUpdate?: (location: { lat: number; lng: number }) => void;
}

const GoogleMap: React.FC<GoogleMapProps> = ({
    center = { lat: 28.6139, lng: 77.2090 }, // Default to Delhi, India
    zoom = 12,
    className = "w-full h-full",
    enableLiveLocation = true,
    enableRiskMonitoring = true,
    onLocationUpdate
}) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const userMarkerRef = useRef<any>(null);
    const watchIdRef = useRef<number | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [map, setMap] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isTracking, setIsTracking] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    // Heatmap states
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [heatmapType, setHeatmapType] = useState<'all' | 'crime' | 'disaster' | 'crowd'>('all');
    const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
    const [isHeatmapLoading, setIsHeatmapLoading] = useState(false);

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    useEffect(() => {
        if (!apiKey) {
            setError('Google Maps API key not found. Please add VITE_GOOGLE_MAPS_API_KEY to your .env.local file.');
            return;
        }

        // Check if Google Maps is already loaded
        if (window.google && window.google.maps) {
            setIsLoaded(true);
            return;
        }

        // Load Google Maps API
        const loadGoogleMaps = () => {
            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,visualization&callback=initMap`;
            script.async = true;
            script.defer = true;

            window.initMap = () => {
                setIsLoaded(true);
            };

            script.onerror = () => {
                setError('Failed to load Google Maps API. Please check your API key and network connection.');
            };

            document.head.appendChild(script);
        };

        loadGoogleMaps();
    }, [apiKey]);

    useEffect(() => {
        if (isLoaded && mapRef.current && !map) {
            try {
                const mapInstance = new window.google.maps.Map(mapRef.current, {
                    center,
                    zoom,
                    mapTypeControl: true,
                    streetViewControl: true,
                    fullscreenControl: true,
                    zoomControl: true,
                    gestureHandling: 'cooperative',
                    styles: [
                        {
                            featureType: 'poi',
                            elementType: 'labels',
                            stylers: [{ visibility: 'off' }]
                        }
                    ]
                });

                // Add safety zone markers
                const safetyZones = [
                    { lat: 28.6139, lng: 77.2090, title: 'Connaught Place - Safe Zone', type: 'safe' },
                    { lat: 28.5244, lng: 77.1855, title: 'India Gate Area - Tourist Zone', type: 'tourist' },
                    { lat: 28.6562, lng: 77.2410, title: 'Red Fort - Historical Site', type: 'tourist' }
                ];

                safetyZones.forEach((zone) => {
                    const marker = new window.google.maps.Marker({
                        position: { lat: zone.lat, lng: zone.lng },
                        map: mapInstance,
                        title: zone.title,
                        icon: {
                            url: zone.type === 'safe'
                                ? 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" fill="#10b981" stroke="white" stroke-width="2"/>
                    <path d="M9 12l2 2 4-4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                `)
                                : 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" fill="#3b82f6" stroke="white" stroke-width="2"/>
                    <path d="M12 6v6l4 2" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                `),
                            scaledSize: new window.google.maps.Size(24, 24)
                        }
                    });

                    // Add info window
                    const infoWindow = new window.google.maps.InfoWindow({
                        content: `
              <div style="font-family: system-ui, sans-serif; padding: 8px;">
                <h3 style="margin: 0 0 4px 0; font-weight: 600;">${zone.title}</h3>
                <p style="margin: 0; color: #666; font-size: 14px;">
                  ${zone.type === 'safe' ? 'Verified safe zone with 24/7 monitoring' : 'Popular tourist destination'}
                </p>
              </div>
            `
                    });

                    marker.addListener('click', () => {
                        infoWindow.open(mapInstance, marker);
                    });
                });

                setMap(mapInstance);
            } catch (err) {
                setError('Failed to initialize Google Maps. Please check your API key.');
                console.error('Google Maps initialization error:', err);
            }
        }
    }, [isLoaded, center, zoom, map]);

    // Geolocation functions
    const getCurrentLocation = useCallback(() => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by this browser.');
            return;
        }

        setLocationError(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const newLocation = { lat: latitude, lng: longitude };
                setUserLocation(newLocation);
                onLocationUpdate?.(newLocation);

                // Center map on user location
                if (map) {
                    map.setCenter(newLocation);
                    map.setZoom(15);
                }
            },
            (error) => {
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        setLocationError('Location access denied. Please enable location permissions.');
                        break;
                    case error.POSITION_UNAVAILABLE:
                        setLocationError('Location information is unavailable.');
                        break;
                    case error.TIMEOUT:
                        setLocationError('Location request timed out.');
                        break;
                    default:
                        setLocationError('An unknown error occurred while retrieving location.');
                        break;
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutes
            }
        );
    }, [map, onLocationUpdate]);

    const startLocationTracking = useCallback(() => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by this browser.');
            return;
        }

        setIsTracking(true);
        setLocationError(null);

        watchIdRef.current = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const newLocation = { lat: latitude, lng: longitude };
                setUserLocation(newLocation);
                onLocationUpdate?.(newLocation);
            },
            (error) => {
                setLocationError(`Tracking error: ${error.message}`);
                setIsTracking(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000 // 1 minute
            }
        );
    }, [onLocationUpdate]);

    const stopLocationTracking = useCallback(() => {
        if (watchIdRef.current) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        setIsTracking(false);
    }, []);

    // Update user marker when location changes
    useEffect(() => {
        if (map && userLocation && window.google) {
            // Remove existing marker
            if (userMarkerRef.current) {
                userMarkerRef.current.setMap(null);
            }

            // Create new marker
            userMarkerRef.current = new window.google.maps.Marker({
                position: userLocation,
                map: map,
                title: 'Your Location',
                icon: {
                    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="8" fill="#ef4444" stroke="white" stroke-width="3"/>
              <circle cx="12" cy="12" r="3" fill="white"/>
            </svg>
          `),
                    scaledSize: new window.google.maps.Size(24, 24),
                    anchor: new window.google.maps.Point(12, 12)
                },
                animation: window.google.maps.Animation.DROP
            });

            // Add accuracy circle if available
            if ('geolocation' in navigator) {
                navigator.geolocation.getCurrentPosition((position) => {
                    if (position.coords.accuracy) {
                        const accuracyCircle = new window.google.maps.Circle({
                            strokeColor: '#ef4444',
                            strokeOpacity: 0.3,
                            strokeWeight: 1,
                            fillColor: '#ef4444',
                            fillOpacity: 0.1,
                            map: map,
                            center: userLocation,
                            radius: position.coords.accuracy
                        });

                        // Store reference for cleanup
                        (userMarkerRef.current as any).accuracyCircle = accuracyCircle;
                    }
                });
            }
        }

        return () => {
            if (userMarkerRef.current) {
                if ((userMarkerRef.current as any).accuracyCircle) {
                    (userMarkerRef.current as any).accuracyCircle.setMap(null);
                }
                userMarkerRef.current.setMap(null);
            }
        };
    }, [map, userLocation]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopLocationTracking();
        };
    }, [stopLocationTracking]);

    // Auto-get location on mount if enabled
    useEffect(() => {
        if (enableLiveLocation && isLoaded && !userLocation) {
            getCurrentLocation();
        }
    }, [enableLiveLocation, isLoaded, userLocation, getCurrentLocation]);

    // Handle heatmap data updates
    const handleHeatmapDataUpdate = useCallback((data: HeatmapPoint[]) => {
        setHeatmapData(data);
        setIsHeatmapLoading(false);
    }, []);

    // Handle heatmap loading state
    const handleHeatmapLoadingChange = useCallback((loading: boolean) => {
        setIsHeatmapLoading(loading);
    }, []);

    if (error) {
        return (
            <div className={`flex items-center justify-center bg-red-50 border border-red-200 rounded-lg ${className}`}>
                <div className="text-center p-4">
                    <div className="text-red-600 font-medium mb-2">Map Error</div>
                    <div className="text-red-500 text-sm">{error}</div>
                </div>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className={`flex items-center justify-center bg-muted rounded-lg ${className}`}>
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Loading Google Maps...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={className}>
            {/* Only the map */}
            <div ref={mapRef} className="w-full h-full rounded-lg" />
        </div>
    );
}

export default GoogleMap;