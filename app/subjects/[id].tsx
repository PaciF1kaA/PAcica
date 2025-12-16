import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMaterialRepository } from '@/src/repositories/MaterialRepository';
import { Material } from '@/src/types';

export default function SubjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repo = useMaterialRepository();
  const [tab, setTab] = useState<'theory' | 'practice'>('theory');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [title, setTitle] = useState('');

  const load = () => {
    repo.list(id, tab).then(setMaterials);
  };

  useEffect(() => {
    load();
  }, [tab]);

  const create = async () => {
    if (!title.trim()) return;
    await repo.create({ subjectId: id, type: tab, title: title.trim(), content: '', tags: '', difficulty: 3 });
    setTitle('');
    load();
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <Pressable onPress={() => setTab('theory')} style={[styles.tab, tab === 'theory' && styles.tabActive]}>
          <Text style={styles.tabText}>Теория</Text>
        </Pressable>
        <Pressable onPress={() => setTab('practice')} style={[styles.tab, tab === 'practice' && styles.tabActive]}>
          <Text style={styles.tabText}>Практика</Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        <TextInput placeholder="Название" value={title} onChangeText={setTitle} style={styles.input} />
        <Pressable style={styles.button} onPress={create}>
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>

      <FlatList
        data={materials}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => router.push(`/materials/${item.id}`)}>
            <Text style={styles.title}>{item.title}</Text>
            {tab === 'practice' && <Text style={styles.subtle}>Сложность {item.difficulty ?? 3}</Text>}
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.subtle}>Пока пусто</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  tabs: { flexDirection: 'row', backgroundColor: '#e2e8f0', borderRadius: 12 },
  tab: { flex: 1, padding: 12, alignItems: 'center' },
  tabActive: { backgroundColor: 'white', borderRadius: 12 },
  tabText: { fontWeight: '600' },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 12 },
  button: { backgroundColor: '#0ea5e9', width: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  buttonText: { color: 'white', fontSize: 20 },
  item: { paddingVertical: 10, borderBottomWidth: 1, borderColor: '#e2e8f0' },
  title: { fontSize: 16 },
  subtle: { color: '#94a3b8' }
});
