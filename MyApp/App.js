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
import { initialEventsData } from './src/data/eventsData';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [history, setHistory] = useState([]);
  const [events, setEvents] = useState(initialEventsData);
  const [selectedEvent, setSelectedEvent] = useState(initialEventsData[0]);
  const [bookmarkedIds, setBookmarkedIds] = useState(['1', '2']);
  const [detectedCity, setDetectedCity] = useState('');
  const [userProfile, setUserProfile] = useState({
    name: 'Ashfak Sayem',
    bio: 'Enjoy your favorite dishes and a lovely time with your friends and family. Food from local food trucks will be available for purchase.',
    isPro: false,
  });

  const navigateTo = (screenId) => {
    setHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(screenId);
  };

  const goBack = (fallback = 'home') => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setCurrentScreen(fallback);
        return prev;
      }
      const nextHistory = [...prev];
      const previousScreen = nextHistory.pop();
      setCurrentScreen(previousScreen || fallback);
      return nextHistory;
    });
  };

  const handleSelectEvent = (ev) => {
    if (ev && ev.id) {
      setSelectedEvent(ev);
    }
    navigateTo('eventdetails');
  };

  const handleToggleBookmark = (id) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateEvent = (newEvent) => {
    setEvents((prev) => [newEvent, ...prev]);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen onStart={() => navigateTo('onboard1')} />;
      case 'onboard1':
        return (
          <OnboardingScreen
            initialIndex={0}
            onComplete={() => navigateTo('signin')}
          />
        );
      case 'onboard2':
        return (
          <OnboardingScreen
            initialIndex={1}
            onComplete={() => navigateTo('signin')}
          />
        );
      case 'onboard3':
        return (
          <OnboardingScreen
            initialIndex={2}
            onComplete={() => navigateTo('signin')}
          />
        );
      case 'signin':
        return (
          <SignInScreen
            onNavigateToSignUp={() => navigateTo('signup')}
            onNavigateToForgotPassword={() => navigateTo('resetpassword')}
            onSignInSuccess={(userData) => {
              if (userData?.name) {
                setUserProfile((prev) => ({ ...prev, name: userData.name }));
              }
              setHistory([]);
              setCurrentScreen('home');
            }}
          />
        );
      case 'signup':
        return (
          <SignUpScreen
            onNavigateToSignIn={() => navigateTo('signin')}
            onSignUpSuccess={(userData) => {
              if (userData?.name) {
                setUserProfile((prev) => ({ ...prev, name: userData.name }));
              }
              alert('Đăng ký thành công!');
              navigateTo('verification');
            }}
          />
        );
      case 'resetpassword':
        return (
          <ResetPasswordScreen
            onBack={() => goBack('signin')}
            onSendSuccess={(email) => {
              alert(`Mã xác minh đã được gửi${email ? ` tới ${email}` : ''}!`);
              navigateTo('verification');
            }}
          />
        );
      case 'verification':
        return (
          <VerificationScreen
            onBack={() => goBack('resetpassword')}
            onVerifySuccess={() => {
              alert('Xác minh thành công!');
              setHistory([]);
              setCurrentScreen('home');
            }}
          />
        );
      case 'home':
        return (
          <HomeScreen
            events={events}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onCreateEvent={handleCreateEvent}
            userProfile={userProfile}
            detectedCity={detectedCity}
            onDetectedCity={setDetectedCity}
            onUpgradePro={() =>
              setUserProfile((prev) => ({ ...prev, isPro: true }))
            }
            onSelectEvent={handleSelectEvent}
            onSignOut={() => {
              setHistory([]);
              setCurrentScreen('signin');
            }}
            onNavigateToSearch={() => navigateTo('search')}
            onNavigateToMap={() => navigateTo('map')}
            onNavigateToEvents={() => navigateTo('events')}
            onNavigateToBookmarkedEvents={() => navigateTo('bookmarkedevents')}
            onNavigateToProfile={() => navigateTo('myprofile')}
            onNavigateToNotifications={() => navigateTo('notifications')}
            onNavigateToInvite={() => navigateTo('invitefriend')}
            initialDrawerOpen={false}
          />
        );
      case 'eventdetails':
        return (
          <EventDetailsScreen
            event={selectedEvent}
            isBookmarked={bookmarkedIds.includes(selectedEvent?.id)}
            onToggleBookmark={handleToggleBookmark}
            onBack={() => goBack('events')}
            onBuyTicket={(ev, qty, total) => {
              setEvents((prev) =>
                prev.map((item) =>
                  item.id === ev.id
                    ? { ...item, attendees: (item.attendees || 20) + qty }
                    : item
                )
              );
              setSelectedEvent((prev) =>
                prev && prev.id === ev.id
                  ? { ...prev, attendees: (prev.attendees || 20) + qty }
                  : prev
              );
              alert(`Đã mua ${qty} vé thành công ($${total})!`);
            }}
            onPressOrganizer={() => navigateTo('organizerprofile')}
            onPressInvite={() => navigateTo('invitefriend')}
            onPressShare={() => navigateTo('share')}
          />
        );
      case 'search':
        return (
          <SearchScreen
            events={events}
            onBack={() => goBack('home')}
            onSelectEvent={handleSelectEvent}
          />
        );
      case 'map':
        return (
          <MapViewScreen
            events={events}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onDetectedCity={setDetectedCity}
            onBack={() => goBack('home')}
            onSelectEvent={handleSelectEvent}
          />
        );
      case 'events':
        return (
          <EventsScreen
            events={events}
            bookmarkedIds={bookmarkedIds}
            onBack={() => goBack('home')}
            onSelectEvent={handleSelectEvent}
            onNavigateToSearch={() => navigateTo('search')}
            initialTab="upcoming"
          />
        );
      case 'bookmarkedevents':
        return (
          <EventsScreen
            events={events}
            bookmarkedIds={bookmarkedIds}
            onBack={() => goBack('home')}
            onSelectEvent={handleSelectEvent}
            onNavigateToSearch={() => navigateTo('search')}
            initialTab="upcoming"
            initialBookmarkedOnly={true}
          />
        );
      case 'emptyevents':
        return (
          <EventsScreen
            events={events}
            bookmarkedIds={bookmarkedIds}
            onBack={() => goBack('home')}
            onSelectEvent={handleSelectEvent}
            onNavigateToSearch={() => navigateTo('search')}
            forceEmptyState={true}
          />
        );
      case 'filter':
        return (
          <FilterScreen
            onBack={() => goBack('events')}
            onApply={() => navigateTo('events')}
          />
        );
      case 'myprofile':
        return (
          <MyProfileScreen
            userProfile={userProfile}
            onUpdateProfile={(updates) =>
              setUserProfile((prev) => ({ ...prev, ...updates }))
            }
            onBack={() => goBack('home')}
          />
        );
      case 'organizerprofile':
        return (
          <OrganizerProfileScreen
            onBack={() => goBack('eventdetails')}
            onSelectEvent={handleSelectEvent}
            initialTab="about"
          />
        );
      case 'organizer_event':
        return (
          <OrganizerProfileScreen
            onBack={() => goBack('eventdetails')}
            onSelectEvent={handleSelectEvent}
            initialTab="event"
          />
        );
      case 'organizer_review':
        return (
          <OrganizerProfileScreen
            onBack={() => goBack('eventdetails')}
            onSelectEvent={handleSelectEvent}
            initialTab="reviews"
          />
        );
      case 'notifications':
        return (
          <NotificationScreen
            onBack={() => goBack('home')}
            forceEmptyState={false}
          />
        );
      case 'emptynotifications':
        return (
          <NotificationScreen
            onBack={() => goBack('home')}
            forceEmptyState={true}
          />
        );
      case 'invitefriend':
        return (
          <InviteFriendScreen
            onBack={() => goBack('home')}
            onInviteSuccess={() => goBack('home')}
          />
        );
      case 'share':
        return (
          <ShareScreen
            event={selectedEvent}
            onBack={() => goBack('eventdetails')}
          />
        );
      case 'drawermenu':
        return (
          <HomeScreen
            events={events}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onCreateEvent={handleCreateEvent}
            userProfile={userProfile}
            detectedCity={detectedCity}
            onDetectedCity={setDetectedCity}
            onUpgradePro={() =>
              setUserProfile((prev) => ({ ...prev, isPro: true }))
            }
            onSelectEvent={handleSelectEvent}
            onSignOut={() => {
              setHistory([]);
              setCurrentScreen('signin');
            }}
            onNavigateToSearch={() => navigateTo('search')}
            onNavigateToMap={() => navigateTo('map')}
            onNavigateToEvents={() => navigateTo('events')}
            onNavigateToBookmarkedEvents={() => navigateTo('bookmarkedevents')}
            onNavigateToProfile={() => navigateTo('myprofile')}
            onNavigateToNotifications={() => navigateTo('notifications')}
            onNavigateToInvite={() => navigateTo('invitefriend')}
            initialDrawerOpen={true}
          />
        );
      default:
        return (
          <HomeScreen
            events={events}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onCreateEvent={handleCreateEvent}
            userProfile={userProfile}
            detectedCity={detectedCity}
            onDetectedCity={setDetectedCity}
            onUpgradePro={() =>
              setUserProfile((prev) => ({ ...prev, isPro: true }))
            }
            onSelectEvent={handleSelectEvent}
            onSignOut={() => {
              setHistory([]);
              setCurrentScreen('signin');
            }}
            onNavigateToSearch={() => navigateTo('search')}
            onNavigateToMap={() => navigateTo('map')}
            onNavigateToEvents={() => navigateTo('events')}
            onNavigateToBookmarkedEvents={() => navigateTo('bookmarkedevents')}
            onNavigateToProfile={() => navigateTo('myprofile')}
            onNavigateToNotifications={() => navigateTo('notifications')}
            onNavigateToInvite={() => navigateTo('invitefriend')}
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
          onSelectScreen={(screenId) => navigateTo(screenId)}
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