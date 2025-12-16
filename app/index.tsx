import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSubjectRepository } from '@/src/repositories/SubjectRepository';
import { useMaterialRepository } from '@/src/repositories/MaterialRepository';
import { useProfileRepository } from '@/src/repositories/ProfileRepository';
import { Subject, Material } from '@/src/types';
import { requiredXp } from '@/src/utils/progression';

export default function HomeScreen() {
  const subjectRepo = useSubjectRepository();
  const materialRepo = useMaterialRepository();
  const profileRepo = useProfileRepository();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [profile, setProfile] = useState<any>();
  const [lastMaterial, setLastMaterial] = useState<Material | null>(null);

  useEffect(() => {
    subjectRepo.list().then(setSubjects);
    profileRepo.get().then(setProfile);
  }, []);

  useEffect(() => {
    materialRepo.list().then((items) => {
      setLastMaterial(items[0] ?? null);
    });
  }, []);

  return (
    <View style={styles.container}>
      {profile && (
        <View style={styles.profileCard}>
          <Text style={styles.heading}>Профиль</Text>
          <Text>Уровень {profile.level}</Text>
          <Text>XP: {profile.xp} / {requiredXp(profile.level)}</Text>
          <Text>Streak: {profile.streak} дней</Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <ActionButton label="Добавить" onPress={() => router.push('/subjects')} />
        <ActionButton label="Тренировка" onPress={() => router.push('/train')} />
        <ActionButton label="Поиск" onPress={() => router.push('/subjects')} />
      </View>

      {lastMaterial && (
        <View style={styles.card}>
          <Text style={styles.heading}>Продолжить</Text>
          <Text style={styles.subtle}>{lastMaterial.title}</Text>
          <Pressable onPress={() => router.push(`/materials/${lastMaterial.id}`)}>
            <Text style={styles.link}>Открыть</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.heading}>Предметы</Text>
        <FlatList
          data={subjects}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable onPress={() => router.push(`/subjects/${item.id}`)} style={styles.row}>
              <Text>{item.name}</Text>
            </Pressable>
          )}
          ListEmptyComponent={<Text style={styles.subtle}>Нет предметов. Добавьте первый.</Text>}
        />
      </View>
    </View>
  );
}

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.actionButton}>
      <Text style={styles.actionButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12
  },
  profileCard: {
    backgroundColor: '#0ea5e9',
    padding: 16,
    borderRadius: 12
  },
  heading: { fontSize: 18, fontWeight: '600' },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4
  },
  row: { paddingVertical: 8 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  subtle: { color: '#64748b', marginTop: 4 },
  link: { color: '#0ea5e9', marginTop: 8 },
  actionButton: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12
  },
  actionButtonText: { color: 'white', fontWeight: '600' }
});
