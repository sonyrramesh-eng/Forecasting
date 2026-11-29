import { useEffect, useMemo } from 'react';
import L, { type Layer, type PathOptions } from 'leaflet';
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';
import type { DistrictGeoFeature, DistrictGeoJsonCollection } from '../types/api';
import { formatNumber } from '../utils/format';

interface DistrictMapProps {
  geojson: DistrictGeoJsonCollection;
  selectedDistrict: string;
  onSelectDistrict: (districtName: string) => void;
}

function getChoroplethColor(cases: number, maxCases: number): string {
  const ratio = maxCases > 0 ? Math.min(1, Math.max(0, cases / maxCases)) : 0;
  const r = Math.round(12 + ratio * 54);
  const g = Math.round(65 + ratio * 167);
  const b = Math.round(92 + ratio * 153);
  return `rgb(${r}, ${g}, ${b})`;
}

function FitBoundsToGeoJson({ geojson }: { geojson: DistrictGeoJsonCollection }) {
  const map = useMap();

  useEffect(() => {
    if (!geojson.features.length) return;
    try {
      const layer = L.geoJSON(geojson as GeoJSON.GeoJsonObject);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [18, 18] });
      }
    } catch {
      // Fallback view remains centered on Karnataka
    }
  }, [geojson, map]);

  return null;
}

export function DistrictMap({
  geojson,
  selectedDistrict,
  onSelectDistrict,
}: DistrictMapProps) {
  const maxCases = useMemo(() => {
    const vals = geojson.features.map((f) => f.properties?.cases ?? 0);
    return Math.max(1, ...vals);
  }, [geojson]);

  const featureKey = useMemo(
    () =>
      `${selectedDistrict}-${geojson.features
        .map((f) => `${f.properties.DISTRICT}:${f.properties.cases}`)
        .join('|')}`,
    [geojson, selectedDistrict],
  );

  const styleFeature = (feature?: GeoJSON.Feature): PathOptions => {
    const props = (feature as DistrictGeoFeature | undefined)?.properties;
    const cases = props?.cases ?? 0;
    const sourceName = props?.source_district || props?.DISTRICT || '';
    const isSelected =
      Boolean(selectedDistrict) &&
      (sourceName.toUpperCase() === selectedDistrict.toUpperCase() ||
        props?.DISTRICT?.toUpperCase() === selectedDistrict.toUpperCase());

    return {
      fillColor: getChoroplethColor(cases, maxCases),
      fillOpacity: isSelected ? 0.92 : 0.78,
      color: isSelected ? '#42e8f5' : '#5ccde6',
      weight: isSelected ? 2.5 : 1,
      opacity: isSelected ? 1 : 0.75,
    };
  };

  const onEachFeature = (feature: GeoJSON.Feature, layer: Layer) => {
    const props = (feature as DistrictGeoFeature).properties;
    const label = props.DISTRICT || props.source_district;
    const targetName = props.source_district || props.DISTRICT;

    layer.bindTooltip(
      `<div style="font-size:12px;line-height:1.45">
        <div style="font-weight:700;color:#42e8f5;margin-bottom:2px">${label}</div>
        <div>Confirmed cases: <b>${formatNumber(props.cases)}</b></div>
        <div>Suspected: <b>${formatNumber(props.suspected)}</b></div>
        <div>Deaths: <b>${formatNumber(props.deaths)}</b></div>
      </div>`,
      {
        sticky: true,
        className: 'dw-leaflet-tooltip',
      },
    );

    layer.on({
      mouseover: (e) => {
        const target = e.target as L.Path;
        target.setStyle({
          weight: 2.2,
          color: '#42e8f5',
          fillOpacity: 0.92,
        });
      },
      mouseout: (e) => {
        const target = e.target as L.Path;
        target.setStyle(styleFeature(feature));
      },
      click: () => {
        if (targetName) {
          onSelectDistrict(targetName);
        }
      },
    });
  };

  return (
    <div className="relative overflow-hidden rounded-[15px] border border-[rgba(99,183,255,0.18)] bg-[#081225]">
      <div className="h-[460px] w-full sm:h-[520px]" aria-label="Karnataka 31 districts dengue map">
        <MapContainer
          center={[14.9, 76.1]}
          zoom={6}
          minZoom={5}
          maxZoom={10}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
          />
          <GeoJSON
            key={featureKey}
            data={geojson as GeoJSON.GeoJsonObject}
            style={styleFeature}
            onEachFeature={onEachFeature}
          />
          <FitBoundsToGeoJson geojson={geojson} />
        </MapContainer>
      </div>

      {/* Choropleth Legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-xl border border-[rgba(99,183,255,0.22)] bg-[#0d1830]/90 px-3 py-2 text-[11px] text-[#dceaff] backdrop-blur">
        <div className="font-semibold text-[#a9c5e6]">Confirmed Cases</div>
        <div className="mt-1.5 flex items-center gap-2">
          <span>0</span>
          <div
            className="h-2.5 w-28 rounded-full"
            style={{
              background: 'linear-gradient(90deg, rgb(12, 65, 92) 0%, rgb(66, 232, 245) 100%)',
            }}
          />
          <span>{formatNumber(maxCases)}</span>
        </div>
      </div>
    </div>
  );
}
