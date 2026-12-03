import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import PrimaryButton from '../components/PrimaryButton';
import { initialEventsData } from '../data/eventsData';

export default function EventDetailsScreen({
  event = initialEventsData[0],
  isBookmarked = false,
  onToggleBookmark,
  onBack,
  onBuyTicket,
  onPressOrganizer,
  onPressInvite,
  onPressShare,
}) {
  const [localBookmarked, setLocalBookmarked] = useState(isBookmarked);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [ticketQty, setTicketQty] = useState(1);
  const [purchasedCount, setPurchasedCount] = useState(0);

  const activeEvent = event || initialEventsData[0];
  const effectiveBookmark = onToggleBookmark ? isBookmarked : localBookmarked;
  const unitPrice = activeEvent.price ?? 120;

  const handleBookmarkPress = () => {
    if (onToggleBookmark) {
      onToggleBookmark(activeEvent.id);
    } else {
      setLocalBookmarked((prev) => !prev);
    }
  };

  const handleConfirmPurchase = () => {
    const total = unitPrice * ticketQty;
    setPurchasedCount((prev) => prev + ticketQty);
    setIsTicketModalOpen(false);
    if (onBuyTicket) {
      onBuyTicket(activeEvent, ticketQty, total);
    } else {
      alert(`Đã mua ${ticketQty} vé (${activeEvent.title}) thành công — $${total}!`);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        {/* Hero Image Section */}
        <View style={styles.heroWrapper}>
          <Image
            source={require('../../assets/concert.jpg')}
            style={styles.heroImage}
            resizeMode="cover"
          />

          {/* Top Bar Overlay */}
          <SafeAreaView edges={['top']} style={styles.topBarSafe}>
            <View style={styles.topBar}>
              <TouchableOpacity
                onPress={onBack}
                activeOpacity={0.7}
                style={styles.navBtn}
              >
                <Feather name="arrow-left" size={24} color="#FFFFFF" />
              </TouchableOpacity>

              <Text style={styles.screenTitle}>Event Details</Text>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                {onPressShare && (
                  <TouchableOpacity
                    onPress={onPressShare}
                    activeOpacity={0.7}
                    style={styles.bookmarkBtn}
                  >
                    <Feather name="share-2" size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={handleBookmarkPress}
                  activeOpacity={0.7}
                  style={styles.bookmarkBtn}
                >
                  <Ionicons
                    name={effectiveBookmark ? 'bookmark' : 'bookmark-outline'}
                    size={19}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>

          {/* Overlapping Floating Attendees Card */}
          <View style={styles.attendeesCard}>
            <View style={styles.avatarsRow}>
              <Image
                source={require('../../assets/user_avatar.png')}
                style={[styles.miniAvatar, { zIndex: 3 }]}
              />
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
                }}
                style={[styles.miniAvatar, { marginLeft: -10, zIndex: 2 }]}
              />
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                }}
                style={[styles.miniAvatar, { marginLeft: -10, zIndex: 1 }]}
              />
              <Text style={styles.goingText}>
                +{(activeEvent.attendees || 20) + purchasedCount} Going
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.inviteBtn}
              onPress={onPressInvite}
            >
              <Text style={styles.inviteBtnText}>Invite</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content Details Body */}
        <View style={styles.bodyContent}>
          {/* Big Title */}
          <Text style={styles.eventTitle}>{activeEvent.title}</Text>

          {/* Info Row 1: Date & Time */}
          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <Feather name="calendar" size={22} color="#5669FF" />
            </View>
            <View style={styles.infoTexts}>
              <Text style={styles.infoTitle}>
                {activeEvent.date || '14 December, 2021'}
              </Text>
              <Text style={styles.infoSubtitle}>
                {activeEvent.time || activeEvent.shortDate || 'Tuesday, 4:00PM - 9:00PM'}
              </Text>
            </View>
          </View>

          {/* Info Row 2: Location */}
          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <Feather name="map-pin" size={22} color="#5669FF" />
            </View>
            <View style={styles.infoTexts}>
              <Text style={styles.infoTitle}>
                {activeEvent.location || 'Gala Convention Center'}
              </Text>
              <Text style={styles.infoSubtitle}>
                {activeEvent.address || '36 Guild Street London, UK'}
              </Text>
            </View>
          </View>

          {/* Info Row 3: Organizer */}
          <View style={styles.organizerRow}>
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
              activeOpacity={0.7}
              onPress={onPressOrganizer}
            >
              <Image
                source={require('../../assets/user_avatar.png')}
                style={styles.organizerAvatar}
              />
              <View style={styles.infoTexts}>
                <Text style={styles.infoTitle}>
                  {activeEvent.organizer || 'Ashfak Sayem'}
                </Text>
                <Text style={styles.infoSubtitle}>Organizer</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsFollowing(!isFollowing)}
              activeOpacity={0.8}
              style={[
                styles.followBtn,
                isFollowing && styles.followingBtn,
              ]}
            >
              <Text
                style={[
                  styles.followBtnText,
                  isFollowing && styles.followingBtnText,
                ]}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Section: About Event */}
          <View style={styles.aboutSection}>
            <Text style={styles.aboutHeading}>About Event</Text>
            <Text
              style={styles.aboutText}
              numberOfLines={isAboutExpanded ? undefined : 3}
            >
              {activeEvent.description ||
                'Enjoy your favorite dishes and a lovely time with your friends and family. Food from local food trucks will be available for purchase.'}{' '}
              <Text
                style={styles.readMoreText}
                onPress={() => setIsAboutExpanded(!isAboutExpanded)}
              >
                {isAboutExpanded ? 'Read Less' : 'Read More...'}
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={styles.bottomBar}>
        <PrimaryButton
          title={
            purchasedCount > 0
              ? `BOOKED (${purchasedCount}) • BUY MORE $${unitPrice}`
              : `BUY TICKET $${unitPrice}`
          }
          onPress={() => setIsTicketModalOpen(true)}
          style={styles.buyButton}
        />
      </View>

      {/* Ticket Checkout Modal */}
      <Modal
        visible={isTicketModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsTicketModalOpen(false)}
      >
        <View style={styles.ticketBackdrop}>
          <View style={styles.ticketCard}>
            <Text style={styles.ticketModalTitle}>Đặt vé sự kiện</Text>
            <Text style={styles.ticketEventName} numberOfLines={2}>
              {activeEvent.title}
            </Text>
            <View style={styles.qtyRow}>
              <Text style={styles.qtyLabel}>Số lượng vé</Text>
              <View style={styles.qtyControls}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setTicketQty((q) => Math.max(1, q - 1))}
                >
                  <Feather name="minus" size={16} color="#120D26" />
                </TouchableOpacity>
                <Text style={styles.qtyVal}>{ticketQty}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setTicketQty((q) => Math.min(10, q + 1))}
                >
                  <Feather name="plus" size={16} color="#120D26" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng thanh toán</Text>
              <Text style={styles.totalPrice}>${unitPrice * ticketQty}</Text>
            </View>
            <View style={styles.ticketActionRow}>
              <TouchableOpacity
                style={styles.ticketCancelBtn}
                onPress={() => setIsTicketModalOpen(false)}
              >
                <Text style={styles.ticketCancelText}>Huỷ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ticketConfirmBtn}
                onPress={handleConfirmPurchase}
              >
                <Text style={styles.ticketConfirmText}>Xác nhận mua</Text>
              </TouchableOpacity>
            </View>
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
  scrollContent: {
    paddingBottom: 110,
  },
  heroWrapper: {
    position: 'relative',
    height: 270,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  topBarSafe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  navBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  screenTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  bookmarkBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  attendeesCard: {
    position: 'absolute',
    bottom: -22,
    left: 28,
    right: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 6,
  },
  avatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  goingText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#5669FF',
  },
  inviteBtn: {
    backgroundColor: '#5669FF',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 10,
  },
  inviteBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  bodyContent: {
    paddingHorizontal: 24,
    paddingTop: 42,
  },
  eventTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: '#120D26',
    lineHeight: 38,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(86, 105, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoTexts: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 3,
  },
  infoSubtitle: {
    fontSize: 12,
    color: '#747688',
  },
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 26,
  },
  organizerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 14,
  },
  followBtn: {
    backgroundColor: 'rgba(86, 105, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  followingBtn: {
    backgroundColor: '#5669FF',
  },
  followBtnText: {
    color: '#5669FF',
    fontSize: 12,
    fontWeight: '600',
  },
  followingBtnText: {
    color: '#FFFFFF',
  },
  aboutSection: {
    marginTop: 6,
  },
  aboutHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 10,
  },
  aboutText: {
    fontSize: 15,
    lineHeight: 25,
    color: '#747688',
  },
  readMoreText: {
    color: '#5669FF',
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 36,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  buyButton: {
    shadowColor: '#5669FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  ticketBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 13, 38, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  ticketModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 6,
  },
  ticketEventName: {
    fontSize: 14,
    color: '#747688',
    marginBottom: 16,
  },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  qtyLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#120D26',
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyVal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#120D26',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F6',
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 14,
    color: '#747688',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#5669FF',
  },
  ticketActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  ticketCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  ticketCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#747688',
  },
  ticketConfirmBtn: {
    flex: 1.4,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#5669FF',
    alignItems: 'center',
  },
  ticketConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
