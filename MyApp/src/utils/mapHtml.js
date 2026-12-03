import { LEAFLET_CSS, LEAFLET_JS } from './leafletInline';

export function buildLeafletMapHtml(initialCenter) {
  const lat = initialCenter?.latitude ?? 10.7769;
  const lng = initialCenter?.longitude ?? 106.7009;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>${LEAFLET_CSS}</style>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #map { width: 100vw; height: 100vh; overflow: hidden; background: #e8ecf2; }
    .leaflet-control-attribution { font-size: 9px !important; opacity: 0.65; }

    .user-dot-wrap {
      position: relative;
      width: 26px;
      height: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .user-pulse {
      position: absolute;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: rgba(66, 133, 244, 0.35);
      animation: pulse 2s infinite ease-out;
    }
    .user-core {
      position: relative;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #1A73E8;
      border: 2.5px solid #FFFFFF;
      box-shadow: 0 2px 6px rgba(26, 115, 232, 0.55);
    }
    @keyframes pulse {
      0% { transform: scale(0.75); opacity: 0.9; }
      100% { transform: scale(2.1); opacity: 0; }
    }

    .event-pin {
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: transform 0.15s ease;
    }
    .event-pin.selected {
      transform: scale(1.18) translateY(-3px);
    }
    .event-pin-box {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      font-size: 16px;
      border: 2px solid #FFFFFF;
      box-shadow: 0 4px 10px rgba(0,0,0,0.28);
    }
    .event-pin-tip {
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top-width: 7px;
      border-top-style: solid;
      margin-top: -1px;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>${LEAFLET_JS}</script>
  <script>
    const map = L.map('map', {
      center: [${lat}, ${lng}],
      zoom: 15,
      zoomControl: false,
      attributionControl: true
    });

    const streetLayer = L.tileLayer(
      'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
      { maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' }
    );
    const osmFallback = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      { maxZoom: 19, attribution: '&copy; OpenStreetMap' }
    );
    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, attribution: '&copy; Esri' }
    );

    let activeTile = streetLayer.addTo(map);
    let fallbackUsed = false;
    streetLayer.on('tileerror', function() {
      if (!fallbackUsed && activeTile === streetLayer) {
        fallbackUsed = true;
        map.removeLayer(streetLayer);
        activeTile = osmFallback.addTo(map);
      }
    });

    let userMarker = null;
    let userAccuracyCircle = null;
    let pinLayer = L.layerGroup().addTo(map);
    let lastUserPos = { lat: ${lat}, lng: ${lng} };

    function postMsg(obj) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(obj));
      }
    }

    function iconSymbol(type) {
      if (type === 'sports') return '⚽';
      if (type === 'food') return '🍽️';
      if (type === 'art') return '🎨';
      return '🎵';
    }

    window.setUserLocation = function(uLat, uLng, accuracy, shouldFly) {
      lastUserPos = { lat: uLat, lng: uLng };
      if (!userMarker) {
        const icon = L.divIcon({
          className: '',
          html: '<div class="user-dot-wrap"><div class="user-pulse"></div><div class="user-core"></div></div>',
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });
        userMarker = L.marker([uLat, uLng], { icon: icon, zIndexOffset: 900 }).addTo(map);
      } else {
        userMarker.setLatLng([uLat, uLng]);
      }

      const radius = Math.min(Math.max(accuracy || 30, 15), 250);
      if (!userAccuracyCircle) {
        userAccuracyCircle = L.circle([uLat, uLng], {
          radius: radius,
          color: '#1A73E8',
          weight: 1,
          fillColor: '#4285F4',
          fillOpacity: 0.14
        }).addTo(map);
      } else {
        userAccuracyCircle.setLatLng([uLat, uLng]);
        userAccuracyCircle.setRadius(radius);
      }

      if (shouldFly) {
        map.flyTo([uLat, uLng], Math.max(map.getZoom(), 15), { duration: 0.65 });
      }
    };

    window.updatePins = function(pins, selectedId) {
      pinLayer.clearLayers();
      (pins || []).forEach(function(p) {
        const isSel = p.id === selectedId;
        const html =
          '<div class="event-pin ' + (isSel ? 'selected' : '') + '">' +
            '<div class="event-pin-box" style="background:' + p.color + '">' + iconSymbol(p.iconType) + '</div>' +
            '<div class="event-pin-tip" style="border-top-color:' + p.color + '"></div>' +
          '</div>';
        const markerIcon = L.divIcon({
          className: '',
          html: html,
          iconSize: [38, 44],
          iconAnchor: [19, 43]
        });
        const m = L.marker([p.lat, p.lng], {
          icon: markerIcon,
          zIndexOffset: isSel ? 800 : 400
        });
        m.on('click', function() {
          postMsg({ type: 'SELECT_PIN', id: p.id });
        });
        pinLayer.addLayer(m);
      });
    };

    window.flyToPoint = function(pLat, pLng, zoom) {
      map.flyTo([pLat, pLng], zoom || map.getZoom(), { duration: 0.55 });
    };

    window.flyToUser = function() {
      map.flyTo([lastUserPos.lat, lastUserPos.lng], 15, { duration: 0.6 });
    };

    window.zoomIn = function() {
      map.zoomIn();
    };

    window.zoomOut = function() {
      map.zoomOut();
    };

    window.setMapStyle = function(mode) {
      if (activeTile) map.removeLayer(activeTile);
      if (mode === 'satellite') {
        activeTile = satLayer.addTo(map);
      } else {
        activeTile = (fallbackUsed ? osmFallback : streetLayer).addTo(map);
      }
    };

    map.on('moveend', function() {
      const c = map.getCenter();
      postMsg({
        type: 'REGION_CHANGE',
        lat: c.lat,
        lng: c.lng,
        zoom: map.getZoom()
      });
    });

    setTimeout(function() {
      map.invalidateSize();
    }, 250);

    postMsg({ type: 'MAP_READY' });
  </script>
</body>
</html>`;
}
