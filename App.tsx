import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { TryOnResult, generateTryOnImage } from './src/services/aiTryOnService';

type Screen = 'home' | 'body' | 'clothing' | 'result';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [bodyImageUri, setBodyImageUri] = useState('');
  const [clothingImageUri, setClothingImageUri] = useState('');
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  async function pickImage(type: 'body' | 'clothing') {
    setError('');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setError('Photo library permission is required to upload an image.');
      return;
    }

    const selection = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.9,
    });

    if (selection.canceled || !selection.assets[0]?.uri) {
      return;
    }

    if (type === 'body') {
      setBodyImageUri(selection.assets[0].uri);
      return;
    }

    setClothingImageUri(selection.assets[0].uri);
  }

  function continueToClothing() {
    if (!bodyImageUri) {
      setError('Upload a clear full-body photo before continuing.');
      return;
    }

    setError('');
    setScreen('clothing');
  }

  async function handleGenerate() {
    if (!bodyImageUri || !clothingImageUri) {
      setError('Upload both a body photo and one top image before generating.');
      return;
    }

    setError('');
    setIsGenerating(true);
    setScreen('result');

    try {
      const generated = await generateTryOnImage(bodyImageUri, clothingImageUri);
      setResult(generated);
    } catch (generationError) {
      const message =
        generationError instanceof Error
          ? generationError.message
          : 'Could not generate the try-on preview.';
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  }

  function tryAnotherTop() {
    setClothingImageUri('');
    setResult(null);
    setError('');
    setScreen('clothing');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          {screen !== 'home' ? (
            <Pressable style={styles.backButton} onPress={() => setScreen(screen === 'body' ? 'home' : 'body')}>
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
          ) : null}
          <Text style={styles.appName}>TryOn AI</Text>
          <Text style={styles.disclaimer}>Visual preview only. Not exact fit or size.</Text>
        </View>

        {screen === 'home' ? (
          <HomeScreen onStart={() => setScreen('body')} />
        ) : null}

        {screen === 'body' ? (
          <BodyPhotoScreen
            imageUri={bodyImageUri}
            error={error}
            onPickImage={() => pickImage('body')}
            onContinue={continueToClothing}
          />
        ) : null}

        {screen === 'clothing' ? (
          <ClothingUploadScreen
            imageUri={clothingImageUri}
            error={error}
            onPickImage={() => pickImage('clothing')}
            onGenerate={handleGenerate}
          />
        ) : null}

        {screen === 'result' ? (
          <ResultScreen
            result={result}
            isGenerating={isGenerating}
            error={error}
            onSave={() => Alert.alert('Save result', 'Mock preview ready. Connect storage or sharing when using a real generated image.')}
            onTryAnotherTop={tryAnotherTop}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function HomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <View style={styles.screen}>
      <View style={styles.heroCard}>
        <Text style={styles.title}>See how a top might look on you.</Text>
        <Text style={styles.bodyText}>Upload one full-body photo and one upper-body clothing image.</Text>
      </View>
      <PrimaryButton label="Upload body photo" onPress={onStart} />
    </View>
  );
}

function BodyPhotoScreen({
  imageUri,
  error,
  onPickImage,
  onContinue,
}: {
  imageUri: string;
  error: string;
  onPickImage: () => void;
  onContinue: () => void;
}) {
  return (
    <View style={styles.screen}>
      <ImageCard imageUri={imageUri} emptyLabel="Full-body photo" onPress={onPickImage} />
      <Guidance
        items={[
          'Use a clear front-facing full-body photo.',
          'Stand straight.',
          'Use good lighting.',
        ]}
      />
      <ErrorMessage message={error} />
      <PrimaryButton label={imageUri ? 'Continue' : 'Choose body photo'} onPress={imageUri ? onContinue : onPickImage} />
    </View>
  );
}

function ClothingUploadScreen({
  imageUri,
  error,
  onPickImage,
  onGenerate,
}: {
  imageUri: string;
  error: string;
  onPickImage: () => void;
  onGenerate: () => void;
}) {
  return (
    <View style={styles.screen}>
      <ImageCard imageUri={imageUri} emptyLabel="Top image" onPress={onPickImage} />
      <Guidance
        items={[
          'Upload a shirt, t-shirt, hoodie, jacket, or sweater.',
          'Use a clear front-facing product photo.',
          'Avoid photos where someone is already wearing it.',
        ]}
      />
      <Text style={styles.warning}>For best results, upload clothing only, not a person wearing the clothing.</Text>
      <ErrorMessage message={error} />
      <PrimaryButton label={imageUri ? 'Generate' : 'Choose clothing image'} onPress={imageUri ? onGenerate : onPickImage} />
    </View>
  );
}

function ResultScreen({
  result,
  isGenerating,
  error,
  onSave,
  onTryAnotherTop,
}: {
  result: TryOnResult | null;
  isGenerating: boolean;
  error: string;
  onSave: () => void;
  onTryAnotherTop: () => void;
}) {
  return (
    <View style={styles.screen}>
      <View style={styles.resultCard}>
        {isGenerating ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#111827" />
            <Text style={styles.loadingText}>Generating preview...</Text>
          </View>
        ) : result ? (
          <Image source={{ uri: result.imageUri }} style={styles.image} />
        ) : (
          <Text style={styles.placeholderText}>Preview will appear here.</Text>
        )}
      </View>
      {result?.isMock ? <Text style={styles.mockLabel}>Mock AI result</Text> : null}
      <ErrorMessage message={error} />
      <PrimaryButton label="Save result" onPress={onSave} disabled={!result || isGenerating} />
      <SecondaryButton label="Try another top" onPress={onTryAnotherTop} />
    </View>
  );
}

function ImageCard({
  imageUri,
  emptyLabel,
  onPress,
}: {
  imageUri: string;
  emptyLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.imageCard} onPress={onPress}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        <View style={styles.emptyImage}>
          <Text style={styles.emptyTitle}>{emptyLabel}</Text>
          <Text style={styles.emptyText}>Tap to upload</Text>
        </View>
      )}
    </Pressable>
  );
}

function Guidance({ items }: { items: string[] }) {
  return (
    <View style={styles.guidance}>
      {items.map((item) => (
        <Text key={item} style={styles.guidanceText}>
          {item}
        </Text>
      ))}
    </View>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return message ? <Text style={styles.error}>{message}</Text> : null;
}

function PrimaryButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable style={[styles.primaryButton, disabled && styles.disabledButton]} onPress={onPress} disabled={disabled}>
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.secondaryButton} onPress={onPress}>
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    gap: 8,
    marginBottom: 28,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  backButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  appName: {
    color: '#111827',
    fontSize: 34,
    fontWeight: '800',
  },
  disclaimer: {
    color: '#6b7280',
    fontSize: 15,
    lineHeight: 22,
  },
  screen: {
    gap: 18,
  },
  heroCard: {
    minHeight: 260,
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#f3f4f6',
    padding: 24,
  },
  title: {
    color: '#111827',
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 38,
  },
  bodyText: {
    color: '#4b5563',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 12,
  },
  imageCard: {
    height: 390,
    overflow: 'hidden',
    borderRadius: 28,
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  resultCard: {
    height: 430,
    overflow: 'hidden',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  image: {
    height: '100%',
    width: '100%',
    resizeMode: 'cover',
  },
  emptyImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '700',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 15,
  },
  guidance: {
    gap: 8,
  },
  guidanceText: {
    color: '#374151',
    fontSize: 16,
    lineHeight: 23,
  },
  warning: {
    color: '#92400e',
    fontSize: 15,
    lineHeight: 22,
  },
  error: {
    color: '#b91c1c',
    fontSize: 15,
    lineHeight: 22,
  },
  mockLabel: {
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'center',
  },
  loadingBox: {
    alignItems: 'center',
    gap: 14,
  },
  loadingText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  placeholderText: {
    color: '#6b7280',
    fontSize: 16,
    textAlign: 'center',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: '#111827',
    paddingHorizontal: 20,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 20,
  },
  secondaryButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
  },
});
