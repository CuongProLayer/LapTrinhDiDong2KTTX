import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const screens = [
  { id: 'splash', label: '1. Splash' },
  { id: 'onboard1', label: '2. Onboard 1' },
  { id: 'onboard2', label: '3. Onboard 2' },
  { id: 'onboard3', label: '4. Onboard 3' },
  { id: 'signin', label: '5. Sign In' },
  { id: 'signup', label: '6. Sign Up' },
  { id: 'verification', label: '7. Verification' },
  { id: 'resetpassword', label: '8. Reset Pass' },
  { id: 'home', label: '9. Home' },
  { id: 'eventdetails', label: '10. Event Details' },
  { id: 'drawermenu', label: '11. Menu White' },
  { id: 'search', label: '12. Search (White)' },
  { id: 'map', label: '13. Map View' },
  { id: 'events', label: '14. See All Events' },
  { id: 'emptyevents', label: '15. Empty Events' },
  { id: 'filter', label: '16. Filter Screen' },
  { id: 'myprofile', label: '17. My Profile' },
  { id: 'organizerprofile', label: '18. Org Profile (About)' },
  { id: 'organizer_event', label: '19. Org Profile (Event)' },
  { id: 'organizer_review', label: '20. Org Profile (Review)' },
  { id: 'notifications', label: '21. Notifications', isNew: true },
  { id: 'emptynotifications', label: '22. Empty Notification', isNew: true },
  { id: 'invitefriend', label: '23. Invite Friend v1', isNew: true },
  { id: 'share', label: '24. Share Modal', isNew: true },
];

export default function DemoSwitcher({ currentScreen, onSelectScreen }) {
  const [isOpen, setIsOpen] = useState(false);
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const currentOffset = useRef({ x: 0, y: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset(currentOffset.current);
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        pan.flattenOffset();
        const nextX = Math.max(
          -(SCREEN_WIDTH - 140),
          Math.min(0, currentOffset.current.x + gestureState.dx)
        );
        const nextY = Math.max(
          -(SCREEN_HEIGHT - 180),
          Math.min(70, currentOffset.current.y + gestureState.dy)
        );
        currentOffset.current = { x: nextX, y: nextY };
        pan.setValue({ x: nextX, y: nextY });

        if (Math.abs(gestureState.dx) < 6 && Math.abs(gestureState.dy) < 6) {
          setIsOpen(true);
        }
      },
    })
  ).current;

  if (isOpen) {
    return (
      <View style={styles.overlayWrapper}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        />
        <View style={styles.panel}>
          <View style={styles.panelHeader}>
            <View style={styles.titleContainer}>
              <Feather name="layers" size={16} color="#5669FF" />
              <Text style={styles.headerText}>Trọn bộ 24 màn hình Figma</Text>
            </View>
            <TouchableOpacity onPress={() => setIsOpen(false)} style={styles.closeBtn}>
              <Feather name="x" size={18} color="#747688" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollArea}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContainer}
          >
            {screens.map((item) => {
              const active = currentScreen === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => {
                    onSelectScreen(item.id);
                    setIsOpen(false);
                  }}
                  activeOpacity={0.8}
                  style={[styles.screenTab, active && styles.screenTabActive]}
                >
                  <Text
                    style={[styles.screenTabText, active && styles.screenTabTextActive]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                  {item.isNew && (
                    <View style={[styles.newBadge, active && styles.newBadgeActive]}>
                      <Text style={[styles.newBadgeText, active && styles.newBadgeTextActive]}>
                        Mới
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    );
  }

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.floatingAnchor,
        { transform: [{ translateX: pan.x }, { translateY: pan.y }] },
      ]}
    >
      <View style={styles.floatingTrigger}>
        <View style={styles.badgeCircle}>
          <Text style={styles.badgeNumber}>24</Text>
        </View>
        <Feather name="layers" size={13} color="#FFFFFF" />
        <Text style={styles.triggerText}>Màn hình</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlayWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 13, 38, 0.35)',
  },
  floatingAnchor: {
    position: 'absolute',
    bottom: 94,
    right: 14,
    zIndex: 9999,
  },
  floatingTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(18, 13, 38, 0.88)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  badgeCircle: {
    backgroundColor: '#5669FF',
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  badgeNumber: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  triggerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },
  panel: {
    width: '100%',
    maxHeight: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#E8ECFD',
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#120D26',
  },
  closeBtn: {
    padding: 4,
  },
  scrollArea: {
    maxHeight: 300,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 4,
  },
  screenTab: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#F4F5F9',
    marginBottom: 2,
  },
  screenTabActive: {
    backgroundColor: '#5669FF',
  },
  screenTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3C3E56',
    flex: 1,
  },
  screenTabTextActive: {
    color: '#FFFFFF',
  },
  newBadge: {
    backgroundColor: '#00F8FF',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 4,
  },
  newBadgeActive: {
    backgroundColor: '#FFFFFF',
  },
  newBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#120D26',
  },
  newBadgeTextActive: {
    color: '#5669FF',
  },
});
