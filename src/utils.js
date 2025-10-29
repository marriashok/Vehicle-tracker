// vehicle-tracker-app/src/utils.js

/**
 * Calculates a simplified planar distance between two lat/lon points in Kilometers.
 * (Note: For a real app, a proper Haversine formula library like 'geolib' is required.)
 */
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    // Simplified planar approximation: ~111.32 km per degree of longitude at the equator.
    return Math.sqrt(dLat * dLat + dLon * dLon) * 111.32;
}

/**
 * Calculates the speed (Km/h) between the current and previous route point.
 */
export function calculateSpeedKmH(currentIndex, routeData) {
    if (currentIndex === 0 || routeData.length <= 1 || currentIndex >= routeData.length) return '0.00';

    const currPoint = routeData[currentIndex];
    const prevPoint = routeData[currentIndex - 1];

    if (!prevPoint || !currPoint) return '0.00';

    const distanceKm = calculateDistanceKm(
        prevPoint.lat, prevPoint.lng,
        currPoint.lat, currPoint.lng
    );

    // Calculate time difference in hours
    const timeDeltaMs = new Date(currPoint.timestamp).getTime() - new Date(prevPoint.timestamp).getTime();
    const timeDeltaHours = timeDeltaMs / (1000 * 60 * 60);

    if (timeDeltaHours <= 0) return 'N/A';

    const speed = distanceKm / timeDeltaHours; // Speed = Distance / Time
    return speed.toFixed(2);
}