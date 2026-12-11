import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMapEvents,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function SelectionPosition({ value, onChange, disabled }) {
  useMapEvents({
    click(event) {
      if (disabled) return;

      const position = event.latlng.wrap();

      onChange({
        type: "Point",
        coordinates: [position.lng, position.lat],
      });
    },
  });

  if (!value) return null;

  return (
    <CircleMarker
      center={[value.coordinates[1], value.coordinates[0]]}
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
  return (
    <div className="space-y-2">
      <div className="relative z-0 overflow-hidden rounded-lg border border-slate-300">
        <MapContainer
          center={[33.5731, -7.5898]}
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

      <p className="text-sm text-slate-500">
        {value
          ? `Latitude : ${value.coordinates[1].toFixed(5)} · Longitude : ${value.coordinates[0].toFixed(5)}`
          : "Cliquez sur la carte pour positionner votre site."}
      </p>
    </div>
  );
}