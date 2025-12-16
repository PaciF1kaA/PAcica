import { useEffect, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams } from 'expo-router';
import { useMaterialRepository } from '@/src/repositories/MaterialRepository';
import { useProfileRepository } from '@/src/repositories/ProfileRepository';
import { Attachment, Material } from '@/src/types';
import { MarkdownContent } from '@/src/components/MarkdownContent';
import { saveFileToCache } from '@/src/services/sync';

export default function MaterialScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const materials = useMaterialRepository();
  const profile = useProfileRepository();
  const [material, setMaterial] = useState<Material | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [content, setContent] = useState('');

  const load = async () => {
    const item = await materials.find(id);
    if (item) {
      setMaterial(item);
      setContent(item.content);
      const att = await materials.attachments(item.id);
      setAttachments(att);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!material) return;
    await materials.update({ ...material, content, title: material.title });
    setMode('view');
    load();
  };

  const toggleSolved = async () => {
    if (!material) return;
    await materials.toggleSolved(material, !material.solved, async (xp) => profile.recordSolved(material.id, xp));
    load();
  };

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (res.type === 'cancel' || !material) return;
    if (res.size && res.size > 25 * 1024 * 1024) return Alert.alert('Файл слишком большой');
    const cached = await saveFileToCache(res.uri);
    await materials.saveAttachment(material.id, { name: res.name, uri: cached, size: res.size, mimeType: res.mimeType ?? undefined });
    load();
  };

  if (!material) return <Text style={{ padding: 16 }}>Материал не найден</Text>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{material.title}</Text>
        <Pressable onPress={() => setMode(mode === 'view' ? 'edit' : 'view')} style={styles.button}>
          <Text style={styles.buttonText}>{mode === 'view' ? 'Редактировать' : 'Просмотр'}</Text>
        </Pressable>
      </View>

      {mode === 'edit' ? (
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Markdown + LaTeX"
          style={styles.textarea}
          multiline
        />
      ) : (
        <ScrollView style={styles.viewer}>
          <MarkdownContent value={material.content} />
        </ScrollView>
      )}

      <View style={styles.row}>
        <Pressable onPress={toggleSolved} style={styles.actionButton}>
          <Text style={styles.buttonText}>{material.solved ? 'Отметить нерешенным' : 'Отметить решено'}</Text>
        </Pressable>
        {material.type === 'practice' && (
          <Pressable onPress={() => setMode('view')} style={[styles.actionButton, styles.secondary]}>
            <Text style={styles.buttonText}>Повторить</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.subtitle}>Вложения</Text>
          <Pressable onPress={pickFile} style={styles.button}>
            <Text style={styles.buttonText}>Добавить</Text>
          </Pressable>
        </View>
        <FlatList
          data={attachments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.attachment}>
              <Text>{item.name}</Text>
              <Text style={styles.subtle}>{Math.round((item.size ?? 0) / 1024)} КБ</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.subtle}>Нет вложений</Text>}
        />
      </View>

      {mode === 'edit' && (
        <Pressable onPress={save} style={[styles.actionButton, styles.saveButton]}>
          <Text style={styles.buttonText}>Сохранить</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '600' },
  subtitle: { fontSize: 16, fontWeight: '600' },
  button: { backgroundColor: '#0ea5e9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  buttonText: { color: 'white' },
  viewer: { flex: 1 },
  textarea: { flex: 1, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 12, minHeight: 160 },
  row: { flexDirection: 'row', gap: 12 },
  actionButton: { backgroundColor: '#0f172a', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 10 },
  secondary: { backgroundColor: '#1e293b' },
  card: { backgroundColor: 'white', padding: 12, borderRadius: 12 },
  attachment: { paddingVertical: 6 },
  subtle: { color: '#94a3b8' },
  saveButton: { alignSelf: 'flex-end' }
});
