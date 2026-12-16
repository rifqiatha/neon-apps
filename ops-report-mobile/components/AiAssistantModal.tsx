import React, { useEffect, useRef, useState } from 'react';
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
import { Bot, Send, Settings2, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import {
  aiLastModel,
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
  const [model, setModel] = useState('llama-3.3-70b-instruct,gemma-3-27b,qwen2.5-72b-instruct,gpt-4o-mini');
  const [error, setError] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chatRef = useRef<any>(null);
  const [kbHeight, setKbHeight] = useState(0);

  useEffect(() => {
    if (visible) {
      void getFreeLlmConfig().then((cfg) => {
        setBaseUrl(cfg.baseUrl);
        setApiKey(cfg.apiKey);
        setModel(cfg.model);
      });
    }
  }, [visible]);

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
      <View
        style={[
          styles.overlay,
          Platform.OS === 'android' && kbHeight > 0 ? { paddingBottom: kbHeight } : null,
        ]}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[
            styles.sheet,
            Platform.OS === 'android' && kbHeight > 0 ? styles.sheetKeyboardOpen : null,
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.botBadge}>
                <Bot size={18} color="#0284C7" strokeWidth={2.2} />
              </View>
              <View style={styles.headerTitleWrap}>
                <Text style={styles.title} numberOfLines={1}>AI Assistant ({moduleName})</Text>
                <Text style={styles.subtitle}>
                  Powered by FreeLLMAPI {aiLastModel ? `(${aiLastModel})` : ''}
                </Text>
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
                autoCorrect={false}
                keyboardType="url"
              />
              <Text style={styles.configLabel}>Daftar Model / Agent (Pisahkan koma)</Text>
              <TextInput
                style={styles.configInput}
                value={model}
                onChangeText={setModel}
                placeholder="llama-3.3-70b-instruct,gemma-3-27b,gpt-4o-mini"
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

          <ScrollView
            ref={chatRef}
            style={styles.chatArea}
            contentContainerStyle={styles.chatContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => chatRef.current?.scrollToEnd({ animated: true })}
          >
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
              onSubmitEditing={() => void handleSend()}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (loading || !prompt.trim()) && styles.sendBtnDisabled]}
              onPress={() => void handleSend()}
              disabled={loading || !prompt.trim()}
              activeOpacity={0.85}
            >
              <Send size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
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
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '85%',
    maxHeight: '85%',
    padding: 16,
  },
  sheetKeyboardOpen: {
    height: '92%',
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  botBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
  },
  configBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    gap: 6,
  },
  configLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginTop: 4,
  },
  configInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    color: '#0F172A',
  },
  saveBtn: {
    backgroundColor: '#0284C7',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  chatArea: {
    flex: 1,
    marginVertical: 10,
  },
  chatContent: {
    gap: 10,
    paddingBottom: 10,
  },
  emptyText: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#0284C7',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    color: '#0F172A',
    lineHeight: 20,
  },
  userBubbleText: {
    color: '#FFFFFF',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  input: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxHeight: 80,
    fontSize: 14,
    color: '#0F172A',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#CBD5E1',
  },
});
