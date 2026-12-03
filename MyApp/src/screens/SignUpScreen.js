import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import CustomInput from '../components/CustomInput';
import PrimaryButton from '../components/PrimaryButton';
import SocialButton from '../components/SocialButton';

export default function SignUpScreen({ onNavigateToSignIn, onSignUpSuccess }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignUp = () => {
    if (password && confirmPassword && password !== confirmPassword) {
      alert('Mật khẩu xác nhận không khớp!');
      return;
    }
    if (onSignUpSuccess) {
      onSignUpSuccess({
        name: fullName.trim() || 'Ashfak Sayem',
        email: email.trim(),
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button */}
          <TouchableOpacity
            onPress={onNavigateToSignIn}
            activeOpacity={0.7}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={24} color="#120D26" />
          </TouchableOpacity>

          {/* Title */}
          <Text style={styles.title}>Sign up</Text>

          {/* Input Fields */}
          <CustomInput
            icon="user"
            placeholder="Full name"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />

          <CustomInput
            icon="mail"
            placeholder="abc@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <CustomInput
            icon="lock"
            placeholder="Your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <CustomInput
            icon="lock"
            placeholder="Confirm password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          {/* Sign Up Button */}
          <PrimaryButton
            title="SIGN UP"
            onPress={handleSignUp}
            style={styles.signUpButton}
          />

          {/* OR Divider */}
          <View style={styles.orDivider}>
            <View style={styles.dividerLine} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Logins */}
          <SocialButton
            type="google"
            onPress={() =>
              onSignUpSuccess && onSignUpSuccess({ name: 'Google User' })
            }
            style={styles.socialBtn}
          />
          <SocialButton
            type="facebook"
            onPress={() =>
              onSignUpSuccess && onSignUpSuccess({ name: 'Facebook User' })
            }
            style={styles.socialBtn}
          />

          {/* Footer */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={onNavigateToSignIn} activeOpacity={0.7}>
              <Text style={styles.footerLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 36,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 20,
    textAlign: 'left',
  },
  signUpButton: {
    marginTop: 16,
  },
  orDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#EDEDED',
  },
  orText: {
    marginHorizontal: 14,
    color: '#9D9898',
    fontSize: 14,
    fontWeight: '500',
  },
  socialBtn: {
    marginVertical: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  footerText: {
    fontSize: 15,
    color: '#120D26',
  },
  footerLink: {
    fontSize: 15,
    color: '#5669FF',
    fontWeight: '600',
  },
});
