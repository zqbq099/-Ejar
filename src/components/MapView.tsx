import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Property, useStore } from '../store/useStore';
import { Star, Home, MapPin } from 'lucide-react';

// Fix Leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

export function MapView() {
  const { properties, setSelectedProperty, searchQuery, locationFilter } = useStore();
  const center: [number, number] = [15.3694, 44.1910]; // Sana'a

  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.city.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesLocation = !locationFilter || 
      p.location.city.includes(locationFilter) || 
      p.location.neighborhood.includes(locationFilter) ||
      p.location.address.includes(locationFilter);

    return matchesSearch && matchesLocation;
  });

  const createCustomIcon = React.useCallback((property: Property) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div class="relative w-12 h-12 rounded-full border-2 ${property.isGolden ? 'border-brand-gold shadow-[0_0_15px_rgba(242,125,38,0.5)]' : 'border-white/20'} overflow-hidden bg-brand-navy">
          <img src="${property.images[0]}" class="w-full h-full object-cover" />
          ${property.isGolden ? '<div class="absolute inset-0 bg-brand-gold/20 flex items-center justify-center"><div class="w-2 h-2 bg-brand-gold rounded-full animate-pulse"></div></div>' : ''}
        </div>
      `,
      iconSize: [48, 48],
      iconAnchor: [24, 48],
    });
  }, []);

  return (
    <div className="h-full w-full bg-brand-navy relative">
      <MapContainer 
        center={center} 
        zoom={13} 
        style={{ height: '100%', width: '100%', background: '#050B18' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {filteredProperties.map(property => (
          <Marker 
            key={property.id} 
            position={[property.location.lat, property.location.lng]}
            icon={createCustomIcon(property)}
          >
            <Popup className="royal-popup">
              <div 
                className="p-2 space-y-2 cursor-pointer"
                onClick={() => setSelectedProperty(property)}
              >
                <div className="relative aspect-video rounded-lg overflow-hidden mb-2">
                  <img src={property.images[0]} className="w-full h-full object-cover" alt="" />
                  {property.isGolden && (
                    <div className="absolute top-2 right-2 gold-gradient px-2 py-0.5 rounded text-[8px] font-black text-brand-navy">ذهبي</div>
                  )}
                </div>
                <h4 className="font-black text-brand-navy text-sm leading-tight">{property.title}</h4>
                <div className="flex justify-between items-center">
                  <p className="text-brand-gold font-black text-xs">{property.price.toLocaleString()} ر.ي</p>
                  <div className="flex items-center gap-1 text-[8px] font-bold text-brand-navy/40">
                    <MapPin className="w-2 h-2" />
                    {property.location.neighborhood}
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Overlay UI */}
      <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-2">
        <div className="bg-brand-navy/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-brand-gold/20 shadow-xl">
          <p className="text-[10px] font-black text-brand-gold uppercase tracking-widest">خريطة العقارات الملكية</p>
          <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">صنعاء، اليمن</p>
        </div>
      </div>
    </div>
  );
}
