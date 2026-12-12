import { useEffect } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMapEvents,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function SelectionPosition({ value, onChange, disabled }) {
  const map = useMapEvents({
    click(event) {
      if (disabled) return;

      const position = event.latlng.wrap();

      onChange({
        type: "Point",
        coordinates: [position.lng, position.lat],
      });
    },
  });

  const longitude = value?.coordinates?.[0];
  const latitude = value?.coordinates?.[1];

  useEffect(() => {
    if (longitude === undefined || latitude === undefined) return;

    map.panTo([latitude, longitude], {
      animate: false,
    });
  }, [latitude, longitude, map]);

  if (longitude === undefined || latitude === undefined) {
    return null;
  }

  return (
    <CircleMarker
      center={[latitude, longitude]}
      radius={9}
      pathOptions={{
        color: "#4338ca",
        fillColor: "#6366f1",
        fillOpacity: 0.8,
      }}
    />
  );
}

export default function PositionPicker({
  value,
  onChange,
  disabled = false,
}) {
  const centre = value
    ? [value.coordinates[1], value.coordinates[0]]
    : [33.5731, -7.5898];

  return (
    <div>
      <div className="relative z-0 overflow-hidden rounded-lg border border-slate-300">
        <MapContainer
          center={centre}
          zoom={13}
          scrollWheelZoom={false}
          className="h-80 w-full"
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            maxZoom={19}
          />

          <SelectionPosition
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        </MapContainer>
      </div>

      {value ? (
        <p className="mt-3 text-xs text-slate-500">
          Latitude : {value.coordinates[1].toFixed(5)}
          {" · "}
          Longitude : {value.coordinates[0].toFixed(5)}
        </p>
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          Cliquez sur la carte pour sélectionner une position.
        </p>
      )}
    </div>
  );
}