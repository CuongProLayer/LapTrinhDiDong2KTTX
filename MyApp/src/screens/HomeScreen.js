import React, { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
  Modal,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import DrawerMenu from '../components/DrawerMenu';
import InviteIllustration from '../components/InviteIllustration';
import FilterModal from '../components/FilterModal';
import { initialEventsData, availableCities } from '../data/eventsData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const categories = [
  { id: 'sports', name: 'Sports', color: '#F0635A', iconType: 'ion', iconName: 'basketball' },
  { id: 'music', name: 'Music', color: '#F59762', iconType: 'ion', iconName: 'musical-notes' },
  { id: 'food', name: 'Food', color: '#29D697', iconType: 'ion', iconName: 'restaurant' },
  { id: 'art', name: 'Art', color: '#46CDFB', iconType: 'ion', iconName: 'color-palette' },
];

export default function HomeScreen({
  onSelectEvent,
  onSignOut,
  initialDrawerOpen = false,
  onNavigateToSearch,
  onNavigateToMap,
  onNavigateToEvents,
  onNavigateToBookmarkedEvents,
  onNavigateToProfile,
  onNavigateToNotifications,
  onNavigateToInvite,
  events = initialEventsData,
  bookmarkedIds = ['1', '2'],
  onToggleBookmark,
  onCreateEvent,
  userProfile = { name: 'Ashfak Sayem', isPro: false },
  onUpgradePro,
  detectedCity = '',
  onDetectedCity,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('All Locations');
  const [gpsCityLabel, setGpsCityLabel] = useState(detectedCity);
  const [isLocating, setIsLocating] = useState(false);
  const [activeTab, setActiveTab] = useState('explore');
  const [isDrawerOpen, setIsDrawerOpen] = useState(initialDrawerOpen);
  const [selectedDrawerItem, setSelectedDrawerItem] = useState('profile');
  const [isCityPickerOpen, setIsCityPickerOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [infoModal, setInfoModal] = useState(null);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [priceFilter, setPriceFilter] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newPrice, setNewPrice] = useState('50');
  const [newCategory, setNewCategory] = useState('music');
  const [localEvents, setLocalEvents] = useState(events);
  const [localBookmarks, setLocalBookmarks] = useState(bookmarkedIds);

  const effectiveEvents = onCreateEvent ? events : localEvents;
  const effectiveBookmarks = onToggleBookmark ? bookmarkedIds : localBookmarks;
  const headerCityLabel =
    selectedCity === 'All Locations' && (gpsCityLabel || detectedCity)
      ? gpsCityLabel || detectedCity
      : selectedCity;

  const handleUseCurrentGps = async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Vui lòng cấp quyền Vị trí để cập nhật GPS hiện tại.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const places = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      const place = places?.[0];
      const cityText =
        [place?.district || place?.subregion, place?.city || place?.region]
          .filter(Boolean)
          .join(', ') ||
        `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`;
      setGpsCityLabel(cityText);
      setSelectedCity('All Locations');
      if (onDetectedCity) onDetectedCity(cityText);
      setIsCityPickerOpen(false);
    } catch {
      alert('Không thể lấy vị trí GPS lúc này.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleToggleBookmark = (id) => {
    if (onToggleBookmark) {
      onToggleBookmark(id);
    } else {
      setLocalBookmarks((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    }
  };

  const filteredEvents = useMemo(() => {
    return effectiveEvents.filter((ev) => {
      const catOk = activeCategory === 'all' || ev.category === activeCategory;
      const cityOk =
        selectedCity === 'All Locations' ||
        ev.city === selectedCity ||
        ev.address?.includes(selectedCity);
      const priceOk =
        !priceFilter ||
        ((ev.price ?? 50) >= priceFilter.min && (ev.price ?? 50) <= priceFilter.max);
      return catOk && cityOk && priceOk;
    });
  }, [effectiveEvents, activeCategory, selectedCity, priceFilter]);

  const handleSaveNewEvent = () => {
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) {
      alert('Vui lòng nhập tên sự kiện!');
      return;
    }
    const created = {
      id: String(Date.now()),
      title: cleanTitle,
      date: '20 June, 2026',
      shortDate: 'Sat, Jun 20 • 7:00 PM',
      time: 'Saturday, 7:00PM - 10:00PM',
      dateDay: '20',
      dateMonth: 'JUNE',
      location: newLocation.trim() || 'Central Hall',
      address: `${newLocation.trim() || 'Central Hall'} - ${
        selectedCity === 'All Locations' ? 'New York, USA' : selectedCity
      }`,
      city: selectedCity === 'All Locations' ? 'New York, USA' : selectedCity,
      category: newCategory,
      type: newCategory === 'art' ? 'mothersday' : newCategory === 'sports' ? 'sneakers' : 'gala',
      price: Math.max(0, parseInt(newPrice, 10) || 50),
      attendees: 1,
      organizer: userProfile.name || 'Ashfak Sayem',
      description: `Sự kiện ${cleanTitle} vừa được tạo mới trên EventHub.`,
      pin: { x: 165, y: 245, color: '#5669FF', iconType: newCategory },
    };
    if (onCreateEvent) {
      onCreateEvent(created);
    } else {
      setLocalEvents((prev) => [created, ...prev]);
    }
    setNewTitle('');
    setNewLocation('');
    setNewPrice('50');
    setIsCreateModalOpen(false);
    alert('Đã tạo sự kiện mới thành công!');
  };

  // Animation values for 3D Drawer Effect
  const drawerAnim = useRef(new Animated.Value(initialDrawerOpen ? 1 : 0)).current;

  const toggleDrawer = () => {
    if (isDrawerOpen) {
      Animated.timing(drawerAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => setIsDrawerOpen(false));
    } else {
      setIsDrawerOpen(true);
      Animated.timing(drawerAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    }
  };

  const mainScreenTranslateX = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SCREEN_WIDTH * 0.68],
  });

  const mainScreenScale = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.84],
  });

  const mainScreenBorderRadius = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 32],
  });

  return (
    <View style={styles.container}>
      {/* Drawer Menu in the background */}
      <View style={styles.drawerWrapper}>
        <DrawerMenu
          activeItem={selectedDrawerItem}
          userName={userProfile.name}
          isPro={userProfile.isPro}
          bookmarkCount={effectiveBookmarks.length}
          onSelectItem={(itemId) => {
            setSelectedDrawerItem(itemId);
            toggleDrawer();
            if (itemId === 'profile' && onNavigateToProfile) {
              onNavigateToProfile();
            } else if (itemId === 'messages' && onNavigateToNotifications) {
              onNavigateToNotifications();
            } else if (itemId === 'calendar' && onNavigateToEvents) {
              onNavigateToEvents();
            } else if (itemId === 'bookmark') {
              if (onNavigateToBookmarkedEvents) {
                onNavigateToBookmarkedEvents();
              } else if (onNavigateToEvents) {
                onNavigateToEvents();
              }
            } else if (itemId === 'contact' || itemId === 'settings' || itemId === 'faq') {
              setInfoModal(itemId);
            }
          }}
          onSignOut={onSignOut}
          onUpgradePro={() => {
            toggleDrawer();
            setInfoModal('pro');
          }}
        />
      </View>

      {/* Main Screen Content with 3D Slide Scale */}
      <Animated.View
        style={[
          styles.mainScreen,
          {
            transform: [
              { translateX: mainScreenTranslateX },
              { scale: mainScreenScale },
            ],
            borderRadius: mainScreenBorderRadius,
          },
        ]}
      >
        {/* If drawer is open, clicking anywhere on the main screen closes drawer */}
        {isDrawerOpen && (
          <TouchableOpacity
            style={styles.drawerOverlay}
            activeOpacity={1}
            onPress={toggleDrawer}
          />
        )}

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
        >
          {/* Royal Blue Curved Header */}
          <View style={styles.header}>
            <SafeAreaView edges={['top']}>
              {/* Top Row: Drawer Menu, Location, Bell */}
              <View style={styles.topRow}>
                <TouchableOpacity onPress={toggleDrawer} style={styles.menuIconBtn}>
                  <Feather name="menu" size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.locationContainer}
                  activeOpacity={0.8}
                  onPress={() => setIsCityPickerOpen(true)}
                >
                  <View style={styles.locationDropdownRow}>
                    <Text style={styles.locationLabel}>Current Location</Text>
                    <Feather name="chevron-down" size={14} color="#D2D6FF" />
                  </View>
                  <Text style={styles.locationCity} numberOfLines={1}>
                    {headerCityLabel}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.bellBtn}
                  activeOpacity={0.8}
                  onPress={onNavigateToNotifications}
                >
                  <Feather name="bell" size={20} color="#FFFFFF" />
                  <View style={styles.bellBadge} />
                </TouchableOpacity>
              </View>

              {/* Search & Filter Bar */}
              <View style={styles.searchRow}>
                <TouchableOpacity
                  style={styles.searchBar}
                  activeOpacity={0.85}
                  onPress={onNavigateToSearch}
                >
                  <Feather name="search" size={20} color="#FFFFFF" style={styles.searchIcon} />
                  <View style={styles.searchDivider} />
                  <Text style={[styles.searchInput, { color: 'rgba(255, 255, 255, 0.75)', paddingTop: 2 }]}>
                    Search...
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.filterBtn}
                  activeOpacity={0.85}
                  onPress={() => setIsFilterModalOpen(true)}
                >
                  <View style={styles.filterIconCircle}>
                    <Ionicons name="options" size={14} color="#5669FF" />
                  </View>
                  <Text style={styles.filterText}>Filters</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>

            {/* Category Chips Overlapping Header Bottom */}
            <View style={styles.categoryOuter}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
              >
                {categories.map((cat) => {
                  const isSelected = activeCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() =>
                        setActiveCategory((prev) => (prev === cat.id ? 'all' : cat.id))
                      }
                      activeOpacity={0.8}
                      style={[
                        styles.categoryChip,
                        { backgroundColor: cat.color },
                        isSelected && styles.categoryChipSelected,
                      ]}
                    >
                      <Ionicons name={cat.iconName} size={16} color="#FFFFFF" />
                      <Text style={styles.categoryText}>{cat.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>

          {/* Section: Upcoming Events */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Upcoming Events
              {activeCategory !== 'all' ? ` (${activeCategory})` : ''}
            </Text>
            <TouchableOpacity
              style={styles.seeAllBtn}
              activeOpacity={0.7}
              onPress={onNavigateToEvents}
            >
              <Text style={styles.seeAllText}>See All</Text>
              <Feather name="play" size={10} color="#747688" style={{ marginLeft: 3 }} />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.eventsScroll}
          >
            {filteredEvents.length === 0 ? (
              <View style={styles.emptyFilterCard}>
                <Text style={styles.emptyFilterText}>
                  Không có sự kiện khớp bộ lọc hiện tại.
                </Text>
                <TouchableOpacity
                  style={styles.clearFilterBtn}
                  onPress={() => {
                    setActiveCategory('all');
                    setSelectedCity('All Locations');
                    setPriceFilter(null);
                  }}
                >
                  <Text style={styles.clearFilterText}>Đặt lại bộ lọc</Text>
                </TouchableOpacity>
              </View>
            ) : (
              filteredEvents.map((ev, index) => {
                const isSaved = effectiveBookmarks.includes(ev.id);
                const imgSource =
                  index % 2 === 0
                    ? require('../../assets/concert.jpg')
                    : {
                        uri: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400',
                      };
                return (
                  <TouchableOpacity
                    key={ev.id}
                    onPress={() => onSelectEvent && onSelectEvent(ev)}
                    activeOpacity={0.9}
                    style={styles.eventCard}
                  >
                    <View style={styles.eventImageWrap}>
                      <Image
                        source={imgSource}
                        style={styles.eventCardImg}
                        resizeMode="cover"
                      />

                      {/* Date Badge */}
                      <View style={styles.dateBadge}>
                        <Text style={styles.dateDay}>{ev.dateDay || '10'}</Text>
                        <Text style={styles.dateMonth}>{ev.dateMonth || 'JUNE'}</Text>
                      </View>

                      {/* Interactive Bookmark Button */}
                      <TouchableOpacity
                        style={styles.cardBookmark}
                        activeOpacity={0.8}
                        onPress={() => handleToggleBookmark(ev.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name={isSaved ? 'bookmark' : 'bookmark-outline'}
                          size={15}
                          color="#EB5757"
                        />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {ev.title}
                    </Text>

                    {/* Attendees Row */}
                    <View style={styles.attendeesRow}>
                      <Image
                        source={require('../../assets/user_avatar.png')}
                        style={[styles.smallAvatar, { zIndex: 3 }]}
                      />
                      <Image
                        source={{
                          uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
                        }}
                        style={[styles.smallAvatar, { marginLeft: -8, zIndex: 2 }]}
                      />
                      <Image
                        source={{
                          uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                        }}
                        style={[styles.smallAvatar, { marginLeft: -8, zIndex: 1 }]}
                      />
                      <Text style={styles.goingNumber}>+{ev.attendees || 20} Going</Text>
                    </View>

                    {/* Location */}
                    <View style={styles.cardLocationRow}>
                      <Feather name="map-pin" size={13} color="#747688" />
                      <Text style={styles.cardLocationText} numberOfLines={1}>
                        {ev.address || ev.location}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          {/* Section: Invite Your Friends Banner */}
          <View style={styles.inviteBanner}>
            <View style={styles.inviteLeft}>
              <Text style={styles.inviteTitle}>Invite your friends</Text>
              <Text style={styles.inviteSubtitle}>Get $20 for ticket</Text>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.invitePillBtn}
                onPress={onNavigateToInvite}
              >
                <Text style={styles.invitePillText}>INVITE</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inviteRight}>
              <InviteIllustration width={115} height={90} />
            </View>
          </View>

          {/* Section: Nearby You */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby You</Text>
            <TouchableOpacity
              style={styles.seeAllBtn}
              activeOpacity={0.7}
              onPress={onNavigateToEvents}
            >
              <Text style={styles.seeAllText}>See All</Text>
              <Feather name="play" size={10} color="#747688" style={{ marginLeft: 3 }} />
            </TouchableOpacity>
          </View>

          {/* Nearby preview cards */}
          {(filteredEvents.length > 0 ? filteredEvents.slice(0, 2) : effectiveEvents.slice(0, 1)).map(
            (nearbyEv) => (
              <TouchableOpacity
                key={`nearby-${nearbyEv.id}`}
                onPress={() => onSelectEvent && onSelectEvent(nearbyEv)}
                activeOpacity={0.9}
                style={styles.nearbyCard}
              >
                <Image
                  source={require('../../assets/concert.jpg')}
                  style={styles.nearbyImg}
                />
                <View style={styles.nearbyContent}>
                  <Text style={styles.nearbyDate}>
                    {nearbyEv.shortDate || nearbyEv.date}
                  </Text>
                  <Text style={styles.nearbyTitle} numberOfLines={1}>
                    {nearbyEv.title}
                  </Text>
                  <View style={styles.cardLocationRow}>
                    <Feather name="map-pin" size={12} color="#747688" />
                    <Text style={styles.cardLocationText} numberOfLines={1}>
                      {nearbyEv.address || nearbyEv.location}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            )
          )}
        </ScrollView>

        {/* Bottom Tab Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            onPress={() => setActiveTab('explore')}
            style={styles.tabBtn}
          >
            <Feather
              name="compass"
              size={22}
              color={activeTab === 'explore' ? '#5669FF' : '#747688'}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === 'explore' && styles.tabLabelActive,
              ]}
            >
              Explore
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setActiveTab('events');
              if (onNavigateToEvents) onNavigateToEvents();
            }}
            style={styles.tabBtn}
          >
            <Feather
              name="calendar"
              size={22}
              color={activeTab === 'events' ? '#5669FF' : '#747688'}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === 'events' && styles.tabLabelActive,
              ]}
            >
              Events
            </Text>
          </TouchableOpacity>

          {/* Center Floating Plus Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.centerPlusBtn}
            onPress={() => setIsCreateModalOpen(true)}
          >
            <Feather name="plus" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setActiveTab('map');
              if (onNavigateToMap) onNavigateToMap();
            }}
            style={styles.tabBtn}
          >
            <Feather
              name="map-pin"
              size={22}
              color={activeTab === 'map' ? '#5669FF' : '#747688'}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === 'map' && styles.tabLabelActive,
              ]}
            >
              Map
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setActiveTab('profile');
              if (onNavigateToProfile) onNavigateToProfile();
            }}
            style={styles.tabBtn}
          >
            <Feather
              name="user"
              size={22}
              color={activeTab === 'profile' ? '#5669FF' : '#747688'}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === 'profile' && styles.tabLabelActive,
              ]}
            >
              Profile
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* City Picker Modal */}
      <Modal
        visible={isCityPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCityPickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Chọn khu vực</Text>
            <TouchableOpacity
              style={[styles.modalOptionRow, { backgroundColor: '#EEF0FF', marginBottom: 8 }]}
              onPress={handleUseCurrentGps}
              disabled={isLocating}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="locate" size={18} color="#5669FF" />
                <Text style={[styles.modalOptionText, { color: '#5669FF', fontWeight: '700' }]}>
                  {isLocating ? 'Đang lấy GPS...' : 'Cập nhật vị trí GPS hiện tại'}
                </Text>
              </View>
            </TouchableOpacity>
            {availableCities.map((city) => {
              const active = selectedCity === city;
              return (
                <TouchableOpacity
                  key={city}
                  style={[styles.modalOptionRow, active && styles.modalOptionRowActive]}
                  onPress={() => {
                    setSelectedCity(city);
                    setIsCityPickerOpen(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, active && styles.modalOptionTextActive]}>
                    {city}
                  </Text>
                  {active && <Feather name="check" size={18} color="#5669FF" />}
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setIsCityPickerOpen(false)}
            >
              <Text style={styles.modalCloseText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Home Filter Modal */}
      <Modal
        visible={isFilterModalOpen}
        animationType="slide"
        onRequestClose={() => setIsFilterModalOpen(false)}
      >
        <FilterModal
          onClose={() => setIsFilterModalOpen(false)}
          onReset={() => {
            setActiveCategory('all');
            setSelectedCity('All Locations');
            setPriceFilter(null);
          }}
          onApply={(filters) => {
            if (filters.category) {
              setActiveCategory(filters.category === 'party' ? 'food' : filters.category);
            }
            if (filters.location) {
              setSelectedCity(filters.location);
            }
            if (filters.priceRange) {
              setPriceFilter(filters.priceRange);
            }
            setIsFilterModalOpen(false);
          }}
        />
      </Modal>

      {/* Create New Event Modal */}
      <Modal
        visible={isCreateModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsCreateModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Tạo sự kiện mới</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Tên sự kiện (vd: Acoustic Night)"
              placeholderTextColor="#9CA3AF"
              value={newTitle}
              onChangeText={setNewTitle}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Địa điểm (vd: District 1, HCMC)"
              placeholderTextColor="#9CA3AF"
              value={newLocation}
              onChangeText={setNewLocation}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Giá vé ($)"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={newPrice}
              onChangeText={setNewPrice}
            />
            <View style={styles.modalCatRow}>
              {categories.map((cat) => {
                const selected = newCategory === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setNewCategory(cat.id)}
                    style={[
                      styles.modalCatChip,
                      selected && { backgroundColor: cat.color, borderColor: cat.color },
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalCatText,
                        selected && { color: '#FFFFFF' },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsCreateModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>Huỷ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalPrimaryBtn}
                onPress={handleSaveNewEvent}
              >
                <Text style={styles.modalPrimaryText}>Tạo sự kiện</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Drawer Functional Modals (Settings / Contact / FAQ / Upgrade Pro) */}
      <Modal
        visible={!!infoModal}
        transparent
        animationType="fade"
        onRequestClose={() => setInfoModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {infoModal === 'settings' && (
              <>
                <Text style={styles.modalTitle}>Settings</Text>
                <View style={styles.settingRow}>
                  <Text style={styles.settingLabel}>Thông báo sự kiện mới</Text>
                  <Switch
                    value={pushEnabled}
                    onValueChange={setPushEnabled}
                    trackColor={{ false: '#E0E0E0', true: '#5669FF' }}
                  />
                </View>
                <View style={styles.settingRow}>
                  <Text style={styles.settingLabel}>Định vị sự kiện gần bạn</Text>
                  <Switch
                    value={locationEnabled}
                    onValueChange={setLocationEnabled}
                    trackColor={{ false: '#E0E0E0', true: '#5669FF' }}
                  />
                </View>
              </>
            )}
            {infoModal === 'contact' && (
              <>
                <Text style={styles.modalTitle}>Contact Us</Text>
                <Text style={styles.infoBodyText}>
                  Email hỗ trợ: support@eventhub.demo{'\n'}
                  Hotline: 1900 6868 (8:00 - 21:00){'\n'}
                  Địa chỉ: 36 Guild Street, London
                </Text>
              </>
            )}
            {infoModal === 'faq' && (
              <>
                <Text style={styles.modalTitle}>Helps & FAQs</Text>
                <Text style={styles.infoBodyText}>
                  • Làm sao đặt vé? Chọn sự kiện → bấm BUY TICKET.{'\n'}
                  • Làm sao lưu sự kiện? Bấm biểu tượng Bookmark ở góc thẻ.{'\n'}
                  • Làm sao lọc theo danh mục? Chọn Sports/Music/Food/Art hoặc bấm Filters.
                </Text>
              </>
            )}
            {infoModal === 'pro' && (
              <>
                <Text style={styles.modalTitle}>EventHub Pro</Text>
                <Text style={styles.infoBodyText}>
                  Mở khoá ưu đãi giảm 20% mọi vé sự kiện, đặt chỗ VIP và thông báo sớm.
                </Text>
                <TouchableOpacity
                  style={[styles.modalPrimaryBtn, { marginBottom: 10, width: '100%' }]}
                  onPress={() => {
                    if (onUpgradePro) onUpgradePro();
                    setInfoModal(null);
                    alert('Đã kích hoạt tài khoản EventHub Pro!');
                  }}
                >
                  <Text style={styles.modalPrimaryText}>
                    {userProfile.isPro ? 'Đang sử dụng Pro' : 'Kích hoạt Pro miễn phí'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setInfoModal(null)}
            >
              <Text style={styles.modalCloseText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  drawerWrapper: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  mainScreen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: -8, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 12,
  },
  drawerOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 99,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingBottom: 95,
  },
  header: {
    backgroundColor: '#4A5AE8',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 22,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  menuIconBtn: {
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  locationContainer: {
    alignItems: 'center',
  },
  locationDropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationLabel: {
    fontSize: 12,
    color: '#D2D6FF',
  },
  locationCity: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00F8FF',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
  },
  filterIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryOuter: {
    marginTop: 6,
    marginHorizontal: -20,
  },
  categoryScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  categoryChipSelected: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 22,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#120D26',
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 14,
    color: '#747688',
  },
  eventsScroll: {
    paddingHorizontal: 20,
    gap: 16,
  },
  eventCard: {
    width: 235,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 10,
    shadowColor: '#5669FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0F2F6',
  },
  eventImageWrap: {
    width: '100%',
    height: 130,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 12,
  },
  eventCardImg: {
    width: '100%',
    height: '100%',
  },
  dateBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  dateDay: {
    color: '#EB5757',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
  },
  dateMonth: {
    color: '#EB5757',
    fontSize: 9,
    fontWeight: '700',
  },
  cardBookmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: 7,
    padding: 5,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 8,
  },
  attendeesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  smallAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  goingNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5669FF',
    marginLeft: 6,
  },
  cardLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardLocationText: {
    fontSize: 12,
    color: '#747688',
    flex: 1,
  },
  inviteBanner: {
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: '#D7FAFD',
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    overflow: 'hidden',
  },
  inviteLeft: {
    flex: 1,
  },
  inviteTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 4,
  },
  inviteSubtitle: {
    fontSize: 13,
    color: '#484D70',
    marginBottom: 10,
  },
  invitePillBtn: {
    backgroundColor: '#00F8FF',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  invitePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  inviteRight: {
    width: 115,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nearbyCard: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#5669FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F2F6',
    marginBottom: 16,
  },
  nearbyImg: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },
  nearbyContent: {
    flex: 1,
  },
  nearbyDate: {
    fontSize: 12,
    color: '#5669FF',
    fontWeight: '600',
    marginBottom: 4,
  },
  nearbyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 6,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 70,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingBottom: Platform.OS === 'ios' ? 14 : 0,
    paddingHorizontal: 6,
  },
  tabBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  tabLabel: {
    fontSize: 11,
    color: '#747688',
    marginTop: 3,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#5669FF',
    fontWeight: '700',
  },
  centerPlusBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#5669FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -24,
    shadowColor: '#5669FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  emptyFilterCard: {
    width: SCREEN_WIDTH - 40,
    backgroundColor: '#F8F9FF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyFilterText: {
    fontSize: 13,
    color: '#747688',
    marginBottom: 10,
  },
  clearFilterBtn: {
    backgroundColor: '#5669FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  clearFilterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 13, 38, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 14,
  },
  modalOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  modalOptionRowActive: {
    backgroundColor: '#F0F2FF',
  },
  modalOptionText: {
    fontSize: 14,
    color: '#3C3E56',
    fontWeight: '500',
  },
  modalOptionTextActive: {
    color: '#5669FF',
    fontWeight: '700',
  },
  modalCloseBtn: {
    marginTop: 10,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#F4F5F8',
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3C3E56',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E4DFDF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#120D26',
    marginBottom: 10,
  },
  modalCatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  modalCatChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4DFDF',
  },
  modalCatText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#747688',
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F4F5F8',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#747688',
  },
  modalPrimaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#5669FF',
    alignItems: 'center',
  },
  modalPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLabel: {
    fontSize: 14,
    color: '#120D26',
    fontWeight: '500',
  },
  infoBodyText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#484D70',
    marginBottom: 10,
  },
});
