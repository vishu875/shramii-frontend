import { memo } from "react";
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

function LiveMapView({ order, location, compact = false }: LiveMapProps) {
  const route = routePoints(order.id);
  const markerPosition: LatLngTuple = location ? [location.lat, location.lng] : route.pickup;
  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-800 ${compact ? "h-56" : "h-[22rem]"}`}>
      <MapContainer center={route.pickup} className="h-full w-full" key={order.id} scrollWheelZoom={false} zoom={14}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline pathOptions={{ color: "#2563eb", dashArray: "7 8", weight: 4 }} positions={[route.pickup, route.drop]} />
        <CircleMarker center={route.pickup} pathOptions={{ color: "#059669", fillColor: "#10b981", fillOpacity: 1 }} radius={7}>
          <Popup>Pickup point · {order.pickupAddress}</Popup>
        </CircleMarker>
        <CircleMarker center={route.drop} pathOptions={{ color: "#7c3aed", fillColor: "#8b5cf6", fillOpacity: 1 }} radius={7}>
          <Popup>Drop-off point · {order.dropAddress}</Popup>
        </CircleMarker>
        <Marker icon={agentIcon} position={markerPosition}>
          <Popup>Delivery agent · {order.itemDescription}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

export const LiveMap = memo(LiveMapView);
