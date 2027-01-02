import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, HelpCircle, List, Plus, RefreshCw, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { WardFilterControl } from '@/components/common/WardFilterControl';
import { usePinOor } from '@/lib/PinOorContext';
import { createClusterSvg, createPinSvg } from '@/lib/pins';
import { escapeHtmlAttr } from '@/lib/utils';
import { SOUTH_CHENNAI_WARDS, getPaddedWardBounds } from '@/data/southChennaiWards';
import type { Complaint } from '@/types/domain';

type MapClusterItem =
  | { kind: 'single'; pin: Complaint }
  | { kind: 'cluster'; lat: number; lng: number; pins: Complaint[] };

const WARD_190 = SOUTH_CHENNAI_WARDS.find((w) => w.id === 'ward-190')!;
const WARD_191 = SOUTH_CHENNAI_WARDS.find((w) => w.id === 'ward-191')!;

const COMBINED_BOUNDS: [[number, number], [number, number]] = [
  [12.900, 80.184],
  [12.970, 80.238]
];

function clusterPins(pins: Complaint[], zoom: number): MapClusterItem[] {
  if (zoom >= 16) return pins.map((pin) => ({ kind: 'single', pin }));
  const cellDeg = zoom <= 13 ? 0.008 : zoom === 14 ? 0.0045 : 0.0022;
  const buckets = new Map<string, Complaint[]>();
  for (const pin of pins) {
    const key = `${Math.floor(pin.lat / cellDeg)}:${Math.floor(pin.lng / cellDeg)}`;
    const list = buckets.get(key);
    if (list) list.push(pin);
    else buckets.set(key, [pin]);
  }
  const result: MapClusterItem[] = [];
  for (const list of buckets.values()) {
    if (list.length === 1) {
      result.push({ kind: 'single', pin: list[0] });
    } else {
      const lat = list.reduce((s, p) => s + p.lat, 0) / list.length;
      const lng = list.reduce((s, p) => s + p.lng, 0) / list.length;
      result.push({ kind: 'cluster', lat, lng, pins: list });
    }
  }
  return result;
}

export default function MapPage() {
  const { t, selectedWardId, selectedWard, serverPins, syncLabel, refreshNow, showToast } =
    usePinOor();
  const navigate = useNavigate();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const wardLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const gpsLayerRef = useRef<L.LayerGroup | null>(null);

  const [zoom, setZoom] = useState(13);
  const [locating, setLocating] = useState(false);

  const visiblePins = useMemo(
    () =>
      serverPins.filter((p) => {
        if (p.status === 'rejected') return false;
        if (selectedWardId !== 'all' && p.ward && p.ward !== selectedWard.ward) return false;
        return true;
      }),
    [selectedWard.ward, selectedWardId, serverPins]
  );

  // Mount Leaflet map safely (React StrictMode compatible)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      center: [12.934, 80.210],
      zoom: 13,
      minZoom: 12,
      maxZoom: 19,
      maxBounds: COMBINED_BOUNDS,
      maxBoundsViscosity: 0.7,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      noWrap: true
    }).addTo(map);

    wardLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    gpsLayerRef.current = L.layerGroup().addTo(map);

    const onZoomEnd = () => setZoom(map.getZoom());
    map.on('zoomend', onZoomEnd);

    mapRef.current = map;

    const timer = window.setTimeout(() => map.invalidateSize(), 120);

    return () => {
      window.clearTimeout(timer);
      map.off('zoomend', onZoomEnd);
      map.remove();
      mapRef.current = null;
      wardLayerRef.current = null;
      markersLayerRef.current = null;
      gpsLayerRef.current = null;
    };
  }, []);

  // Draw BOTH Ward 190 & Ward 191 boundaries, highlighting the active filter and smoothly fitting bounds
  useEffect(() => {
    const map = mapRef.current;
    const wLayer = wardLayerRef.current;
    if (!map || !wLayer) return;

    wLayer.clearLayers();

    const w190Active = selectedWardId === 'all' || selectedWardId === 'ward-190';
    const w191Active = selectedWardId === 'all' || selectedWardId === 'ward-191';

    const poly190 = L.polygon(
      WARD_190.polygon.map(([lng, lat]) => [lat, lng] as [number, number]),
      {
        color: '#0F5257',
        weight: w190Active ? 3 : 1.5,
        dashArray: selectedWardId === 'ward-190' ? undefined : '6 5',
        fillColor: '#0F5257',
        fillOpacity: selectedWardId === 'ward-190' ? 0.12 : w190Active ? 0.05 : 0.02,
        interactive: false
      }
    ).addTo(wLayer);

    const poly191 = L.polygon(
      WARD_191.polygon.map(([lng, lat]) => [lat, lng] as [number, number]),
      {
        color: '#9A6300',
        weight: w191Active ? 3 : 1.5,
        dashArray: selectedWardId === 'ward-191' ? undefined : '6 5',
        fillColor: '#F2A93B',
        fillOpacity: selectedWardId === 'ward-191' ? 0.18 : w191Active ? 0.08 : 0.02,
        interactive: false
      }
    ).addTo(wLayer);

    // Subtle non-intrusive boundary labels
    L.marker([12.954, 80.210], {
      interactive: false,
      icon: L.divIcon({
        className: 'pinor-div-icon',
        html: `<div style="transform:translate(-50%,-50%);background:#FFFFFF;border:1px solid #0F5257;color:#0F5257;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;">${escapeHtmlAttr(t('Ward 190', 'வார்டு 190'))}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    }).addTo(wLayer);

    L.marker([12.916, 80.210], {
      interactive: false,
      icon: L.divIcon({
        className: 'pinor-div-icon',
        html: `<div style="transform:translate(-50%,-50%);background:#FFFFFF;border:1px solid #9A6300;color:#5C3D00;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;">${escapeHtmlAttr(t('Ward 191', 'வார்டு 191'))}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    }).addTo(wLayer);

    map.setMaxBounds(
      selectedWardId === 'all' ? COMBINED_BOUNDS : getPaddedWardBounds(selectedWard, 0.011)
    );

    if (selectedWardId === 'ward-190') {
      map.fitBounds(poly190.getBounds(), { padding: [28, 28], animate: true });
    } else if (selectedWardId === 'ward-191') {
      map.fitBounds(poly191.getBounds(), { padding: [28, 28], animate: true });
    } else {
      const both = poly190.getBounds().extend(poly191.getBounds());
      map.fitBounds(both, { padding: [24, 24], animate: true });
    }
    map.invalidateSize();
  }, [selectedWard, selectedWardId, t]);

  // Render pins & clusters with strict HTML attribute escaping (XSS safe)
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const clustered = clusterPins(visiblePins, zoom);

    for (const item of clustered) {
      if (item.kind === 'single') {
        const pin = item.pin;
        const svg = createPinSvg(pin);
        const safeLabel = escapeHtmlAttr(pin.title);
        const icon = L.divIcon({
          className: 'pinor-div-icon',
          html: `<button type="button" class="pinor-marker-btn" aria-label="${safeLabel}">${svg}</button>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        const marker = L.marker([pin.lat, pin.lng], { icon });
        marker.on('click', () => navigate(`/pins/${encodeURIComponent(pin.id)}`));
        marker.addTo(layer);
      } else {
        const svg = createClusterSvg(item.pins.length);
        const clusterLabel = escapeHtmlAttr(
          t(
            `${item.pins.length} reports grouped here — zoom in to view`,
            `${item.pins.length} புகார்கள் இங்கு குழுவாக உள்ளன — பெரிதாக்கி பார்க்கவும்`
          )
        );
        const icon = L.divIcon({
          className: 'pinor-div-icon',
          html: `<button type="button" class="pinor-marker-btn" aria-label="${clusterLabel}">${svg}</button>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        const marker = L.marker([item.lat, item.lng], { icon });
        marker.on('click', () => {
          const bounds = L.latLngBounds(item.pins.map((p) => [p.lat, p.lng]));
          map.fitBounds(bounds.pad(0.45), { maxZoom: 17, animate: true });
        });
        marker.addTo(layer);
      }
    }
  }, [navigate, t, visiblePins, zoom]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    if (selectedWardId === 'ward-190') {
      const b = L.latLngBounds(WARD_190.polygon.map(([lng, lat]) => [lat, lng]));
      map.fitBounds(b, { padding: [28, 28], animate: true });
    } else if (selectedWardId === 'ward-191') {
      const b = L.latLngBounds(WARD_191.polygon.map(([lng, lat]) => [lat, lng]));
      map.fitBounds(b, { padding: [28, 28], animate: true });
    } else {
      const b1 = L.latLngBounds(WARD_190.polygon.map(([lng, lat]) => [lat, lng]));
      const b2 = L.latLngBounds(WARD_191.polygon.map(([lng, lat]) => [lat, lng]));
      map.fitBounds(b1.extend(b2), { padding: [24, 24], animate: true });
    }
  };

  const handleLocateMe = () => {
    const map = mapRef.current;
    const gpsLayer = gpsLayerRef.current;
    if (!map || !gpsLayer) return;
    if (!navigator.geolocation) {
      showToast(t('GPS is not supported on this device.', 'இந்தச் சாதனத்தில் GPS வசதி இல்லை.'));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude, accuracy } = pos.coords;
        gpsLayer.clearLayers();
        L.circle([latitude, longitude], {
          radius: Math.min(Math.max(accuracy, 15), 200),
          color: '#0F5257',
          fillColor: '#0F5257',
          fillOpacity: 0.14,
          weight: 1.5,
          interactive: false
        }).addTo(gpsLayer);
        L.circleMarker([latitude, longitude], {
          radius: 7,
          color: '#FFFFFF',
          weight: 2.5,
          fillColor: '#0F5257',
          fillOpacity: 1,
          interactive: false
        }).addTo(gpsLayer);
        map.setView([latitude, longitude], 17, { animate: true });
      },
      () => {
        setLocating(false);
        showToast(
          t(
            'Could not read your location. Please allow location permission.',
            'உங்கள் இடத்தை அறிய முடியவில்லை. அனுமதி வழங்கவும்.'
          )
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const headingWard =
    selectedWardId === 'all'
      ? t('Wards 190 & 191', 'வார்டு 190 & 191')
      : selectedWard.ward;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="m-0 text-[26px] md:text-[28px] font-bold">
            {t('Pallikaranai map', 'பள்ளிக்கரணை வரைபடம்')} · {headingWard}
          </h1>
          <p aria-live="polite" className="m-0 text-[16px] text-[var(--text-muted)]">
            {syncLabel} · {t(`${visiblePins.length} active pins`, `${visiblePins.length} பின்கள்`)}
          </p>
        </div>

        <button
          type="button"
          className="cc-btn text-[16px]"
          onClick={() => void refreshNow()}
        >
          <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('Refresh', 'புதுப்பி')}</span>
        </button>
      </div>

      {/* Ward Filter Segmented Control + Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <WardFilterControl />

        <div className="flex flex-wrap gap-2">
          <Link to="/pins-explained" className="cc-btn cc-btn-amber">
            <HelpCircle size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('What do pins mean?', 'பின்கள் விளக்கம்')}</span>
          </Link>
          <button
            type="button"
            className="cc-btn"
            disabled={locating}
            onClick={handleLocateMe}
          >
            <Crosshair size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{locating ? t('Locating...', 'தேடுகிறது...') : t('Locate me', 'என் இடம்')}</span>
          </button>
          <button type="button" className="cc-btn" onClick={handleResetView}>
            <RotateCcw size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Reset view', 'மீட்டமை')}</span>
          </button>
          <Link to="/list" className="cc-btn">
            <List size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('List', 'பட்டியல்')}</span>
          </Link>
          <Link to="/report" className="cc-btn cc-btn-primary">
            <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Report', 'புகார்')}</span>
          </Link>
        </div>
      </div>

      {/* Map Viewport */}
      <div className="cc-card overflow-hidden">
        <div
          ref={containerRef}
          className="w-full h-[58vh] min-h-[380px] max-h-[680px]"
          aria-label={t('Interactive Pallikaranai issue map', 'பள்ளிக்கரணை புகார் வரைபடம்')}
        />
      </div>

      {/* Clear Ward Boundary Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[15px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-2 font-semibold text-[#0F5257]">
          <span
            aria-hidden="true"
            className="inline-block w-5 h-3.5 rounded-[3px] border-2 border-[#0F5257] bg-[#0F5257]/10"
          />
          {t('Ward 190 · Pallikaranai', 'வார்டு 190 · பள்ளிக்கரணை')}
        </span>
        <span className="inline-flex items-center gap-2 font-semibold text-[#5C3D00]">
          <span
            aria-hidden="true"
            className="inline-block w-5 h-3.5 rounded-[3px] border-2 border-[#9A6300] bg-[#F2A93B]/20"
          />
          {t('Ward 191 · Jalladianpet / Pallikaranai', 'வார்டு 191 · ஜல்லடியன்பேட்டை / பள்ளிக்கரணை')}
        </span>
        <span>
          {t(
            'Approximate boundaries until official GCC GeoJSON import.',
            'அதிகாரப்பூர்வ GCC வரைபடம் வரும் வரை தோராய எல்லைகள்.'
          )}
        </span>
      </div>
    </>
  );
}
