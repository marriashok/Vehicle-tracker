import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// 🚗 Vehicle icon
const vehicleIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/3448/3448339.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -35],
});

// 🗺️ Auto-center map on vehicle
function RecenterMap({ position }) {
  const map = useMap();
  useEffect(() => {
    map.setView(position, map.getZoom(), { animate: true });
  }, [position, map]);
  return null;
}

export default function VehicleMap() {
  const [position, setPosition] = useState([21.1458, 79.0882]); // Nagpur - center of India
  const [path, setPath] = useState([[21.1458, 79.0882]]);
  const [speed, setSpeed] = useState(0);
  const [timestamp, setTimestamp] = useState("");
  const [minSpeed, setMinSpeed] = useState(null);
  const [maxSpeed, setMaxSpeed] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const intervalRef = useRef(null);
  const directionRef = useRef({ latStep: 0.05, lngStep: 0.05 }); // Initial straight direction

  // 🕒 Update time
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
      setTimestamp(now);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 🚗 Move in straight smooth direction
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setPosition((prev) => {
          let [lat, lng] = prev;
          const { latStep, lngStep } = directionRef.current;

          // Update position in straight direction
          let newLat = lat + latStep;
          let newLng = lng + lngStep;

          // Bounce back if vehicle hits India bounds
          if (newLat < 8 || newLat > 37) {
            directionRef.current.latStep = -latStep;
            newLat = lat + directionRef.current.latStep;
          }
          if (newLng < 68 || newLng > 97) {
            directionRef.current.lngStep = -lngStep;
            newLng = lng + directionRef.current.lngStep;
          }

          const newPos = [newLat, newLng];
          setPath((p) => [...p, newPos]);

          // Random speed between 40–100 km/h
          const newSpeed = parseFloat((Math.random() * 60 + 40).toFixed(1));
          setSpeed(newSpeed);

          // Update min/max speed
          setMinSpeed((prevMin) => (prevMin === null ? newSpeed : Math.min(prevMin, newSpeed)));
          setMaxSpeed((prevMax) => (prevMax === null ? newSpeed : Math.max(prevMax, newSpeed)));

          return newPos;
        });
      }, 2000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying]);

  // 🔁 Reset
  const handleReset = () => {
    setIsPlaying(false);
    setPosition([21.1458, 79.0882]);
    setPath([[21.1458, 79.0882]]);
    setSpeed(0);
    setMinSpeed(null);
    setMaxSpeed(null);
    directionRef.current = { latStep: 0.05, lngStep: 0.05 };
  };

  return (
    <div className="h-screen w-screen relative">
      <h1 className="text-center font-bold text-xl py-2 bg-white shadow-md">
        🚗 Vehicle Tracker (Straight Route Across India)
      </h1>

      <MapContainer
        center={position}
        zoom={5}
        style={{ height: "90%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 🟥 Clean Straight Path */}
        <Polyline positions={path} pathOptions={{ color: "red", weight: 4 }} />

        {/* 🚘 Vehicle Marker */}
        <Marker position={position} icon={vehicleIcon}>
          <Popup>
            <b>Vehicle Tracker</b><br />
            📍 Lat: {position[0].toFixed(3)}, Lng: {position[1].toFixed(3)}<br />
            ⚡ Speed: {speed} km/h<br />
            🕒 Time: {timestamp}<br />
            🟢 Min Speed: {minSpeed ?? "--"} km/h<br />
            🔴 Max Speed: {maxSpeed ?? "--"} km/h
          </Popup>
        </Marker>

        <RecenterMap position={position} />
      </MapContainer>

      {/* 🎮 Controls */}
      <div className="absolute top-16 right-6 bg-white p-4 rounded-lg shadow-lg z-[1000] w-64">
        <h2 className="font-semibold text-lg mb-2 text-center">Vehicle Control</h2>
        <p className="text-sm text-gray-700 mb-1">⚡ Speed: <b>{speed} km/h</b></p>
        <p className="text-sm text-gray-700 mb-1">🕒 Time: <b>{timestamp}</b></p>
        <p className="text-sm text-gray-700 mb-1">🟢 Min: <b>{minSpeed ?? "--"} km/h</b></p>
        <p className="text-sm text-gray-700 mb-3">🔴 Max: <b>{maxSpeed ?? "--"} km/h</b></p>

        <div className="flex flex-col gap-2 justify-center">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className={`px-4 py-2 text-white rounded font-semibold ${
              isPlaying ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"
            }`}
          >
            {isPlaying ? "Pause" : "Start"}
          </button>

          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded hover:bg-gray-300"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
