import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';

const allInterestCatalog = [
  { id: '1', name: 'Games Online', color: '#5669FF' },
  { id: '2', name: 'Concert', color: '#EE544A' },
  { id: '3', name: 'Music', color: '#F59762' },
  { id: '4', name: 'Art', color: '#7D5FFF' },
  { id: '5', name: 'Movie', color: '#29D697' },
  { id: '6', name: 'Others', color: '#02C39A' },
  { id: '7', name: 'Sports', color: '#F0635A' },
  { id: '8', name: 'Food', color: '#26C6DA' },
];

const defaultBio =
  'Enjoy your favorite dishes and a lovely time with your friends and family. Food from local food trucks will be available for purchase.';

export default function MyProfileScreen({
  onBack,
  userProfile = { name: 'Ashfak Sayem', bio: defaultBio },
  onUpdateProfile,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localName, setLocalName] = useState(userProfile.name || 'Ashfak Sayem');
  const [localBio, setLocalBio] = useState(userProfile.bio || defaultBio);
  const [interests, setInterests] = useState(allInterestCatalog.slice(0, 6));
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isInterestOpen, setIsInterestOpen] = useState(false);
  const [draftName, setDraftName] = useState(localName);
  const [draftBio, setDraftBio] = useState(localBio);

  const displayName = onUpdateProfile ? userProfile.name : localName;
  const displayBio = onUpdateProfile && userProfile.bio ? userProfile.bio : localBio;

  const openEditProfile = () => {
    setDraftName(displayName);
    setDraftBio(displayBio);
    setIsEditOpen(true);
  };

  const handleSaveProfile = () => {
    const cleanName = draftName.trim() || 'Ashfak Sayem';
    const cleanBio = draftBio.trim() || defaultBio;
    setLocalName(cleanName);
    setLocalBio(cleanBio);
    if (onUpdateProfile) {
      onUpdateProfile({ name: cleanName, bio: cleanBio });
    }
    setIsEditOpen(false);
  };

  const toggleInterest = (item) => {
    setInterests((prev) =>
      prev.some((x) => x.id === item.id)
        ? prev.filter((x) => x.id !== item.id)
        : [...prev, item]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color="#120D26" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* User Avatar & Name */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarWrap}>
              <Image
                source={require('../../assets/user_avatar.png')}
                style={styles.avatarImg}
                resizeMode="cover"
              />
            </View>

            <Text style={styles.userName}>{displayName}</Text>

            {/* Stats: Following / Followers */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>350</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statItem}>
                <Text style={styles.statNumber}>346</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
            </View>

            {/* Edit Profile Button */}
            <TouchableOpacity
              style={styles.editProfileBtn}
              activeOpacity={0.8}
              onPress={openEditProfile}
            >
              <Feather name="edit" size={17} color="#5669FF" style={{ marginRight: 8 }} />
              <Text style={styles.editProfileText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          {/* Section: About Me */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Me</Text>
            <Text style={styles.aboutText} numberOfLines={isExpanded ? undefined : 3}>
              {displayBio}{' '}
              <Text
                style={styles.readMoreText}
                onPress={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? 'Read Less ˄' : 'Read More ˅'}
              </Text>
            </Text>
          </View>

          {/* Section: Interest */}
          <View style={styles.section}>
            <View style={styles.interestHeaderRow}>
              <Text style={styles.sectionTitle}>Interest</Text>
              <TouchableOpacity
                style={styles.changeInterestBtn}
                activeOpacity={0.75}
                onPress={() => setIsInterestOpen(true)}
              >
                <Feather name="edit-2" size={11} color="#5669FF" style={{ marginRight: 4 }} />
                <Text style={styles.changeInterestText}>CHANGE</Text>
              </TouchableOpacity>
            </View>

            {/* Interest Tags */}
            <View style={styles.tagsContainer}>
              {interests.map((tag) => (
                <View
                  key={tag.id}
                  style={[styles.interestChip, { backgroundColor: tag.color }]}
                >
                  <Text style={styles.interestChipText}>{tag.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsEditOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Chỉnh sửa hồ sơ</Text>
            <Text style={styles.inputLabel}>Tên hiển thị</Text>
            <TextInput
              style={styles.modalInput}
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Họ và tên"
            />
            <Text style={styles.inputLabel}>Giới thiệu (About Me)</Text>
            <TextInput
              style={[styles.modalInput, { height: 90, textAlignVertical: 'top' }]}
              value={draftBio}
              onChangeText={setDraftBio}
              multiline
              placeholder="Mô tả bản thân"
            />
            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsEditOpen(false)}
              >
                <Text style={styles.modalCancelText}>Huỷ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveProfile}
              >
                <Text style={styles.modalSaveText}>Lưu thay đổi</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Interests Modal */}
      <Modal
        visible={isInterestOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsInterestOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Chọn sở thích</Text>
            <View style={styles.tagsContainer}>
              {allInterestCatalog.map((item) => {
                const selected = interests.some((x) => x.id === item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => toggleInterest(item)}
                    style={[
                      styles.interestChip,
                      {
                        backgroundColor: selected ? item.color : '#F3F4F6',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.interestChipText,
                        !selected && { color: '#747688' },
                      ]}
                    >
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              style={[styles.modalSaveBtn, { marginTop: 18 }]}
              onPress={() => setIsInterestOpen(false)}
            >
              <Text style={styles.modalSaveText}>Xong ({interests.length})</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  backBtn: {
    marginRight: 14,
    padding: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#120D26',
    letterSpacing: -0.3,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 24,
  },
  avatarWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#120D26',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
    backgroundColor: '#F3F4F6',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#120D26',
    marginTop: 14,
    letterSpacing: -0.2,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    gap: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#120D26',
  },
  statLabel: {
    fontSize: 14,
    color: '#747688',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E2E6EF',
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#5669FF',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 20,
    backgroundColor: '#FFFFFF',
  },
  editProfileText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5669FF',
  },
  section: {
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 10,
  },
  aboutText: {
    fontSize: 15,
    color: '#747688',
    lineHeight: 23,
  },
  readMoreText: {
    color: '#5669FF',
    fontWeight: '600',
  },
  interestHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  changeInterestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF0FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  changeInterestText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5669FF',
    letterSpacing: 0.5,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  interestChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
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
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#747688',
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E4DFDF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#120D26',
    marginBottom: 12,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#747688',
  },
  modalSaveBtn: {
    flex: 1.2,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#5669FF',
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
