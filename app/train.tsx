import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMaterialRepository } from '@/src/repositories/MaterialRepository';
import { useProfileRepository } from '@/src/repositories/ProfileRepository';
import { Material } from '@/src/types';

export default function TrainScreen() {
  const repo = useMaterialRepository();
  const profile = useProfileRepository();
  const [pool, setPool] = useState<Material[]>([]);
  const [current, setCurrent] = useState<Material | null>(null);

  useEffect(() => {
    repo.list().then(setPool);
  }, []);

  const next = () => {
    if (!pool.length) return;
    const unsolved = pool.filter((m) => !m.solved);
    const source = unsolved.length ? unsolved : pool;
    const pick = source[Math.floor(Math.random() * source.length)];
    setCurrent(pick);
  };

  useEffect(() => {
    next();
  }, [pool.length]);

  const markSolved = async () => {
    if (!current) return;
    await repo.toggleSolved(current, true, async (xp) => profile.recordSolved(current.id, xp));
    next();
  };

  if (!current) return <Text style={{ padding: 16 }}>Нет задач</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{current.title}</Text>
      <Text style={styles.subtle}>Сложность: {current.difficulty ?? 3}</Text>
      <Text style={styles.body} numberOfLines={8}>
        {current.content}
      </Text>
      <View style={styles.row}>
        <Pressable onPress={markSolved} style={styles.button}>
          <Text style={styles.buttonText}>Решено</Text>
        </Pressable>
        <Pressable onPress={next} style={[styles.button, styles.secondary]}>
          <Text style={styles.buttonText}>Пропустить</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  subtle: { color: '#94a3b8' },
  body: { color: '#0f172a', lineHeight: 20 },
  row: { flexDirection: 'row', gap: 12 },
  button: { backgroundColor: '#0f172a', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10 },
  secondary: { backgroundColor: '#1e293b' },
  buttonText: { color: 'white', fontWeight: '600' }
});
