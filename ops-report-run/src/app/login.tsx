import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import { useSession } from '../store/session';
import { Lock, AlertCircle, LayoutGrid } from 'lucide-react-native';
import { COLORS } from '../constants/colors';

export default function LoginScreen() {
  const { login, checking } = useSession();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setError('');
    if (!password) {
      setError('Masukkan kata sandi.');
      return;
    }
    setSubmitting(true);
    try {
      const ok = await login(password);
      if (!ok) {
        setError('Kata sandi salah. Coba: admin123');
      }
    } catch {
      setError('Terjadi kesalahan saat masuk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoWrap}>
          <LayoutGrid size={44} color={COLORS.primary} strokeWidth={2.6} />
        </View>
        <Text style={styles.appName}>OPS Report Mobile</Text>
        <Text style={styles.tagline}>Super App Laporan Operasional</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Masuk ke Dashboard</Text>
        <Text style={styles.hint}>
          Gunakan kata sandi admin untuk membuka semua menu operasional.
        </Text>

        <View style={styles.inputWrap}>
          <Lock size={20} color={COLORS.textMuted} strokeWidth={1.8} />
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Kata sandi"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="off"
            onSubmitEditing={handleLogin}
          />
        </View>

        {error && (
          <View style={styles.errorRow}>
            <AlertCircle size={16} color={COLORS.danger} strokeWidth={2} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={submitting || checking}
          activeOpacity={0.85}
        >
          {checking || submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" style={styles.spinner} />
          ) : (
            <Text style={styles.buttonText}>Masuk</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Kata sandi demo: <Text style={styles.footerPass}>admin123</Text>
          </Text>
          <Text style={styles.footerText}>
            Terhubung ke: <Text style={styles.footerUrl}>https://sisops-bsi.site</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: 14,
  },
  appName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
  },
  hint: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: 22,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F9FC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 52,
    color: COLORS.text,
    fontSize: 15,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  errorText: {
    marginLeft: 8,
    fontSize: 13,
    color: COLORS.danger,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  spinner: { position: 'absolute' },
  footer: {
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  footerPass: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  footerUrl: {
    color: COLORS.secondary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
