import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  ActivityIndicator,
  Linking,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import {
  MothersDayThumb,
  JazzGuitarThumb,
  GalaMusicThumb,
  LeadershipThumb,
  KidsThumb,
  SneakersThumb,
} from '../components/EventThumbnails';
import { initialEventsData } from '../data/eventsData';
import { buildLeafletMapHtml } from '../utils/mapHtml';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_COORDS = {
  latitude: 10.7769,
  longitude: 106.7009,
  accuracy: 40,
};

const PIN_OFFSETS = [
  { dLat: 0.0032, dLng: -0.0024 },
  { dLat: -0.0021, dLng: 0.0036 },
  { dLat: 0.0046, dLng: 0.0029 },
  { dLat: -0.0038, dLng: -0.0031 },
  { dLat: 0.0014, dLng: 0.0052 },
  { dLat: -0.0051, dLng: 0.0011 },
];

const categories = [
  { id: 'sports', name: 'Sports', color: '#F0635A', icon: 'basketball' },
  { id: 'music', name: 'Music', color: '#5669FF', icon: 'musical-notes' },
  { id: 'food', name: 'Food', color: '#29D697', icon: 'restaurant' },
  { id: 'art', name: 'Art', color: '#46CDFB', icon: 'color-palette' },
];

function calcDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters) {
  if (!Number.isFinite(meters)) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export default function MapViewScreen({
  onBack,
  onSelectEvent,
  events = initialEventsData,
  bookmarkedIds = ['1', '2'],
  onToggleBookmark,
  onDetectedCity,
}) {
  const webViewRef = useRef(null);
  const hasCenteredInitialRef = useRef(false);
  const watchSubRef = useRef(null);

  const [mapReady, setMapReady] = useState(false);
  const [mapStyle, setMapStyle] = useState('street');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedPinId, setSelectedPinId] = useState(events[0]?.id || '1');
  const [localBookmarks, setLocalBookmarks] = useState(bookmarkedIds);
  const [searchQuery, setSearchQuery] = useState('');

  const [userCoords, setUserCoords] = useState(DEFAULT_COORDS);
  const [anchorCoords, setAnchorCoords] = useState(DEFAULT_COORDS);
  const [permissionStatus, setPermissionStatus] = useState('loading');
  const [addressLabel, setAddressLabel] = useState('Đang xác định vị trí GPS...');
  const [isRefreshingGps, setIsRefreshingGps] = useState(false);
  const [mapCenter, setMapCenter] = useState(DEFAULT_COORDS);

  const initialHtml = useMemo(() => buildLeafletMapHtml(DEFAULT_COORDS), []);

  const effectiveBookmarks = onToggleBookmark ? bookmarkedIds : localBookmarks;
  const toggleBookmark = (id) => {
    if (onToggleBookmark) {
      onToggleBookmark(id);
    } else {
      setLocalBookmarks((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    }
  };

  const updateReverseGeocode = useCallback(
    async (lat, lng) => {
      try {
        const res = await Location.reverseGeocodeAsync({
          latitude: lat,
          longitude: lng,
        });
        if (res && res.length > 0) {
          const place = res[0];
          const parts = [
            place.street || place.name,
            place.district || place.subregion,
            place.city || place.region,
          ].filter(Boolean);
          const uniqueParts = [...new Set(parts)];
          const text =
            uniqueParts.slice(0, 3).join(', ') ||
            `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          setAddressLabel(text);
          const cityName = place.city || place.subregion || place.region;
          if (cityName && onDetectedCity) {
            onDetectedCity(cityName);
          }
        } else {
          setAddressLabel(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        }
      } catch {
        setAddressLabel(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      }
    },
    [onDetectedCity]
  );

  const applyNewPosition = useCallback(
    (coords, shouldFly) => {
      const next = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy || 25,
      };
      setUserCoords(next);
      if (!hasCenteredInitialRef.current) {
        setAnchorCoords(next);
      }
      if (mapReady && webViewRef.current) {
        const fly = shouldFly || !hasCenteredInitialRef.current;
        webViewRef.current.injectJavaScript(
          `window.setUserLocation(${next.latitude}, ${next.longitude}, ${next.accuracy}, ${fly}); true;`
        );
        if (fly) {
          hasCenteredInitialRef.current = true;
        }
      }
    },
    [mapReady]
  );

  const startLocationTracking = useCallback(async () => {
    try {
      setPermissionStatus('loading');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionStatus('denied');
        setAddressLabel('Chưa cấp quyền vị trí (đang hiển thị bản đồ mặc định)');
        return;
      }

      setPermissionStatus('granted');

      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown?.coords) {
        applyNewPosition(lastKnown.coords, !hasCenteredInitialRef.current);
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      if (current?.coords) {
        setAnchorCoords({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          accuracy: current.coords.accuracy || 25,
        });
        applyNewPosition(current.coords, true);
        updateReverseGeocode(current.coords.latitude, current.coords.longitude);
      }

      if (watchSubRef.current) {
        watchSubRef.current.remove();
      }
      watchSubRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 4000,
          distanceInterval: 10,
        },
        (loc) => {
          if (loc?.coords) {
            applyNewPosition(loc.coords, false);
          }
        }
      );
    } catch {
      setPermissionStatus('error');
      setAddressLabel('Không lấy được GPS — hãy bật Vị trí trên điện thoại');
    }
  }, [applyNewPosition, updateReverseGeocode]);

  useEffect(() => {
    startLocationTracking();
    return () => {
      if (watchSubRef.current) {
        watchSubRef.current.remove();
        watchSubRef.current = null;
      }
    };
  }, [startLocationTracking]);

  const handleRecenterToMe = async () => {
    if (permissionStatus === 'denied') {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Linking.openSettings?.();
        return;
      }
      startLocationTracking();
      return;
    }

    setIsRefreshingGps(true);
    try {
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      if (current?.coords) {
        setAnchorCoords({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          accuracy: current.coords.accuracy || 20,
        });
        applyNewPosition(current.coords, true);
        updateReverseGeocode(current.coords.latitude, current.coords.longitude);
      }
    } catch {
      webViewRef.current?.injectJavaScript('window.flyToUser(); true;');
    } finally {
      setIsRefreshingGps(false);
    }
  };

  const mapPins = useMemo(() => {
    return events.map((ev, idx) => {
      const offset = PIN_OFFSETS[idx % PIN_OFFSETS.length];
      const pinLat = ev.coords?.lat ?? anchorCoords.latitude + offset.dLat;
      const pinLng = ev.coords?.lng ?? anchorCoords.longitude + offset.dLng;
      const color =
        ev.pin?.color ||
        (ev.category === 'sports'
          ? '#F0635A'
          : ev.category === 'food'
          ? '#29D697'
          : ev.category === 'art'
          ? '#46CDFB'
          : '#5669FF');
      return {
        ...ev,
        date: ev.shortDate || ev.date,
        location: ev.address || ev.location,
        lat: pinLat,
        lng: pinLng,
        color,
        iconType: ev.pin?.iconType || ev.category || 'music',
        distanceMeters: calcDistanceMeters(
          userCoords.latitude,
          userCoords.longitude,
          pinLat,
          pinLng
        ),
      };
    });
  }, [events, anchorCoords, userCoords]);

  const filteredPins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mapPins.filter((pin) => {
      const catOk = activeCategory === 'all' || pin.category === activeCategory;
      const qOk =
        !q ||
        pin.title.toLowerCase().includes(q) ||
        pin.location.toLowerCase().includes(q) ||
        pin.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [mapPins, activeCategory, searchQuery]);

  useEffect(() => {
    if (filteredPins.length > 0 && !filteredPins.some((p) => p.id === selectedPinId)) {
      setSelectedPinId(filteredPins[0].id);
    }
  }, [filteredPins, selectedPinId]);

  useEffect(() => {
    if (!mapReady || !webViewRef.current) return;
    const payload = filteredPins.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
      color: p.color,
      iconType: p.iconType,
      title: p.title,
    }));
    webViewRef.current.injectJavaScript(
      `window.updatePins(${JSON.stringify(payload)}, ${JSON.stringify(selectedPinId)}); true;`
    );
  }, [mapReady, filteredPins, selectedPinId]);

  useEffect(() => {
    if (!mapReady || !webViewRef.current) return;
    webViewRef.current.injectJavaScript(
      `window.setUserLocation(${userCoords.latitude}, ${userCoords.longitude}, ${userCoords.accuracy}, ${!hasCenteredInitialRef.current}); true;`
    );
    if (!hasCenteredInitialRef.current && permissionStatus === 'granted') {
      hasCenteredInitialRef.current = true;
    }
  }, [mapReady, userCoords, permissionStatus]);

  const selectedEvent =
    filteredPins.find((pin) => pin.id === selectedPinId) || filteredPins[0] || null;
  const isBookmarked = selectedEvent
    ? effectiveBookmarks.includes(selectedEvent.id)
    : false;

  const handleCycleNextPin = () => {
    if (filteredPins.length === 0) return;
    const idx = filteredPins.findIndex((p) => p.id === selectedPinId);
    const next = filteredPins[(idx + 1) % filteredPins.length];
    setSelectedPinId(next.id);
    webViewRef.current?.injectJavaScript(
      `window.flyToPoint(${next.lat}, ${next.lng}, 15); true;`
    );
  };

  const handleToggleLayer = () => {
    const next = mapStyle === 'street' ? 'satellite' : 'street';
    setMapStyle(next);
    webViewRef.current?.injectJavaScript(`window.setMapStyle('${next}'); true;`);
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
    handleRecenterToMe();
  };

  const renderCardThumb = (type) => {
    switch (type) {
      case 'mothersday':
        return <MothersDayThumb size={74} />;
      case 'jazz':
        return <JazzGuitarThumb size={74} />;
      case 'leadership':
        return <LeadershipThumb size={74} />;
      case 'kids':
        return <KidsThumb size={74} />;
      case 'sneakers':
        return <SneakersThumb size={74} />;
      default:
        return <GalaMusicThumb size={74} />;
    }
  };

  const onWebMessage = (event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'MAP_READY') {
        setMapReady(true);
      } else if (msg.type === 'SELECT_PIN' && msg.id) {
        setSelectedPinId(msg.id);
      } else if (msg.type === 'REGION_CHANGE') {
        setMapCenter({ latitude: msg.lat, longitude: msg.lng });
      }
    } catch {
      // Ignore malformed WebView bridge messages
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Interactive Pan/Zoom Map Canvas */}
      {Platform.OS === 'web' ? (
        <View style={styles.webFallback}>
          <Text style={styles.webFallbackText}>
            Vị trí hiện tại: {userCoords.latitude.toFixed(5)}, {userCoords.longitude.toFixed(5)}
          </Text>
        </View>
      ) : (
        <WebView
          ref={webViewRef}
          source={{ html: initialHtml, baseUrl: 'https://localhost/' }}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          mixedContentMode="compatibility"
          androidLayerType="hardware"
          onMessage={onWebMessage}
          onLoadEnd={() => {
            setTimeout(() => setMapReady(true), 300);
          }}
          style={styles.webview}
        />
      )}

      {!mapReady && Platform.OS !== 'web' && (
        <View style={styles.mapLoadingOverlay} pointerEvents="none">
          <ActivityIndicator size="large" color="#5669FF" />
          <Text style={styles.mapLoadingText}>Đang tải bản đồ...</Text>
        </View>
      )}

      {/* Floating Top Header Section */}
      <SafeAreaView edges={['top']} style={styles.topSafeArea} pointerEvents="box-none">
        {/* Top Search Bar & GPS Locate Button */}
        <View style={styles.searchHeaderRow}>
          <TouchableOpacity onPress={onBack} style={styles.headerBackBtn}>
            <Feather name="arrow-left" size={22} color="#120D26" />
          </TouchableOpacity>

          <View style={styles.searchInputBox}>
            <TextInput
              placeholder="Tìm sự kiện hoặc địa điểm..."
              placeholderTextColor="#9CA3AF"
              style={styles.mapSearchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Feather name="x" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.locateBtn}
            activeOpacity={0.8}
            onPress={handleRecenterToMe}
          >
            {isRefreshingGps ? (
              <ActivityIndicator size="small" color="#5669FF" />
            ) : (
              <Ionicons name="locate" size={21} color="#5669FF" />
            )}
          </TouchableOpacity>
        </View>

        {/* Horizontal Category Chips */}
        <View style={styles.categoryChipsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    active && { backgroundColor: cat.color },
                  ]}
                  onPress={() =>
                    setActiveCategory((prev) => (prev === cat.id ? 'all' : cat.id))
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={cat.icon}
                    size={16}
                    color={active ? '#FFFFFF' : cat.color}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={[
                      styles.categoryChipText,
                      active && styles.categoryChipTextActive,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Live GPS Location Pill */}
        <TouchableOpacity
          style={styles.liveLocationPill}
          activeOpacity={0.85}
          onPress={handleRecenterToMe}
        >
          <View
            style={[
              styles.gpsStatusDot,
              {
                backgroundColor:
                  permissionStatus === 'granted' ? '#29D697' : '#F59E0B',
              },
            ]}
          />
          <Text style={styles.liveLocationText} numberOfLines={1}>
            {addressLabel}
          </Text>
          <Text style={styles.coordsHint}>
            {mapCenter.latitude.toFixed(3)}, {mapCenter.longitude.toFixed(3)}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>

      {/* Right Floating Map Controls: Layer, Zoom +/-, Next Event */}
      <View style={styles.rightControls}>
        <TouchableOpacity
          style={styles.controlFab}
          activeOpacity={0.85}
          onPress={handleToggleLayer}
        >
          <Ionicons
            name={mapStyle === 'satellite' ? 'map-outline' : 'layers-outline'}
            size={20}
            color="#5669FF"
          />
        </TouchableOpacity>

        <View style={styles.zoomGroup}>
          <TouchableOpacity
            style={[styles.zoomBtn, styles.zoomBtnTop]}
            activeOpacity={0.8}
            onPress={() => webViewRef.current?.injectJavaScript('window.zoomIn(); true;')}
          >
            <Feather name="plus" size={18} color="#120D26" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.zoomBtn}
            activeOpacity={0.8}
            onPress={() => webViewRef.current?.injectJavaScript('window.zoomOut(); true;')}
          >
            <Feather name="minus" size={18} color="#120D26" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.controlFab}
          activeOpacity={0.85}
          onPress={handleCycleNextPin}
        >
          <Ionicons name="compass-outline" size={22} color="#5669FF" />
        </TouchableOpacity>
      </View>

      {/* Bottom Floating Event Card */}
      <View style={styles.bottomCardWrapper}>
        {selectedEvent ? (
          <TouchableOpacity
            style={styles.floatingCard}
            activeOpacity={0.9}
            onPress={() => onSelectEvent && onSelectEvent(selectedEvent)}
          >
            <View style={styles.cardThumb}>{renderCardThumb(selectedEvent.type)}</View>

            <View style={styles.cardBody}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardDateText} numberOfLines={1}>
                  {selectedEvent.date}
                </Text>
                <View style={styles.cardRightMeta}>
                  <View style={styles.distancePill}>
                    <Text style={styles.distancePillText}>
                      {formatDistance(selectedEvent.distanceMeters)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => toggleBookmark(selectedEvent.id)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons
                      name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                      size={18}
                      color="#EB5757"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.cardTitleText} numberOfLines={2}>
                {selectedEvent.title}
              </Text>

              <View style={styles.cardLocRow}>
                <Feather name="map-pin" size={13} color="#747688" style={{ marginRight: 4 }} />
                <Text style={styles.cardLocText} numberOfLines={1}>
                  {selectedEvent.location}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyCardText}>
              Không tìm thấy sự kiện phù hợp trên bản đồ
            </Text>
            <TouchableOpacity onPress={handleResetFilters} style={styles.resetMapBtn}>
              <Text style={styles.resetMapBtnText}>Hiện tất cả</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF1F5',
  },
  webview: {
    flex: 1,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: '#EEF1F5',
  },
  webFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webFallbackText: {
    fontSize: 14,
    color: '#3C3E56',
  },
  mapLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(238, 241, 245, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  mapLoadingText: {
    fontSize: 13,
    color: '#5669FF',
    fontWeight: '600',
  },
  topSafeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  searchHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 10,
    marginBottom: 10,
  },
  headerBackBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  searchInputBox: {
    flex: 1,
    height: 46,
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  mapSearchInput: {
    flex: 1,
    fontSize: 14,
    color: '#120D26',
    fontWeight: '500',
    paddingVertical: 0,
    marginRight: 6,
  },
  locateBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  categoryChipsWrap: {
    paddingLeft: 16,
  },
  categoryScroll: {
    gap: 10,
    paddingRight: 20,
    paddingBottom: 6,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3C3E56',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  liveLocationPill: {
    marginHorizontal: 16,
    marginTop: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  gpsStatusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  liveLocationText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#120D26',
  },
  coordsHint: {
    fontSize: 10,
    color: '#747688',
    fontWeight: '600',
  },
  rightControls: {
    position: 'absolute',
    right: 16,
    bottom: 148,
    alignItems: 'center',
    gap: 10,
    zIndex: 10,
  },
  controlFab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  zoomGroup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  zoomBtn: {
    width: 44,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomBtnTop: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF0F4',
  },
  bottomCardWrapper: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  floatingCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 10,
    shadowColor: '#120D26',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  cardThumb: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardDateText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5669FF',
    flex: 1,
    marginRight: 6,
  },
  cardRightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  distancePill: {
    backgroundColor: '#EEF0FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  distancePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5669FF',
  },
  cardTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#120D26',
    lineHeight: 19,
    marginBottom: 6,
  },
  cardLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardLocText: {
    fontSize: 12,
    color: '#747688',
    flex: 1,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#120D26',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  emptyCardText: {
    fontSize: 13,
    color: '#747688',
    flex: 1,
    marginRight: 10,
  },
  resetMapBtn: {
    backgroundColor: '#EEF0FF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  resetMapBtnText: {
    color: '#5669FF',
    fontSize: 12,
    fontWeight: '700',
  },
});
