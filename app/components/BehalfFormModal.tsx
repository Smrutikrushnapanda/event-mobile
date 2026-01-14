import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

interface BehalfFormModalProps {
  visible: boolean;
  farmerName: string;
  onClose: () => void;
  onSubmit: (data: { behalfName: string; behalfMobile: string; behalfGender: string }) => Promise<void>;
}

export default function BehalfFormModal({
  visible,
  farmerName,
  onClose,
  onSubmit,
}: BehalfFormModalProps) {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  const styles = createStyles(theme);

  const [behalfName, setBehalfName] = useState("");
  const [behalfMobile, setBehalfMobile] = useState("");
  const [behalfGender, setBehalfGender] = useState<"male" | "female" | "others">("male");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    // Validation
    if (!behalfName.trim()) {
      Alert.alert("Validation Error", "Please enter the name of person attending");
      return;
    }

    if (!behalfMobile.trim()) {
      Alert.alert("Validation Error", "Please enter mobile number");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(behalfMobile)) {
      Alert.alert("Validation Error", "Please enter a valid 10-digit mobile number");
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        behalfName: behalfName.trim(),
        behalfMobile: behalfMobile.trim(),
        behalfGender,
      });

      // Reset form
      setBehalfName("");
      setBehalfMobile("");
      setBehalfGender("male");
      setSubmitting(false);
    } catch (error: any) {
      setSubmitting(false);
      Alert.alert("Error", error.message || "Failed to add behalf person");
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: theme.surface }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.iconCircle, { backgroundColor: theme.warning + '20' }]}>
                <Ionicons name="person-add" size={moderateScale(24)} color={theme.warning} />
              </View>
              <View>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                  Attending On Behalf
                </Text>
                <Text style={[styles.headerSubtitle, { color: theme.mutedText }]}>
                  Instead of {farmerName}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={moderateScale(24)} color={theme.text} />
            </TouchableOpacity>
          </View>

          {/* Info Banner */}
          <View style={[styles.infoBanner, { backgroundColor: theme.primary + '10' }]}>
            <Ionicons name="information-circle" size={moderateScale(20)} color={theme.primary} />
            <Text style={[styles.infoBannerText, { color: theme.primary }]}>
              Enter details of the person attending on behalf of the registered farmer
            </Text>
          </View>

          <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                Attendee Name *
              </Text>
              <View style={[styles.inputWrapper, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <Ionicons name="person" size={moderateScale(20)} color={theme.mutedText} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Enter full name"
                  placeholderTextColor={theme.mutedText}
                  value={behalfName}
                  onChangeText={setBehalfName}
                  autoCapitalize="words"
                  editable={!submitting}
                />
              </View>
            </View>

            {/* Mobile Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                Mobile Number *
              </Text>
              <View style={[styles.inputWrapper, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <Ionicons name="call" size={moderateScale(20)} color={theme.mutedText} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Enter 10-digit mobile"
                  placeholderTextColor={theme.mutedText}
                  value={behalfMobile}
                  onChangeText={setBehalfMobile}
                  keyboardType="phone-pad"
                  maxLength={10}
                  editable={!submitting}
                />
              </View>
            </View>

            {/* Gender Selection */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                Gender *
              </Text>
              <View style={styles.genderContainer}>
                {(['male', 'female', 'others'] as const).map((gender) => (
                  <TouchableOpacity
                    key={gender}
                    style={[
                      styles.genderButton,
                      {
                        backgroundColor: behalfGender === gender ? theme.primary + '20' : theme.background,
                        borderColor: behalfGender === gender ? theme.primary : theme.border,
                      },
                    ]}
                    onPress={() => setBehalfGender(gender)}
                    disabled={submitting}
                  >
                    <Ionicons
                      name={
                        gender === 'male' ? 'male' :
                        gender === 'female' ? 'female' :
                        'transgender'
                      }
                      size={moderateScale(20)}
                      color={behalfGender === gender ? theme.primary : theme.mutedText}
                    />
                    <Text
                      style={[
                        styles.genderButtonText,
                        { color: behalfGender === gender ? theme.primary : theme.text },
                      ]}
                    >
                      {gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Original Farmer Info */}
            <View style={[styles.originalFarmerCard, { backgroundColor: theme.card }]}>
              <Text style={[styles.originalFarmerLabel, { color: theme.mutedText }]}>
                Originally Registered:
              </Text>
              <Text style={[styles.originalFarmerName, { color: theme.text }]}>
                {farmerName}
              </Text>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={[styles.actionButtons, { borderTopColor: theme.border }]}>
            <TouchableOpacity
              style={[styles.cancelButton, { backgroundColor: theme.danger + '15' }]}
              onPress={onClose}
              disabled={submitting}
            >
              <Text style={[styles.cancelButtonText, { color: theme.danger }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: theme.primary }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={moderateScale(20)} color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>Confirm Behalf</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (theme: typeof DarkTheme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    modalContainer: {
      borderTopLeftRadius: moderateScale(24),
      borderTopRightRadius: moderateScale(24),
      maxHeight: "90%",
      paddingTop: verticalScale(20),
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: horizontalScale(20),
      marginBottom: verticalScale(16),
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: horizontalScale(12),
      flex: 1,
    },
    iconCircle: {
      width: moderateScale(48),
      height: moderateScale(48),
      borderRadius: moderateScale(24),
      justifyContent: "center",
      alignItems: "center",
    },
    headerTitle: {
      fontSize: moderateScale(18),
      fontWeight: "700",
    },
    headerSubtitle: {
      fontSize: moderateScale(12),
      fontWeight: "500",
      marginTop: verticalScale(2),
    },
    closeButton: {
      padding: moderateScale(8),
    },
    infoBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: horizontalScale(10),
      padding: moderateScale(12),
      marginHorizontal: horizontalScale(20),
      borderRadius: moderateScale(12),
      marginBottom: verticalScale(16),
    },
    infoBannerText: {
      fontSize: moderateScale(12),
      fontWeight: "500",
      flex: 1,
    },
    formContainer: {
      paddingHorizontal: horizontalScale(20),
      maxHeight: verticalScale(400),
    },
    inputGroup: {
      marginBottom: verticalScale(16),
    },
    label: {
      fontSize: moderateScale(14),
      fontWeight: "600",
      marginBottom: verticalScale(8),
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: moderateScale(12),
      paddingHorizontal: horizontalScale(16),
      paddingVertical: verticalScale(12),
      gap: horizontalScale(10),
    },
    input: {
      flex: 1,
      fontSize: moderateScale(15),
      fontWeight: "500",
    },
    genderContainer: {
      flexDirection: "row",
      gap: horizontalScale(10),
    },
    genderButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: horizontalScale(8),
      paddingVertical: verticalScale(12),
      borderRadius: moderateScale(12),
      borderWidth: 2,
    },
    genderButtonText: {
      fontSize: moderateScale(13),
      fontWeight: "600",
    },
    originalFarmerCard: {
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      marginTop: verticalScale(8),
      marginBottom: verticalScale(16),
    },
    originalFarmerLabel: {
      fontSize: moderateScale(12),
      fontWeight: "500",
      marginBottom: verticalScale(4),
    },
    originalFarmerName: {
      fontSize: moderateScale(16),
      fontWeight: "700",
    },
    actionButtons: {
      flexDirection: "row",
      paddingHorizontal: horizontalScale(20),
      paddingVertical: verticalScale(16),
      gap: horizontalScale(12),
      borderTopWidth: 1,
    },
    cancelButton: {
      flex: 1,
      paddingVertical: verticalScale(14),
      borderRadius: moderateScale(12),
      alignItems: "center",
      justifyContent: "center",
    },
    cancelButtonText: {
      fontSize: moderateScale(15),
      fontWeight: "600",
    },
    submitButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: horizontalScale(8),
      paddingVertical: verticalScale(14),
      borderRadius: moderateScale(12),
    },
    submitButtonText: {
      fontSize: moderateScale(15),
      fontWeight: "600",
      color: "#FFFFFF",
    },
  });