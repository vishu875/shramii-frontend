import { memo, useMemo } from "react";
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer } from "react-leaflet";
import { divIcon, type LatLngTuple } from "leaflet";
import type { LocationPoint } from "./useLiveTracking";
import type { Order } from "../../types/order";

const agentIcon = divIcon({
  className: "",
  html: '<span class="agent-map-pin" aria-hidden="true"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const defaultPoint: LatLngTuple = [28.6139, 77.209];
const routeStyle = { color: "#2563eb", dashArray: "7 8", weight: 4 };
const pickupStyle = { color: "#059669", fillColor: "#10b981", fillOpacity: 1 };
const dropStyle = { color: "#7c3aed", fillColor: "#8b5cf6", fillOpacity: 1 };

export function routePoints(orderId: string): { pickup: LatLngTuple; drop: LatLngTuple } {
  const offset = [...orderId].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 25;
  const pickup: LatLngTuple = [defaultPoint[0] + offset * 0.0002, defaultPoint[1]];
  return { pickup, drop: [pickup[0] + 0.012, pickup[1] + 0.018] };
}

interface LiveMapProps {
  order: Order;
  location: LocationPoint | null;
  compact?: boolean;
}

const AgentLocationMarker = memo(function AgentLocationMarker({
  location,
  description,
  fallback,
}: {
  location: LocationPoint | null;
  description: string;
  fallback: LatLngTuple;
}) {
  const position: LatLngTuple = location ? [location.lat, location.lng] : fallback;
  return (
    <Marker icon={agentIcon} position={position}>
      <Popup>Delivery agent · {description}</Popup>
    </Marker>
  );
});

const BaseMapTiles = memo(function BaseMapTiles() {
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  );
});

const StaticRouteLayers = memo(function StaticRouteLayers({
  pickup,
  drop,
  positions,
  pickupAddress,
  dropAddress,
}: {
  pickup: LatLngTuple;
  drop: LatLngTuple;
  positions: LatLngTuple[];
  pickupAddress: string;
  dropAddress: string;
}) {
  return (
    <>
      <Polyline pathOptions={routeStyle} positions={positions} />
      <CircleMarker center={pickup} pathOptions={pickupStyle} radius={7}>
        <Popup>Pickup point · {pickupAddress}</Popup>
      </CircleMarker>
      <CircleMarker center={drop} pathOptions={dropStyle} radius={7}>
        <Popup>Drop-off point · {dropAddress}</Popup>
      </CircleMarker>
    </>
  );
});

function LiveMapView({ order, location, compact = false }: LiveMapProps) {
  const route = useMemo(() => routePoints(order.id), [order.id]);
  const routeCoordinates = useMemo(() => [route.pickup, route.drop], [route]);
  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-800 ${compact ? "h-56" : "h-[22rem]"}`}>
      <MapContainer center={route.pickup} className="h-full w-full" key={order.id} scrollWheelZoom={false} zoom={14}>
        <BaseMapTiles />
        <StaticRouteLayers
          drop={route.drop}
          dropAddress={order.dropAddress}
          pickup={route.pickup}
          pickupAddress={order.pickupAddress}
          positions={routeCoordinates}
        />
        <AgentLocationMarker description={order.itemDescription} fallback={route.pickup} location={location} />
      </MapContainer>
    </div>
  );
}

export const LiveMap = memo(LiveMapView);
