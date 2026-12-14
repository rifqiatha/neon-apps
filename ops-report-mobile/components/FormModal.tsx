import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';

export type FormFieldConfig = {
  key: string;
  label: string;
  placeholder?: string;
  initialValue?: string;
  required?: boolean;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  type?: 'text' | 'chip';
  chipOptions?: string[];
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (values: Record<string, string>) => Promise<void> | void;
  title: string;
  subtitle?: string;
  fields: FormFieldConfig[];
};

export function FormModal({ visible, onClose, onSubmit, title, subtitle, fields }: Props) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [kbHeight, setKbHeight] = useState(0);

  useEffect(() => {
    if (visible) {
      const initial: Record<string, string> = {};
      fields.forEach((f) => {
        initial[f.key] = f.initialValue ?? '';
      });
      setFormData(initial);
      setError(null);
    }
  }, [visible, fields]);

  useEffect(() => {
    if (!visible) {
      setKbHeight(0);
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', (e) =>
      setKbHeight(e.endCoordinates.height),
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKbHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const handleChange = (key: string, val: string) => {
    setFormData((prev) => ({ ...prev, [key]: val }));
    if (error) setError(null);
  };

  const handleSubmit = async () => {
    for (const f of fields) {
      if (f.required && !formData[f.key]?.trim()) {
        setError(`Mohon isi ${f.label.toLowerCase()} terlebih dahulu.`);
        return;
      }
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(formData);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan data.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.overlay,
          Platform.OS === 'android' && kbHeight > 0 ? { paddingBottom: kbHeight } : null,
        ]}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoidView}
        >
          <View style={styles.sheet}>
            <View style={styles.handleBar} />
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.title}>{title}</Text>
                {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={8}>
                <X size={20} color={COLORS.textMuted} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.body}
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {error ? (
                <View style={styles.errorBox}>
                  <AlertCircle size={16} color={COLORS.danger} strokeWidth={2} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {fields.map((f) => {
                const val = formData[f.key] ?? '';
                if (f.type === 'chip' && f.chipOptions?.length) {
                  return (
                    <View key={f.key} style={styles.fieldWrap}>
                      <Text style={styles.label}>
                        {f.label} {f.required ? <Text style={styles.req}>*</Text> : null}
                      </Text>
                      <View style={styles.chipRow}>
                        {f.chipOptions.map((opt) => {
                          const active = val.toLowerCase() === opt.toLowerCase();
                          return (
                            <TouchableOpacity
                              key={opt}
                              style={[styles.chip, active && styles.chipActive]}
                              onPress={() => handleChange(f.key, opt)}
                              activeOpacity={0.8}
                            >
                              {active ? <Check size={14} color="#FFFFFF" strokeWidth={2.4} /> : null}
                              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                {opt}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  );
                }

                return (
                  <View key={f.key} style={styles.fieldWrap}>
                    <Text style={styles.label}>
                      {f.label} {f.required ? <Text style={styles.req}>*</Text> : null}
                    </Text>
                    <TextInput
                      style={[styles.input, f.multiline && styles.inputMultiline]}
                      value={val}
                      onChangeText={(t) => handleChange(f.key, t)}
                      placeholder={f.placeholder}
                      placeholderTextColor={COLORS.textMuted}
                      multiline={f.multiline}
                      numberOfLines={f.multiline ? 3 : 1}
                      keyboardType={f.keyboardType ?? 'default'}
                    />
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={submitting}>
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn, submitting && styles.submitDisabled]}
                onPress={handleSubmit}
                disabled={submitting}
                activeOpacity={0.85}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Simpan Data</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  avoidView: {
    maxHeight: '88%',
    width: '100%',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    elevation: 10,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  handleBar: {
    width: 38,
    height: 5,
    borderRadius: 999,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerText: { flex: 1 },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  subtitle: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { maxHeight: 420 },
  bodyContent: { padding: 20, gap: 14 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    borderRadius: 12,
    padding: 11,
  },
  errorText: { flex: 1, color: COLORS.danger, fontSize: 13, fontWeight: '600' },
  fieldWrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  req: { color: COLORS.danger },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 14.5, fontWeight: '700', color: COLORS.textMuted },
  submitBtn: {
    flex: 1.6,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitDisabled: { opacity: 0.7 },
  submitBtnText: { fontSize: 14.5, fontWeight: '800', color: '#FFFFFF' },
});
