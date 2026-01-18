import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

type CheckInType = 'lunch' | 'dinner' | 'session';

interface EditCheckInModalProps {
  visible: boolean;
  currentType: string;
  onClose: () => void;
  onConfirm: (newType: CheckInType) => Promise<void>;
}

export default function EditCheckInModal({
  visible,
  currentType,
  onClose,
  onConfirm,
}: EditCheckInModalProps) {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  
  const [selectedType, setSelectedType] = useState<CheckInType>(
    currentType === 'entry' ? 'lunch' : (currentType as CheckInType)
  );
  const [processing, setProcessing] = useState(false);

  const checkInOptions = [
    { 
      value: 'lunch' as CheckInType, 
      label: 'Lunch', 
      icon: 'restaurant' as const, 
      color: theme.success 
    },
    { 
      value: 'dinner' as CheckInType, 
      label: 'Dinner', 
      icon: 'moon' as const, 
      color: '#F97316' 
    },
    { 
      value: 'session' as CheckInType, 
      label: 'Session', 
      icon: 'people' as const, 
      color: '#8B5CF6' 
    },
  ];

  const handleConfirm = async () => {
    if (selectedType === currentType) {
      onClose();
      return;
    }

    setProcessing(true);
    try {
      await onConfirm(selectedType);
      onClose();
    } catch (error) {
      console.error('Edit failed:', error);
    } finally {
      setProcessing(false);
    }
  };

  const styles = createStyles(theme);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={[styles.iconContainer, { backgroundColor: theme.primary + '15' }]}>
              <Ionicons name="create-outline" size={moderateScale(24)} color={theme.primary} />
            </View>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Edit Check-in
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={moderateScale(24)} color={theme.mutedText} />
            </TouchableOpacity>
          </View>

          {/* Current Type Info */}
          <View style={[styles.currentTypeBox, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
            <Ionicons name="information-circle" size={moderateScale(18)} color={theme.primary} />
            <Text style={[styles.currentTypeText, { color: theme.primary }]}>
              Current: <Text style={{ fontWeight: '700' }}>{currentType.toUpperCase()}</Text>
            </Text>
          </View>

          {/* Type Selection */}
          <Text style={[styles.selectionLabel, { color: theme.mutedText }]}>
            Change to:
          </Text>

          <View style={styles.optionsContainer}>
            {checkInOptions.map((option) => {
              const isSelected = selectedType === option.value;
              const isCurrentType = currentType === option.value;
              
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: isSelected ? option.color + '20' : theme.card,
                      borderColor: isSelected ? option.color : theme.border,
                      opacity: isCurrentType ? 0.5 : 1,
                    },
                  ]}
                  onPress={() => !isCurrentType && setSelectedType(option.value)}
                  disabled={isCurrentType || processing}
                >
                  <View style={[
                    styles.optionIconContainer,
                    { backgroundColor: isSelected ? option.color : theme.surface }
                  ]}>
                    <Ionicons 
                      name={option.icon} 
                      size={moderateScale(24)} 
                      color={isSelected ? '#FFFFFF' : theme.mutedText} 
                    />
                  </View>
                  <Text style={[
                    styles.optionLabel,
                    { color: isSelected ? option.color : theme.text }
                  ]}>
                    {option.label}
                  </Text>
                  {isSelected && (
                    <Ionicons 
                      name="checkmark-circle" 
                      size={moderateScale(20)} 
                      color={option.color} 
                    />
                  )}
                  {isCurrentType && (
                    <Text style={[styles.currentBadge, { color: theme.mutedText }]}>
                      Current
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Warning */}
          <View style={[styles.warningBox, { backgroundColor: theme.warning + '10', borderColor: theme.warning + '30' }]}>
            <Ionicons name="warning" size={moderateScale(16)} color={theme.warning} />
            <Text style={[styles.warningText, { color: theme.warning }]}>
              This action cannot be undone. Original type will be preserved in history.
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.cancelButton, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={onClose}
              disabled={processing}
            >
              <Text style={[styles.cancelButtonText, { color: theme.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                { 
                  backgroundColor: selectedType === currentType ? theme.border : theme.primary,
                  opacity: selectedType === currentType ? 0.5 : 1,
                }
              ]}
              onPress={handleConfirm}
              disabled={processing || selectedType === currentType}
            >
              {processing ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={moderateScale(20)} color="#FFFFFF" />
                  <Text style={styles.confirmButtonText}>Confirm Edit</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const createStyles = (theme: typeof DarkTheme) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: horizontalScale(20),
  },
  modalContent: {
    width: '100%',
    maxWidth: horizontalScale(400),
    backgroundColor: theme.background,
    borderRadius: moderateScale(20),
    padding: moderateScale(20),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
    gap: horizontalScale(12),
  },
  iconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    flex: 1,
    fontSize: moderateScale(20),
    fontWeight: '700',
  },
  closeButton: {
    padding: moderateScale(4),
  },
  currentTypeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    padding: moderateScale(12),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    marginBottom: verticalScale(16),
  },
  currentTypeText: {
    fontSize: moderateScale(14),
    fontWeight: '500',
  },
  selectionLabel: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    marginBottom: verticalScale(12),
  },
  optionsContainer: {
    gap: verticalScale(10),
    marginBottom: verticalScale(16),
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(14),
    borderRadius: moderateScale(12),
    borderWidth: 2,
    gap: horizontalScale(12),
  },
  optionIconContainer: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLabel: {
    flex: 1,
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  currentBadge: {
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: horizontalScale(8),
    padding: moderateScale(12),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    marginBottom: verticalScale(20),
  },
  warningText: {
    flex: 1,
    fontSize: moderateScale(12),
    fontWeight: '500',
    lineHeight: moderateScale(18),
  },
  actionButtons: {
    flexDirection: 'row',
    gap: horizontalScale(12),
  },
  cancelButton: {
    flex: 1,
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
  },
  confirmButtonText: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#FFFFFF',
  },
});