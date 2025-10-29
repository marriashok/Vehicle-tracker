// vehicle-tracker-app/src/AnimatedMarker.jsx
import React, { useEffect, useRef } from 'react';
import { Marker, useMap } from 'react-leaflet';
import L from 'leaflet';

/**
 * A custom React-Leaflet component for smooth marker animation.
 */
function AnimatedMarker({ position, icon, duration = 2000 }) {
    const markerRef = useRef(null);
    const map = useMap(); // Access Leaflet map instance

    useEffect(() => {
        if (markerRef.current && position) {
            const marker = markerRef.current;
            const startLatLng = marker.getLatLng();
            const endLatLng = L.latLng(position);
            
            // If it's the initial load, just set the position
            if (startLatLng.lat === 0 && startLatLng.lng === 0) {
                marker.setLatLng(endLatLng);
                // Center map on the first point
                map.panTo(endLatLng, { animate: true, duration: 1 });
                return;
            }

            const startTime = performance.now();

            const animate = (currentTime) => {
                const elapsedTime = currentTime - startTime;
                const progress = Math.min(1, elapsedTime / duration);

                // Linear Interpolation (Lerp)
                const lat = startLatLng.lat + (endLatLng.lat - startLatLng.lat) * progress;
                const lng = startLatLng.lng + (endLatLng.lng - startLatLng.lng) * progress;

                marker.setLatLng([lat, lng]);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    // Ensures the marker is exactly at the final point
                    marker.setLatLng(endLatLng);
                }
            };

            requestAnimationFrame(animate);

            // Pan the map to follow the vehicle
            map.panTo(endLatLng, { animate: true, duration: 1 });
        }
    }, [position, duration, map]);

    // L.latLng([0, 0]) is a safe default position for the Marker component
    return <Marker ref={markerRef} position={position || [0, 0]} icon={icon} />;
}

export default AnimatedMarker;