import { Stack } from 'expo-router';

export default function AbasLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
