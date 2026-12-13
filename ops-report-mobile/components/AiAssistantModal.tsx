import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Bot, Send, Settings2, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import {
  askFreeLlm,
  ChatMessage,
  getFreeLlmConfig,
  saveFreeLlmConfig,
} from '../services/freellmapi';

interface AiAssistantModalProps {
  visible: boolean;
  onClose: () => void;
  moduleName?: string;
  contextSummary?: string;
}

export function AiAssistantModal({
  visible,
  onClose,
  moduleName = 'OPS Report',
  contextSummary = '',
}: AiAssistantModalProps) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [baseUrl, setBaseUrl] = useState('http://10.0.2.2:3000/v1');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('auto');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      void getFreeLlmConfig().then((cfg) => {
        setBaseUrl(cfg.baseUrl);
        setApiKey(cfg.apiKey);
        setModel(cfg.model);
      });
    }
  }, [visible]);

  const handleSaveConfig = async () => {
    await saveFreeLlmConfig({ baseUrl, apiKey, model });
    setShowConfig(false);
    setError(null);
  };

  const handleSend = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    const systemMsg: ChatMessage = {
      role: 'system',
      content: `Anda adalah asisten AI operasional untuk aplikasi OPS Report (${moduleName}). Jawab singkat, jelas, dan dalam Bahasa Indonesia.${contextSummary ? ` Konteks data saat ini: ${contextSummary}` : ''}`,
    };

    const userMsg: ChatMessage = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setPrompt('');
    setLoading(true);
    setError(null);

    try {
      const reply = await askFreeLlm([systemMsg, ...nextMessages], {
        baseUrl,
        apiKey,
        model,
      });
      setMessages([...nextMessages, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghubungi FreeLLMAPI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.botBadge}>
                <Bot size={18} color="#0284C7" strokeWidth={2.2} />
              </View>
              <View>
                <Text style={styles.title}>AI Assistant ({moduleName})</Text>
                <Text style={styles.subtitle}>Powered by FreeLLMAPI</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => setShowConfig((v) => !v)}
                accessibilityLabel="Pengaturan FreeLLMAPI"
              >
                <Settings2 size={18} color={COLORS.text} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={onClose} accessibilityLabel="Tutup">
                <X size={18} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </View>

          {showConfig && (
            <View style={styles.configBox}>
              <Text style={styles.configLabel}>Base URL (OpenAI-compatible /v1)</Text>
              <TextInput
                style={styles.configInput}
                value={baseUrl}
                onChangeText={setBaseUrl}
                placeholder="http://10.0.2.2:3000/v1"
                autoCapitalize="none"
              />
              <Text style={styles.configLabel}>Model / Agent</Text>
              <TextInput
                style={styles.configInput}
                value={model}
                onChangeText={setModel}
                placeholder="auto"
                autoCapitalize="none"
              />
              <Text style={styles.configLabel}>API Key (opsional)</Text>
              <TextInput
                style={styles.configInput}
                value={apiKey}
                onChangeText={setApiKey}
                placeholder="Kosongkan jika tanpa auth"
                secureTextEntry
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveConfig}>
                <Text style={styles.saveBtnText}>Simpan Konfigurasi</Text>
              </TouchableOpacity>
            </View>
          )}

          <ScrollView style={styles.chatArea} contentContainerStyle={styles.chatContent}>
            {messages.length === 0 && (
              <Text style={styles.emptyText}>
                Tanyakan apa saja terkait {moduleName}, analisis data, atau troubleshooting error.
              </Text>
            )}
            {messages.map((m, idx) => (
              <View
                key={idx}
                style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.aiBubble]}
              >
                <Text style={[styles.bubbleText, m.role === 'user' && styles.userBubbleText]}>
                  {m.content}
                </Text>
              </View>
            ))}
            {loading && <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 8 }} />}
            {error && <Text style={styles.errorText}>{error}</Text>}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={prompt}
              onChangeText={setPrompt}
              placeholder={`Tanya AI tentang ${moduleName}…`}
              placeholderTextColor="#94A3B8"
              multiline
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={loading}>
              <Send size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    minHeight: '55%',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  botBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 11.5, color: '#64748B', fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  configBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  configLabel: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
  configInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
    color: '#0F172A',
  },
  saveBtn: {
    backgroundColor: '#0284C7',
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  chatArea: { flex: 1, marginVertical: 10 },
  chatContent: { gap: 8, paddingBottom: 8 },
  emptyText: { textAlign: 'center', color: '#94A3B8', fontSize: 13, marginTop: 24 },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
  },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#0284C7' },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: '#F1F5F9' },
  bubbleText: { fontSize: 13.5, color: '#0F172A', lineHeight: 19 },
  userBubbleText: { color: '#FFFFFF' },
  errorText: { color: '#DC2626', fontSize: 12.5, marginTop: 6, fontWeight: '600' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  input: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    maxHeight: 90,
    color: '#0F172A',
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
