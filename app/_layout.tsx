import { Stack } from 'expo-router';
import { View, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { AppProviders } from '@/src/components/AppProviders';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProviders>
          <View style={{ flex: 1, backgroundColor: colorScheme === 'dark' ? '#0f172a' : '#f8fafc' }}>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
            <Stack>
              <Stack.Screen name="index" options={{ title: 'ExamPrep' }} />
              <Stack.Screen name="subjects/index" options={{ title: 'Предметы' }} />
              <Stack.Screen name="subjects/[id]" options={{ title: 'Предмет' }} />
              <Stack.Screen name="materials/[id]" options={{ title: 'Материал' }} />
              <Stack.Screen name="train" options={{ title: 'Тренировка' }} />
              <Stack.Screen name="import" options={{ title: 'Импорт' }} />
              <Stack.Screen name="sync" options={{ title: 'Синхронизация' }} />
            </Stack>
          </View>
        </AppProviders>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
