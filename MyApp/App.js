import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import SignInScreen from './src/screens/SignInScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import VerificationScreen from './src/screens/VerificationScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import HomeScreen from './src/screens/HomeScreen';
import EventDetailsScreen from './src/screens/EventDetailsScreen';
import SearchScreen from './src/screens/SearchScreen';
import MapViewScreen from './src/screens/MapViewScreen';
import EventsScreen from './src/screens/EventsScreen';
import FilterScreen from './src/screens/FilterScreen';
import MyProfileScreen from './src/screens/MyProfileScreen';
import OrganizerProfileScreen from './src/screens/OrganizerProfileScreen';
import NotificationScreen from './src/screens/NotificationScreen';
import InviteFriendScreen from './src/screens/InviteFriendScreen';
import ShareScreen from './src/screens/ShareScreen';
import DemoSwitcher from './src/components/DemoSwitcher';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('notifications');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen onStart={() => setCurrentScreen('onboard1')} />;
      case 'onboard1':
        return (
          <OnboardingScreen
            initialIndex={0}
            onComplete={() => setCurrentScreen('signin')}
          />
        );
      case 'onboard2':
        return (
          <OnboardingScreen
            initialIndex={1}
            onComplete={() => setCurrentScreen('signin')}
          />
        );
      case 'onboard3':
        return (
          <OnboardingScreen
            initialIndex={2}
            onComplete={() => setCurrentScreen('signin')}
          />
        );
      case 'signin':
        return (
          <SignInScreen
            onNavigateToSignUp={() => setCurrentScreen('signup')}
            onNavigateToForgotPassword={() => setCurrentScreen('resetpassword')}
            onSignInSuccess={() => setCurrentScreen('home')}
          />
        );
      case 'signup':
        return (
          <SignUpScreen
            onNavigateToSignIn={() => setCurrentScreen('signin')}
            onSignUpSuccess={() => {
              alert('Đăng ký thành công!');
              setCurrentScreen('verification');
            }}
          />
        );
      case 'resetpassword':
        return (
          <ResetPasswordScreen
            onBack={() => setCurrentScreen('signin')}
            onSendSuccess={(email) => {
              alert(`Mã xác minh đã được gửi!`);
              setCurrentScreen('verification');
            }}
          />
        );
      case 'verification':
        return (
          <VerificationScreen
            onBack={() => setCurrentScreen('resetpassword')}
            onVerifySuccess={() => {
              alert('Xác minh thành công!');
              setCurrentScreen('home');
            }}
          />
        );
      case 'home':
        return (
          <HomeScreen
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            onSignOut={() => setCurrentScreen('signin')}
            onNavigateToSearch={() => setCurrentScreen('search')}
            onNavigateToMap={() => setCurrentScreen('map')}
            onNavigateToEvents={() => setCurrentScreen('events')}
            onNavigateToProfile={() => setCurrentScreen('myprofile')}
            onNavigateToNotifications={() => setCurrentScreen('notifications')}
            onNavigateToInvite={() => setCurrentScreen('invitefriend')}
            initialDrawerOpen={false}
          />
        );
      case 'eventdetails':
        return (
          <EventDetailsScreen
            onBack={() => setCurrentScreen('events')}
            onBuyTicket={() => alert('Đã mua vé thành công ($120)!')}
            onPressOrganizer={() => setCurrentScreen('organizerprofile')}
            onPressInvite={() => setCurrentScreen('invitefriend')}
            onPressShare={() => setCurrentScreen('share')}
          />
        );
      case 'search':
        return (
          <SearchScreen
            onBack={() => setCurrentScreen('home')}
            onSelectEvent={() => setCurrentScreen('eventdetails')}
          />
        );
      case 'map':
        return (
          <MapViewScreen
            onBack={() => setCurrentScreen('home')}
            onSelectEvent={() => setCurrentScreen('eventdetails')}
          />
        );
      case 'events':
        return (
          <EventsScreen
            onBack={() => setCurrentScreen('home')}
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            onNavigateToSearch={() => setCurrentScreen('search')}
            initialTab="upcoming"
          />
        );
      case 'emptyevents':
        return (
          <EventsScreen
            onBack={() => setCurrentScreen('home')}
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            onNavigateToSearch={() => setCurrentScreen('search')}
            forceEmptyState={true}
          />
        );
      case 'filter':
        return (
          <FilterScreen
            onBack={() => setCurrentScreen('events')}
            onApply={() => setCurrentScreen('events')}
          />
        );
      case 'myprofile':
        return (
          <MyProfileScreen
            onBack={() => setCurrentScreen('home')}
            onEditProfile={() => alert('Chỉnh sửa hồ sơ cá nhân')}
          />
        );
      case 'organizerprofile':
        return (
          <OrganizerProfileScreen
            onBack={() => setCurrentScreen('eventdetails')}
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            initialTab="about"
          />
        );
      case 'organizer_event':
        return (
          <OrganizerProfileScreen
            onBack={() => setCurrentScreen('eventdetails')}
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            initialTab="event"
          />
        );
      case 'organizer_review':
        return (
          <OrganizerProfileScreen
            onBack={() => setCurrentScreen('eventdetails')}
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            initialTab="reviews"
          />
        );
      case 'notifications':
        return (
          <NotificationScreen
            onBack={() => setCurrentScreen('home')}
            forceEmptyState={false}
          />
        );
      case 'emptynotifications':
        return (
          <NotificationScreen
            onBack={() => setCurrentScreen('home')}
            forceEmptyState={true}
          />
        );
      case 'invitefriend':
        return (
          <InviteFriendScreen
            onBack={() => setCurrentScreen('home')}
            onInviteSuccess={() => setCurrentScreen('home')}
          />
        );
      case 'share':
        return (
          <ShareScreen
            onBack={() => setCurrentScreen('eventdetails')}
          />
        );
      case 'drawermenu':
        return (
          <HomeScreen
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            onSignOut={() => setCurrentScreen('signin')}
            onNavigateToSearch={() => setCurrentScreen('search')}
            onNavigateToMap={() => setCurrentScreen('map')}
            onNavigateToEvents={() => setCurrentScreen('events')}
            onNavigateToProfile={() => setCurrentScreen('myprofile')}
            onNavigateToNotifications={() => setCurrentScreen('notifications')}
            onNavigateToInvite={() => setCurrentScreen('invitefriend')}
            initialDrawerOpen={true}
          />
        );
      default:
        return (
          <HomeScreen
            onSelectEvent={() => setCurrentScreen('eventdetails')}
            onSignOut={() => setCurrentScreen('signin')}
            onNavigateToSearch={() => setCurrentScreen('search')}
            onNavigateToMap={() => setCurrentScreen('map')}
            onNavigateToEvents={() => setCurrentScreen('events')}
            onNavigateToProfile={() => setCurrentScreen('myprofile')}
            onNavigateToNotifications={() => setCurrentScreen('notifications')}
            onNavigateToInvite={() => setCurrentScreen('invitefriend')}
          />
        );
    }
  };

  const isLightStatusBar =
    currentScreen === 'home' ||
    currentScreen === 'drawermenu' ||
    currentScreen === 'eventdetails' ||
    currentScreen.startsWith('onboard');

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar style={isLightStatusBar ? 'light' : 'dark'} />
        {renderScreen()}
        <DemoSwitcher
          currentScreen={currentScreen}
          onSelectScreen={(screenId) => setCurrentScreen(screenId)}
        />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});