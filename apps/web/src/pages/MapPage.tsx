import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, HelpCircle, List, Plus, RefreshCw, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { usePinOor } from '@/lib/PinOorContext';
import { createClusterSvg, createPinSvg } from '@/lib/pins';
import { getPaddedWardBounds } from '@/data/southChennaiWards';
import type { Complaint } from '@/types/domain';

type MapClusterItem =
  | { kind: 'single'; pin: Complaint }
  | { kind: 'cluster'; lat: number; lng: number; pins: Complaint[] };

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
  const { t, selectedWard, serverPins, syncLabel, refreshNow, showToast } = usePinOor();
  const navigate = useNavigate();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const wardLayerRef = useRef<L.Polygon | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const gpsLayerRef = useRef<L.LayerGroup | null>(null);

  const [zoom, setZoom] = useState(14);
  const [locating, setLocating] = useState(false);

  const visiblePins = useMemo(
    () => serverPins.filter((p) => p.status !== 'rejected'),
    [serverPins]
  );

  // Mount Leaflet map safely (React StrictMode compatible)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const bounds = getPaddedWardBounds(selectedWard, 0.011);
    const map = L.map(el, {
      center: selectedWard.center,
      zoom: 14,
      minZoom: 12,
      maxZoom: 19,
      maxBounds: bounds,
      maxBoundsViscosity: 0.7,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      noWrap: true
    }).addTo(map);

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
    // Intentionally mount once; ward switches handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update ward polygon & bounds when selectedWard changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (wardLayerRef.current) {
      wardLayerRef.current.remove();
    }

    const latLngs = selectedWard.polygon.map(([lng, lat]) => [lat, lng] as [number, number]);
    const poly = L.polygon(latLngs, {
      color: '#0F5257',
      weight: 2.5,
      dashArray: '6 5',
      fillColor: '#0F5257',
      fillOpacity: 0.05,
      interactive: false
    }).addTo(map);
    wardLayerRef.current = poly;

    const padded = getPaddedWardBounds(selectedWard, 0.011);
    map.setMaxBounds(padded);
    map.fitBounds(poly.getBounds(), { padding: [24, 24], animate: false });
    map.invalidateSize();
  }, [selectedWard]);

  // Render pins & clusters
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
        const icon = L.divIcon({
          className: 'pinor-div-icon',
          html: `<button type="button" class="pinor-marker-btn" aria-label="${pin.title}">${svg}</button>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        const marker = L.marker([pin.lat, pin.lng], { icon });
        marker.on('click', () => navigate(`/pins/${encodeURIComponent(pin.id)}`));
        marker.addTo(layer);
      } else {
        const svg = createClusterSvg(item.pins.length);
        const clusterLabel = t(
          `${item.pins.length} reports grouped here — zoom in to view`,
          `${item.pins.length} புகார்கள் இங்கு குழுவாக உள்ளன — பெரிதாக்கி பார்க்கவும்`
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
  }, [navigate, visiblePins, zoom]);

  const handleResetView = () => {
    const map = mapRef.current;
    const poly = wardLayerRef.current;
    if (map && poly) {
      map.fitBounds(poly.getBounds(), { padding: [24, 24], animate: true });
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

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="m-0 text-[26px] md:text-[28px] font-bold">
            {t('Pallikaranai map', 'பள்ளிக்கரணை வரைபடம்')} · {selectedWard.ward}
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

      {/* Action strip — prominent "What do pins mean?" */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Link to="/pins-explained" className="cc-btn cc-btn-amber">
          <HelpCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('What do pins mean?', 'பின்கள் என்றால் என்ன?')}</span>
        </Link>

        <div className="flex flex-wrap gap-2">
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
            <span>{t('Open list instead', 'பட்டியல் பார்க்க')}</span>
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

      <p className="m-0 text-[16px] text-[var(--text-muted)]">
        {t(
          'Dashed teal outline shows the approximate ward boundary. OpenStreetMap tiles are not bulk-cached.',
          'இடைவிட்ட எல்லை தோராய வார்டு எல்லையாகும். வரைபடப் பகுதிகள் மொத்தமாக சேமிக்கப்படுவதில்லை.'
        )}
      </p>
    </>
  );
}
