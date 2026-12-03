import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import CustomInput from '../components/CustomInput';
import PrimaryButton from '../components/PrimaryButton';

export default function ResetPasswordScreen({ onBack, onSendSuccess }) {
  const [email, setEmail] = useState('');

  const handleSend = () => {
    if (onSendSuccess) {
      onSendSuccess(email);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.content}>
          {/* Back Button */}
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={0.7}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={24} color="#120D26" />
          </TouchableOpacity>

          {/* Title & Subtitle */}
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Please enter your email address to request a password reset
          </Text>

          {/* Email Input */}
          <CustomInput
            icon="mail"
            placeholder="abc@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            style={styles.emailInput}
          />

          {/* Send Button */}
          <PrimaryButton
            title="SEND"
            onPress={handleSend}
            style={styles.sendButton}
          />
        </View>
      </KeyboardAvoidingView>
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
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#747688',
    lineHeight: 22,
    marginBottom: 26,
  },
  emailInput: {
    marginBottom: 20,
  },
  sendButton: {
    marginTop: 8,
  },
});
