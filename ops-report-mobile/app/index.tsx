import React from 'react';
import { Redirect } from 'expo-router';
import { useSession } from '../store/session';

export default function RootIndex() {
  const authenticated = useSession((state) => state.authenticated);
  const checking = useSession((state) => state.checking);

  if (checking) return null;

  if (!authenticated) {
    return <Redirect href="/login" />;
  }

  return <Redirect href="/(tabs)/menu" />;
}
