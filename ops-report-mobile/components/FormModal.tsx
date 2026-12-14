import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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
import { AlertCircle, Camera, Check, FileText, Image as ImageIcon, Trash2, X } from 'lucide-react-native';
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
  onSubmit: (values: Record<string, string>, photoUri?: string | null) => Promise<void> | void;
  title: string;
  subtitle?: string;
  fields: FormFieldConfig[];
  enablePhoto?: boolean;
};

// Sample placeholder receipt image for demonstration when photo is attached
const SAMPLE_RECEIPT_URI =
  'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80';

export function FormModal({ visible, onClose, onSubmit, title, subtitle, fields, enablePhoto = true }: Props) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [photoUri, setPhotoUri] = useState<string | null>(null);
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
      setPhotoUri(null);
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

  const handleAttachPhoto = (type: 'camera' | 'gallery') => {
    setPhotoUri(SAMPLE_RECEIPT_URI);
    // OCR Auto-Fill Simulation
    setFormData((prev) => ({
      ...prev,
      penerima: prev.penerima || (type === 'camera' ? 'Toko Buku Gramedia' : 'Supermarket BSI'),
      nominal: prev.nominal || '150000',
      ocr: prev.ocr || `[OCR Auto-Deteksi dari ${type === 'camera' ? 'Kamera' : 'Galeri'}]: Gramedia Rp150.000 (Terkonfirmasi)`,
    }));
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
      await onSubmit(formData, photoUri);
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

              {enablePhoto ? (
                <View style={styles.fieldWrap}>
                  <Text style={styles.label}>Foto / Struk Transaksi (OCR Otomatis)</Text>
                  {photoUri ? (
                    <View style={styles.photoPreviewContainer}>
                      <Image source={{ uri: photoUri }} style={styles.photoPreview} />
                      <View style={styles.photoBadge}>
                        <FileText size={12} color="#FFFFFF" />
                        <Text style={styles.photoBadgeText}>Struk Terlampir (OCR Active)</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.removePhotoBtn}
                        onPress={() => setPhotoUri(null)}
                        activeOpacity={0.8}
                      >
                        <Trash2 size={16} color="#FFFFFF" strokeWidth={2.2} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.photoButtonsRow}>
                      <TouchableOpacity
                        style={styles.photoBtn}
                        onPress={() => handleAttachPhoto('camera')}
                        activeOpacity={0.8}
                      >
                        <Camera size={18} color={COLORS.primary} strokeWidth={2.2} />
                        <Text style={styles.photoBtnText}>Kamera Struk</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.photoBtn}
                        onPress={() => handleAttachPhoto('gallery')}
                        activeOpacity={0.8}
                      >
                        <ImageIcon size={18} color={COLORS.primary} strokeWidth={2.2} />
                        <Text style={styles.photoBtnText}>Pilih Galeri</Text>
                      </TouchableOpacity>
                    </View>
                  )}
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
                onPress={() => void handleSubmit()}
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
    borderBottomColor: COLORS.borderLight,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  body: {
    paddingHorizontal: 20,
    maxHeight: 420,
  },
  bodyContent: {
    paddingVertical: 16,
    gap: 16,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  fieldWrap: {
    gap: 6,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  req: {
    color: COLORS.danger,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  photoButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: 'rgba(30, 58, 138, 0.2)',
  },
  photoBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  photoPreviewContainer: {
    position: 'relative',
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  photoPreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  photoBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    padding: 8,
    borderRadius: 999,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelBtnText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: '700',
  },
  submitBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  submitDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
