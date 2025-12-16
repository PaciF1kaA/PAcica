import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { saveFileToCache } from '@/src/services/sync';

export default function ImportScreen() {
  const importFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (res.type === 'cancel') return;
    if (res.size && res.size > 25 * 1024 * 1024) return Alert.alert('Файл больше 25MB');
    await saveFileToCache(res.uri);
    Alert.alert('Файл добавлен как вложение', res.name);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Импорт материалов</Text>
      <Text style={styles.subtle}>.md/.txt будут разбиты по разделителям позже; сейчас файлы добавляются как вложения</Text>
      <Pressable onPress={importFile} style={styles.button}>
        <Text style={styles.buttonText}>Выбрать файл</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  subtle: { color: '#94a3b8' },
  button: { backgroundColor: '#0ea5e9', padding: 12, borderRadius: 10 },
  buttonText: { color: 'white', textAlign: 'center', fontWeight: '600' }
});
