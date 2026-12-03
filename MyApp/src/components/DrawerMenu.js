import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

const menuItems = [
  { id: 'profile', label: 'My Profile', icon: 'user' },
  { id: 'messages', label: 'Messages', icon: 'message-square', badge: '3' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'bookmark', label: 'Bookmark', icon: 'bookmark' },
  { id: 'contact', label: 'Contact Us', icon: 'mail' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'faq', label: 'Helps & FAQs', icon: 'help-circle' },
  { id: 'signout', label: 'Sign Out', icon: 'log-out' },
];

export default function DrawerMenu({
  activeItem = 'profile',
  userName = 'Ashfak Sayem',
  isPro = false,
  bookmarkCount = 0,
  onSelectItem,
  onSignOut,
  onUpgradePro,
}) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* User Profile Header */}
        <View style={styles.profileSection}>
          <Image
            source={require('../../assets/user_avatar.png')}
            style={styles.avatar}
          />
          <View style={styles.nameRow}>
            <Text style={styles.userName}>{userName}</Text>
            {isPro && (
              <View style={styles.proTag}>
                <Text style={styles.proTagText}>PRO</Text>
              </View>
            )}
          </View>
        </View>

        {/* Menu Items List */}
        <View style={styles.menuList}>
          {menuItems.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => {
                  if (item.id === 'signout' && onSignOut) {
                    onSignOut();
                  } else if (onSelectItem) {
                    onSelectItem(item.id);
                  }
                }}
                activeOpacity={0.7}
                style={[styles.menuRow, isActive && styles.menuRowActive]}
              >
                <View style={styles.iconWrap}>
                  <Feather
                    name={item.icon}
                    size={21}
                    color={isActive ? '#5669FF' : '#747688'}
                  />
                  {item.badge && (
                    <View style={styles.badgeWrap}>
                      <Text style={styles.badgeText}>{item.badge}</Text>
                    </View>
                  )}
                </View>

                  {item.id === 'bookmark' && bookmarkCount > 0 ? (
                    <View style={styles.menuBookmarkRow}>
                      <Text style={[styles.menuLabel, isActive && styles.menuLabelActive]}>
                        {item.label}
                      </Text>
                      <View style={styles.countPill}>
                        <Text style={styles.countPillText}>{bookmarkCount}</Text>
                      </View>
                    </View>
                  ) : (
                    <Text style={[styles.menuLabel, isActive && styles.menuLabelActive]}>
                      {item.label}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Upgrade Pro Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.upgradeBtn, isPro && styles.upgradeBtnActive]}
            onPress={onUpgradePro}
          >
            <MaterialCommunityIcons
              name="crown"
              size={20}
              color={isPro ? '#FFFFFF' : '#00D9F5'}
            />
            <Text style={[styles.upgradeText, isPro && { color: '#FFFFFF' }]}>
              {isPro ? 'Pro Activated' : 'Upgrade Pro'}
            </Text>
          </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 28,
    justifyContent: 'space-between',
  },
  profileSection: {
    marginBottom: 26,
  },
  avatar: {
    width: 66,
    height: 66,
    borderRadius: 33,
    marginBottom: 14,
    backgroundColor: '#F0F0F0',
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#120D26',
    letterSpacing: 0.2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proTag: {
    backgroundColor: '#5669FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  proTagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  menuBookmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countPill: {
    backgroundColor: '#EEF0FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countPillText: {
    color: '#5669FF',
    fontSize: 11,
    fontWeight: '700',
  },
  upgradeBtnActive: {
    backgroundColor: '#5669FF',
  },
  menuList: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  menuRowActive: {
    backgroundColor: '#F5F6FE',
    paddingHorizontal: 8,
  },
  iconWrap: {
    width: 32,
    alignItems: 'flex-start',
    position: 'relative',
  },
  badgeWrap: {
    position: 'absolute',
    top: -5,
    right: 4,
    backgroundColor: '#FF8A00',
    borderRadius: 8,
    width: 15,
    height: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  menuLabel: {
    fontSize: 16,
    color: '#120D26',
    fontWeight: '500',
    marginLeft: 8,
  },
  menuLabelActive: {
    color: '#5669FF',
    fontWeight: '700',
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D7FAFD',
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 16,
  },
  upgradeText: {
    color: '#00D9F5',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 10,
  },
});
