import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SuccessScreen({ route, navigation }) {
  const { imageUri, name } = route.params || {};

  function handleSubmitAnother() {
    // Just go back to the Form screen; FormScreen owns its own state and
    // resets on mount via navigation.replace from the previous transition.
    navigation.replace('Form');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.checkCircle}>
          <Text style={styles.check}>✓</Text>
        </View>

        <Text style={styles.title}>You're on the wall!</Text>
        <Text style={styles.subtitle}>
          {name ? `Thanks, ${name}.` : 'Thanks!'} Your photo just landed on the mosaic wall.
        </Text>

        {imageUri && (
          <View style={styles.photoWrapper}>
            <Image source={{ uri: imageUri }} style={styles.photo} />
          </View>
        )}

        <TouchableOpacity style={styles.button} onPress={handleSubmitAnother}>
          <Text style={styles.buttonText}>Submit another</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>Powered by Mosaic Wall</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fafafa' },
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2ecc71',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  check: { color: '#fff', fontSize: 36, fontWeight: '700' },
  title: { fontSize: 26, fontWeight: '700', color: '#111', marginBottom: 8, textAlign: 'center' },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  photoWrapper: {
    width: 220,
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 28,
    backgroundColor: '#eee',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  photo: { width: '100%', height: '100%' },
  button: {
    backgroundColor: '#111',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: {
    position: 'absolute',
    bottom: 16,
    textAlign: 'center',
    color: '#aaa',
    fontSize: 12,
  },
});
