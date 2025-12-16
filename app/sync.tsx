import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { v4 as uuidv4 } from 'uuid';
import { useSync } from '@/src/services/SyncContext';

export default function SyncScreen() {
  const sync = useSync();
  const [key, setKey] = useState(sync.key ?? uuidv4());

  const enable = async () => {
    await sync.enable(key);
    Alert.alert('Синхронизация включена');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Синхронизация</Text>
      <Text style={styles.subtle}>Работает по Sync-Key без регистрации</Text>

      <TextInput style={styles.input} value={key} onChangeText={setKey} editable={!sync.enabled} />
      <Pressable style={styles.button} onPress={enable}>
        <Text style={styles.buttonText}>{sync.enabled ? 'Изменить ключ' : 'Включить'}</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.secondary]} onPress={sync.sync} disabled={!sync.enabled}>
        <Text style={styles.buttonText}>Синхронизировать</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.destructive]} onPress={sync.disable}>
        <Text style={styles.buttonText}>Выключить</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  subtle: { color: '#94a3b8' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', padding: 12, borderRadius: 10 },
  button: { backgroundColor: '#0ea5e9', padding: 12, borderRadius: 10 },
  buttonText: { color: 'white', textAlign: 'center', fontWeight: '600' },
  secondary: { backgroundColor: '#0f172a' },
  destructive: { backgroundColor: '#b91c1c' }
});
