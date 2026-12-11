import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';

type DropdownFilterProps = {
  label: string;
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
};

export function DropdownFilter({ label, options, selected, onSelect }: DropdownFilterProps) {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.labelText}>{label}</Text> : null}
      <TouchableOpacity
        style={styles.dropdownBtn}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.selectedText} numberOfLines={1}>
          {selected}
        </Text>
        <ChevronDown size={16} color={COLORS.textMuted} strokeWidth={2.2} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setModalVisible(false)} />
          <View style={styles.sheet}>
            <View style={styles.handleBar} />
            <View style={styles.header}>
              <Text style={styles.title}>Pilih {label || 'Filter'}</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)} hitSlop={8}>
                <X size={20} color={COLORS.textMuted} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
              {options.map((opt) => {
                const active = opt === selected;
                return (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.optionItem, active && styles.optionItemActive]}
                    onPress={() => {
                      onSelect(opt);
                      setModalVisible(false);
                    }}
                    activeOpacity={0.78}
                  >
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>{opt}</Text>
                    {active ? <Check size={16} color={COLORS.primary} strokeWidth={2.4} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
    minWidth: 130,
    flex: 1,
  },
  labelText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 8,
  },
  selectedText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    maxHeight: '60%',
    elevation: 10,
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { paddingHorizontal: 16 },
  listContent: { paddingVertical: 10, gap: 6 },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
  },
  optionItemActive: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  optionText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  optionTextActive: { color: COLORS.primary, fontWeight: '800' },
});
