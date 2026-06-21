import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FormInput from '../components/FormInput';
import PhotoPicker from '../components/PhotoPicker';
import { validateForm, isFormValid } from '../utils/validation';
import { compressImage } from '../utils/imageCompress';
import { submitGuest } from '../services/api';

export default function FormScreen({ navigation }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [photoUri, setPhotoUri] = useState(null);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

  const formErrors = validateForm({ name, mobile, email });
  const canSubmit = !!photoUri && isFormValid(formErrors) && !submitting;

  function resetForm() {
    setName('');
    setMobile('');
    setEmail('');
    setPhotoUri(null);
    setErrors({});
    setProgress(0);
  }

  async function handleSubmit() {
    setErrors(formErrors);
    if (!isFormValid(formErrors)) return;
    if (!photoUri) {
      Alert.alert('Photo missing', 'Please take or pick a photo first.');
      return;
    }

    setSubmitting(true);
    setProgress(0);

    try {
      // 1. Compress to keep upload fast on event Wi-Fi
      const compressed = await compressImage(photoUri, 800, 0.7);

      // 2. Upload + form
      const result = await submitGuest({
        name,
        mobile,
        email,
        imageUri: compressed.uri,
        onProgress: setProgress,
      });

      // 3. Navigate to success screen with the photo + cell info
      navigation.replace('Success', {
        imageUri: compressed.uri,
        name,
        cellId: result.cellId,
        onReset: () => {
          resetForm();
          navigation.replace('Form');
        },
      });
    } catch (err) {
      console.error('Submit failed:', err);
      const backendMsg = err?.response?.data?.error;
      const isWallFull = backendMsg && backendMsg.toLowerCase().includes('full');

      Alert.alert(
        isWallFull ? 'Wall is full' : 'Upload failed',
        isWallFull
          ? 'The mosaic wall has reached capacity. Please ask the organizer.'
          : backendMsg || 'Could not reach the server. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>Join the Mosaic Wall</Text>
            <Text style={styles.subtitle}>
              Fill in your details and take a photo. Your photo will appear on the wall!
            </Text>
          </View>

          <FormInput
            label="Name *"
            value={name}
            onChangeText={setName}
            placeholder="Your full name"
            error={errors.name}
            autoCapitalize="words"
            editable={!submitting}
            maxLength={60}
          />

          <FormInput
            label="Mobile *"
            value={mobile}
            onChangeText={setMobile}
            placeholder="10-digit mobile number"
            error={errors.mobile}
            keyboardType="phone-pad"
            editable={!submitting}
            maxLength={15}
          />

          <FormInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com (optional)"
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!submitting}
            maxLength={80}
          />

          <PhotoPicker
            photoUri={photoUri}
            onPhotoSelected={setPhotoUri}
            disabled={submitting}
          />

          <TouchableOpacity
            style={[styles.submitButton, !canSubmit && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit}
          >
            {submitting ? (
              <View style={styles.submittingRow}>
                <ActivityIndicator color="#fff" />
                <Text style={styles.submitText}>
                  {progress > 0 ? `Uploading ${Math.round(progress * 100)}%` : 'Preparing…'}
                </Text>
              </View>
            ) : (
              <Text style={styles.submitText}>Submit to Mosaic Wall</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.footer}>Powered by Mosaic Wall</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fafafa' },
  flex: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 24 },
  title: { fontSize: 26, fontWeight: '700', color: '#111', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#666', lineHeight: 20 },

  submitButton: {
    backgroundColor: '#111',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitDisabled: { backgroundColor: '#bbb' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  submittingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  footer: {
    textAlign: 'center',
    color: '#aaa',
    fontSize: 12,
    marginTop: 24,
  },
});
