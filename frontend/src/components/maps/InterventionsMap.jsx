import { useEffect } from "react";
import { latLng } from "leaflet";

import {
  Circle,
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function CadrageRecherche({ position, rayon }) {
  const map = useMap();

  const longitude = position.coordinates[0];
  const latitude = position.coordinates[1];

  useEffect(() => {
    const centre = latLng(latitude, longitude);

    const limites = centre.toBounds(rayon * 2000);

    map.fitBounds(limites, {
      padding: [20, 20],
      maxZoom: 15,
      animate: false,
    });
  }, [latitude, longitude, rayon, map]);

  return null;
}

export default function InterventionsMap({
  position,
  rayon,
  interventions,
}) {
  const centre = [
    position.coordinates[1],
    position.coordinates[0],
  ];

  // Plusieurs demandes peuvent partager exactement le même emplacement.
  const groupesParPosition = new Map();

  interventions.forEach((intervention, index) => {
    const [longitude, latitude] = intervention.localisation.coordinates;
    const cle = `${longitude},${latitude}`;

    if (!groupesParPosition.has(cle)) {
      groupesParPosition.set(cle, {
        centre: [latitude, longitude],
        demandes: [],
      });
    }

    groupesParPosition.get(cle).demandes.push({
      ...intervention,
      numero: index + 1,
    });
  });

  const groupes = Array.from(groupesParPosition.entries());

  return (
    <div>
      <div className="relative z-0 overflow-hidden rounded-lg border border-slate-300">
        <MapContainer
          center={centre}
          zoom={13}
          scrollWheelZoom={false}
          className="h-96 w-full"
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            maxZoom={19}
          />

          <CadrageRecherche position={position} rayon={rayon} />

          <Circle
            center={centre}
            radius={rayon * 1000}
            pathOptions={{
              color: "#6366f1",
              weight: 1,
              dashArray: "6,6",
              fillColor: "#6366f1",
              fillOpacity: 0.04,
            }}
          />

          <CircleMarker
            center={centre}
            radius={7}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#0f172a",
              fillOpacity: 1,
            }}
          >
            <Popup>Votre position enregistrée</Popup>
          </CircleMarker>

          {groupes.map(([cle, groupe]) => (
            <CircleMarker
              key={cle}
              center={groupe.centre}
              radius={10}
              pathOptions={{
                color: "#4338ca",
                fillColor: "#6366f1",
                fillOpacity: 0.9,
              }}
            >
              <Tooltip permanent direction="top">
                {groupe.demandes
                  .map((demande) => demande.numero)
                  .join(", ")}
              </Tooltip>

              <Popup>
                <ul className="space-y-3">
                  {groupe.demandes.map((demande) => (
                    <li key={demande._id}>
                      <strong>
                        {demande.numero}. {demande.titre}
                      </strong>

                      <div>{demande.nomSite}</div>

                      <div>
                        {demande.distanceKm.toFixed(2)} km
                      </div>
                    </li>
                  ))}
                </ul>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        Point sombre : votre position. Points indigo : interventions.
        Les numéros correspondent à la liste. Plusieurs demandes au même
        endroit partagent un point.
      </p>
    </div>
  );
}