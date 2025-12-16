import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSubjectRepository } from '@/src/repositories/SubjectRepository';
import { Subject } from '@/src/types';

export default function SubjectsScreen() {
  const repo = useSubjectRepository();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [name, setName] = useState('');

  const load = () => repo.list().then(setSubjects);
  useEffect(() => {
    load();
  }, []);

  const create = async () => {
    if (!name.trim()) return Alert.alert('Введите название предмета');
    await repo.create(name.trim());
    setName('');
    load();
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <TextInput placeholder="Новый предмет" value={name} onChangeText={setName} style={styles.input} />
        <Pressable style={styles.button} onPress={create}>
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => router.push(`/subjects/${item.id}`)}>
            <Text style={styles.title}>{item.name}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.subtle}>Добавьте первый предмет</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 12 },
  button: { backgroundColor: '#0ea5e9', width: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  buttonText: { color: 'white', fontSize: 20 },
  item: { paddingVertical: 12, borderBottomWidth: 1, borderColor: '#e2e8f0' },
  title: { fontSize: 16 },
  subtle: { color: '#94a3b8' }
});
