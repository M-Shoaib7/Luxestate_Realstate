'use client';
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import Link from 'next/link';
import { Property } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet default icon
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const goldIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

const blueIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

export default function PropertiesMapView({ properties }: { properties: Property[] }) {
  return (
    <MapContainer
      center={[30.3753, 69.3451]}
      zoom={6}
      style={{ height: '100%', width: '100%', background: '#0A0F1E' }}
      className="rounded-2xl"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {properties.map(p => (
        <Marker key={p.id}
          position={[p.location.coordinates.lat, p.location.coordinates.lng]}
          icon={p.isFeatured ? goldIcon : blueIcon}
        >
          <Popup>
            <div className="min-w-[200px]">
              <p className="font-semibold text-sm mb-1 line-clamp-2">{p.title}</p>
              <p className="text-[#C9A84C] font-bold mb-1">{formatPrice(p.price)}</p>
              <p className="text-gray-500 text-xs mb-2">{p.location.area}, {p.location.city}</p>
              <a href={`/properties/${p.id}`} className="text-blue-500 text-xs hover:underline">View Details →</a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
