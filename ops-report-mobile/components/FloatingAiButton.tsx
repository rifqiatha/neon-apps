import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Bot } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { AiAssistantModal } from './AiAssistantModal';

interface FloatingAiButtonProps {
  moduleName?: string;
  contextSummary?: string;
}

export function FloatingAiButton({ moduleName = 'OPS Report', contextSummary = '' }: FloatingAiButtonProps) {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
        accessibilityLabel="Buka AI Assistant"
      >
        <Bot size={24} color="#FFFFFF" />
      </TouchableOpacity>
      <AiAssistantModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        moduleName={moduleName}
        contextSummary={contextSummary}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 999,
  },
});
