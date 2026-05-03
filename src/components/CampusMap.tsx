import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { UTD_BUILDINGS, Building, BuildingCategory } from '../types';

interface CampusMapProps {
  onSelectSpot: (buildingId: string) => void;
}

const UTD_CENTER: [number, number] = [32.9857, -96.7501];

const CATEGORY_COLORS: Record<BuildingCategory, string> = {
  library:     '#154734',
  academic:    '#2563eb',
  engineering: '#7c3aed',
  student:     '#E87500',
};

const CATEGORY_LABELS: Record<BuildingCategory, string> = {
  library:     'Library',
  academic:    'Academic',
  engineering: 'Engineering',
  student:     'Student Life',
};

function hexShade(hex: string, amount: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const clamp = (v: number) => Math.min(255, Math.max(0, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 0xff) + amount);
  const b = clamp((n & 0xff) + amount);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function makePinIcon(category: BuildingCategory, available: boolean): L.DivIcon {
  const fill = available ? CATEGORY_COLORS[category] : '#9ca3af';
  const stroke = available ? hexShade(CATEGORY_COLORS[category], -30) : '#6b7280';
  const innerDot = available
    ? `<circle cx="14" cy="13" r="3.5" fill="${fill}"/>`
    : `<line x1="11" y1="10" x2="17" y2="16" stroke="${fill}" stroke-width="2.5" stroke-linecap="round"/>
       <line x1="17" y1="10" x2="11" y2="16" stroke="${fill}" stroke-width="2.5" stroke-linecap="round"/>`;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 42" width="28" height="42">
      <path d="M14 1C7 1 1 7 1 14c0 9.5 13 26.5 13 26.5S27 23.5 27 14C27 7 21 1 14 1z"
            fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="14" cy="13" r="6" fill="white" opacity="0.95"/>
      ${innerDot}
    </svg>`;

  return L.divIcon({
    className: '',
    html: svg,
    iconSize: [28, 42],
    iconAnchor: [14, 42],
    popupAnchor: [0, -46],
  });
}

export default function CampusMap({ onSelectSpot }: CampusMapProps) {
  return (
    <div style={{ position: 'relative', height: 520, borderRadius: 24, overflow: 'hidden', border: '1px solid #f3f4f6', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <MapContainer
        center={UTD_CENTER}
        zoom={16}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {UTD_BUILDINGS.map((b: Building) => {
          const available = b.spotsAvailable > 0;
          const color = CATEGORY_COLORS[b.category];
          const pct = Math.round((b.spotsAvailable / b.totalSpots) * 100);

          return (
            <Marker
              key={b.id}
              position={b.coords}
              icon={makePinIcon(b.category, available)}
            >
              <Popup minWidth={220} maxWidth={260} closeButton={false}>
                <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', padding: '2px 0' }}>

                  {/* Header row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{
                      fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
                      letterSpacing: '0.06em', padding: '2px 8px', borderRadius: 20,
                      background: `${color}1a`, color,
                    }}>
                      {CATEGORY_LABELS[b.category]}
                    </span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: available ? '#059669' : '#ef4444' }}>
                      {available ? `${b.spotsAvailable} open` : 'Full'}
                    </span>
                  </div>

                  {/* Building name */}
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 2px', lineHeight: 1.3 }}>
                    {b.name}
                  </p>
                  <p style={{ fontSize: 11, color: '#9ca3af', margin: '0 0 10px' }}>
                    {b.shortName} · UT Dallas
                  </p>

                  {/* Occupancy bar */}
                  <div style={{ background: '#f3f4f6', borderRadius: 6, height: 5, overflow: 'hidden', marginBottom: 4 }}>
                    <div style={{
                      height: '100%', borderRadius: 6,
                      width: `${pct}%`,
                      background: pct > 50 ? '#154734' : pct > 20 ? '#E87500' : '#ef4444',
                      transition: 'width 0.4s ease',
                    }} />
                  </div>
                  <p style={{ fontSize: 11, color: '#9ca3af', margin: '0 0 12px', textAlign: 'right' }}>
                    {b.spotsAvailable} / {b.totalSpots} spots available
                  </p>

                  {/* CTA button */}
                  <button
                    disabled={!available}
                    onClick={() => onSelectSpot(b.id)}
                    style={{
                      display: 'block', width: '100%',
                      padding: '9px 0', borderRadius: 10, border: 'none',
                      fontSize: 12, fontWeight: 700, letterSpacing: '0.02em',
                      cursor: available ? 'pointer' : 'not-allowed',
                      background: available ? '#E87500' : '#e5e7eb',
                      color: available ? '#fff' : '#9ca3af',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => { if (available) (e.currentTarget as HTMLButtonElement).style.background = '#C66500'; }}
                    onMouseLeave={e => { if (available) (e.currentTarget as HTMLButtonElement).style.background = '#E87500'; }}
                  >
                    {available ? 'Select for Reservation' : 'No Spots Available'}
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 24, left: 16, zIndex: 1000,
        background: 'rgba(255,255,255,0.96)', borderRadius: 14,
        padding: '10px 14px', boxShadow: '0 2px 12px rgba(0,0,0,0.12)',
        backdropFilter: 'blur(8px)', pointerEvents: 'none',
      }}>
        <p style={{ fontSize: 9, fontWeight: 800, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 7px' }}>
          Building Type
        </p>
        {(Object.keys(CATEGORY_COLORS) as BuildingCategory[]).map(cat => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: CATEGORY_COLORS[cat], flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: '#374151', fontWeight: 500 }}>{CATEGORY_LABELS[cat]}</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid #f3f4f6', marginTop: 6, paddingTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 9, height: 9, borderRadius: '50%', background: '#9ca3af', flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500 }}>Full / Closed</span>
        </div>
      </div>
    </div>
  );
}
