import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Complaint, Locale, ThemeMode, ViewState } from '@/types/domain';
import { createClusterSvg, createPinSvg, createReportPinSvg, getPinDimensions } from '@/lib/pins';
import {
  getPaddedWardBounds,
  SOUTH_CHENNAI_CORRIDOR_BOUNDS,
  SOUTH_CHENNAI_WARDS
} from '@/data/southChennaiWards';

export interface UserLocationFix {
  lat: number;
  lng: number;
  accuracy?: number;
}

interface ChennaiMapProps {
  complaints: Complaint[];
  selectedId: string | null;
  activeWardId?: string | null;
  viewMode?: 'ward' | 'city';
  resetViewSignal?: number;
  userLocation?: UserLocationFix | null;
  focusUserSignal?: number;
  theme: ThemeMode;
  locale: Locale;
  viewState: ViewState;
  onSelectIssue: (id: string) => void;
  onSelectWard?: (wardId: string) => void;
  reportPin?: { lat: number; lng: number } | null;
  pickingPin?: boolean;
  onPickPin?: (lat: number, lng: number) => void;
}

type ClusterNode =
  | { type: 'single'; item: Complaint }
  | { type: 'cluster'; count: number; items: Complaint[]; lat: number; lng: number };

const CHENNAI_BOUNDS: L.LatLngBoundsExpression = [
  [12.68, 79.88],
  [13.35, 80.42]
];

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ChennaiMap({
  complaints,
  selectedId,
  activeWardId = null,
  viewMode = 'city',
  resetViewSignal = 0,
  userLocation = null,
  focusUserSignal = 0,
  theme,
  locale,
  viewState,
  onSelectIssue,
  onSelectWard,
  reportPin = null,
  pickingPin = false,
  onPickPin
}: ChennaiMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const wardLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const reportMarkerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectIssue);
  const onSelectWardRef = useRef(onSelectWard);
  const onPickRef = useRef(onPickPin);
  const pickingRef = useRef(pickingPin);
  const stateRef = useRef({ complaints, selectedId, theme, locale, viewState });

  onSelectRef.current = onSelectIssue;
  onSelectWardRef.current = onSelectWard;
  onPickRef.current = onPickPin;
  pickingRef.current = pickingPin;
  stateRef.current = { complaints, selectedId, theme, locale, viewState };

  const renderMarkers = () => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const { complaints: items, selectedId: selId, theme: tMode, locale: loc, viewState: vState } = stateRef.current;
    if (vState === 'loading' || vState === 'error') return;

    const zoom = map.getZoom();
    const isDark = tMode === 'dark';
    const nodes: ClusterNode[] = [];

    if (zoom >= 15) {
      for (const item of items) nodes.push({ type: 'single', item });
    } else {
      const radiusPx = zoom <= 12 ? 46 : 36;
      const visited = new Set<string>();
      const projected = items.map((item) => ({
        item,
        pt: map.latLngToContainerPoint([item.lat, item.lng])
      }));

      for (let i = 0; i < projected.length; i++) {
        const seed = projected[i];
        if (visited.has(seed.item.id)) continue;
        visited.add(seed.item.id);
        const group: Complaint[] = [seed.item];
        let sumLat = seed.item.lat;
        let sumLng = seed.item.lng;

        for (let j = i + 1; j < projected.length; j++) {
          const cand = projected[j];
          if (visited.has(cand.item.id)) continue;
          if (Math.hypot(seed.pt.x - cand.pt.x, seed.pt.y - cand.pt.y) <= radiusPx) {
            visited.add(cand.item.id);
            group.push(cand.item);
            sumLat += cand.item.lat;
            sumLng += cand.item.lng;
          }
        }

        if (group.length === 1) {
          nodes.push({ type: 'single', item: group[0] });
        } else {
          nodes.push({
            type: 'cluster',
            count: group.length,
            items: group,
            lat: sumLat / group.length,
            lng: sumLng / group.length
          });
        }
      }
    }

    for (const node of nodes) {
      if (node.type === 'cluster') {
        const svg = createClusterSvg(node.count, { dark: isDark });
        const icon = L.divIcon({
          className: 'pinor-div-icon',
          html: `<button type="button" class="pinor-marker-btn" aria-label="${node.count} issues clustered. Zoom in.">${svg}</button>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        const marker = L.marker([node.lat, node.lng], { icon, keyboard: false });
        marker.on('click', () => {
          const bounds = L.latLngBounds(node.items.map((it) => [it.lat, it.lng]));
          map.fitBounds(bounds.pad(0.45), { maxZoom: 16, animate: !prefersReducedMotion() });
        });
        marker.addTo(layer);
      } else {
        const item = node.item;
        const dims = getPinDimensions(item.votes);
        const label = loc === 'ta' && item.titleTa ? item.titleTa : item.title;
        const safeLabel = label.replace(/"/g, '&quot;');
        const svg = createPinSvg(item, { dark: isDark, selected: selId === item.id });
        const icon = L.divIcon({
          className: 'pinor-div-icon',
          html: `<button type="button" class="pinor-marker-btn" aria-label="${safeLabel} (${item.votes} votes)" style="width:${dims.hit}px;height:${dims.hit}px;">${svg}</button>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        const marker = L.marker([item.lat, item.lng], {
          icon,
          keyboard: false,
          zIndexOffset: selId === item.id ? 600 : item.safetyHazard ? 200 : 0
        });
        marker.on('click', () => onSelectRef.current(item.id));
        marker.addTo(layer);
      }
    }
  };

  // Initialize Leaflet map once with StrictMode-safe map.remove() cleanup
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      center: [12.942, 80.212],
      zoom: 12,
      minZoom: 10,
      maxZoom: 18,
      maxBounds: CHENNAI_BOUNDS,
      maxBoundsViscosity: 1.0,
      zoomControl: true
    });

    const activeBoundsRef = { current: CHENNAI_BOUNDS };

    const syncMinZoom = () => {
      const fitted = map.getBoundsZoom(activeBoundsRef.current, true);
      const nextMin = Math.max(10, Math.min(13, fitted));
      map.setMinZoom(nextMin);
      if (map.getZoom() < nextMin) {
        map.setZoom(nextMin, { animate: false });
      }
    };

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      noWrap: true,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
    }).addTo(map);

    const wardLayer = L.layerGroup().addTo(map);
    const userLayer = L.layerGroup().addTo(map);
    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    wardLayerRef.current = wardLayer;
    userLayerRef.current = userLayer;
    layerRef.current = layer;

    syncMinZoom();
    map.fitBounds(SOUTH_CHENNAI_CORRIDOR_BOUNDS, { padding: [24, 24], animate: false });

    const onZoomOrMove = () => renderMarkers();
    const onMapClick = (ev: L.LeafletMouseEvent) => {
      if (pickingRef.current && onPickRef.current) {
        onPickRef.current(ev.latlng.lat, ev.latlng.lng);
      }
    };
    map.on('zoomend moveend', onZoomOrMove);
    map.on('click', onMapClick);

    // Keep map dimensions and minZoom synced across viewport, theme, and drawer layout changes
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
      syncMinZoom();
    });
    observer.observe(el);

    renderMarkers();

    return () => {
      observer.disconnect();
      map.off('zoomend moveend', onZoomOrMove);
      map.off('click', onMapClick);
      reportMarkerRef.current?.remove();
      reportMarkerRef.current = null;
      wardLayerRef.current = null;
      userLayerRef.current = null;
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Render translucent dashed ward polygons beneath marker pane
  useEffect(() => {
    const map = mapRef.current;
    const wardLayer = wardLayerRef.current;
    if (!map || !wardLayer) return;

    wardLayer.clearLayers();
    const isDark = theme === 'dark';
    const accent = isDark ? '#4CC9F0' : '#0369A1';

    for (const ward of SOUTH_CHENNAI_WARDS) {
      const isSelected = ward.id === activeWardId;
      const latLngs = ward.polygon.map(([lng, lat]) => [lat, lng] as [number, number]);
      const poly = L.polygon(latLngs, {
        color: isSelected ? accent : isDark ? '#4A6583' : '#94A3B8',
        weight: isSelected ? 2.5 : 1,
        dashArray: isSelected ? '6 5' : '3 5',
        fillColor: accent,
        fillOpacity: isSelected ? (isDark ? 0.14 : 0.1) : 0.0,
        interactive: true
      });
      poly.on('click', (ev: L.LeafletMouseEvent) => {
        if (pickingRef.current && onPickRef.current) {
          onPickRef.current(ev.latlng.lat, ev.latlng.lng);
          return;
        }
        onSelectWardRef.current?.(ward.id);
      });
      poly.addTo(wardLayer);
    }
  }, [activeWardId, theme]);

  // Fit bounds & update maxBounds ONLY when activeWardId or viewMode changes (never on theme switch)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (viewMode === 'ward' && activeWardId) {
      const ward = SOUTH_CHENNAI_WARDS.find((w) => w.id === activeWardId);
      if (!ward) return;
      const latLngs = ward.polygon.map(([lng, lat]) => [lat, lng] as [number, number]);
      const bounds = L.latLngBounds(latLngs);
      const padded = getPaddedWardBounds(ward, 0.011);
      map.setMaxBounds(padded);
      const fittedMin = map.getBoundsZoom(padded, true);
      map.setMinZoom(Math.max(11, Math.min(14, fittedMin)));
      if (prefersReducedMotion()) {
        map.fitBounds(bounds, { padding: [36, 36], animate: false });
      } else {
        map.flyToBounds(bounds, { padding: [36, 36], duration: 0.45 });
      }
    } else {
      map.setMaxBounds(CHENNAI_BOUNDS);
      const fitted = map.getBoundsZoom(CHENNAI_BOUNDS, true);
      map.setMinZoom(Math.max(10, Math.min(12, fitted)));
    }
  }, [activeWardId, viewMode]);

  // Reset camera smoothly back to locked ward boundary (or South Chennai corridor in city view)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || resetViewSignal === 0) return;
    if (viewMode === 'ward' && activeWardId) {
      const ward = SOUTH_CHENNAI_WARDS.find((w) => w.id === activeWardId);
      if (ward) {
        const bounds = L.latLngBounds(ward.polygon.map(([lng, lat]) => [lat, lng] as [number, number]));
        if (prefersReducedMotion()) {
          map.fitBounds(bounds, { padding: [36, 36], animate: false });
        } else {
          map.flyToBounds(bounds, { padding: [36, 36], duration: 0.45 });
        }
        return;
      }
    }
    if (prefersReducedMotion()) {
      map.fitBounds(SOUTH_CHENNAI_CORRIDOR_BOUNDS, { padding: [24, 24], animate: false });
    } else {
      map.flyToBounds(SOUTH_CHENNAI_CORRIDOR_BOUNDS, { padding: [24, 24], duration: 0.45 });
    }
  }, [resetViewSignal]);

  // Render crisp blue live-location dot + soft GPS accuracy circle
  useEffect(() => {
    const map = mapRef.current;
    const userLayer = userLayerRef.current;
    if (!map || !userLayer) return;
    userLayer.clearLayers();
    if (!userLocation) return;

    const acc = typeof userLocation.accuracy === 'number' && userLocation.accuracy > 0
      ? Math.min(userLocation.accuracy, 1500)
      : 45;

    L.circle([userLocation.lat, userLocation.lng], {
      radius: acc,
      color: '#2563EB',
      weight: 1,
      opacity: 0.45,
      fillColor: '#3B82F6',
      fillOpacity: 0.14,
      interactive: false
    }).addTo(userLayer);

    L.circleMarker([userLocation.lat, userLocation.lng], {
      radius: 7,
      color: '#FFFFFF',
      weight: 2.5,
      fillColor: '#2563EB',
      fillOpacity: 1,
      interactive: false
    }).addTo(userLayer);
  }, [userLocation?.lat, userLocation?.lng, userLocation?.accuracy]);

  // Zoom tightly to exact user GPS location at street level (zoom 17-18)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || focusUserSignal === 0 || !userLocation) return;
    const targetZoom = Math.min(18, Math.max(17, map.getMaxZoom()));
    if (prefersReducedMotion()) {
      map.setView([userLocation.lat, userLocation.lng], targetZoom, { animate: false });
    } else {
      map.flyTo([userLocation.lat, userLocation.lng], targetZoom, { duration: 0.5 });
    }
  }, [focusUserSignal, userLocation?.lat, userLocation?.lng]);

  // Re-render markers whenever filter/selection/theme/locale/state updates (no redundant invalidateSize)
  useEffect(() => {
    renderMarkers();
  }, [complaints, selectedId, theme, locale, viewState]);

  // Manage draggable civic-red report pin without animations
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!reportPin) {
      if (reportMarkerRef.current) {
        reportMarkerRef.current.remove();
        reportMarkerRef.current = null;
      }
      return;
    }

    const icon = L.divIcon({
      className: 'pinor-div-icon',
      html: createReportPinSvg(theme === 'dark'),
      iconSize: [44, 54],
      iconAnchor: [22, 48]
    });

    if (reportMarkerRef.current) {
      reportMarkerRef.current.setLatLng([reportPin.lat, reportPin.lng]);
      reportMarkerRef.current.setIcon(icon);
    } else {
      const marker = L.marker([reportPin.lat, reportPin.lng], {
        icon,
        draggable: true,
        keyboard: true,
        zIndexOffset: 900
      });
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onPickRef.current?.(pos.lat, pos.lng);
      });
      marker.addTo(map);
      reportMarkerRef.current = marker;
    }
  }, [reportPin?.lat, reportPin?.lng, theme]);

  // Toggle crosshair cursor cleanly during pin placement
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.cursor = pickingPin ? 'crosshair' : '';
    return () => {
      el.style.cursor = '';
    };
  }, [pickingPin]);

  // Smoothly pan to selected issue
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const found = complaints.find((c) => c.id === selectedId);
    if (!found) return;
    map.setView([found.lat, found.lng], Math.max(map.getZoom(), 14), {
      animate: !prefersReducedMotion()
    });
  }, [selectedId]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[260px]"
      aria-label="Chennai civic issues map"
    />
  );
}
