import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RegistrationResponse } from "@/api/api";

type ActivityType = "entry" | "lunch" | "dinner" | "session";

interface CheckInHistory {
  entry?: boolean;
  lunch?: boolean;
  dinner?: boolean;
  session?: boolean;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.19.144.5:5000';

export default function AttendanceDetailsScreen() {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [scannedData, setScannedData] = useState<RegistrationResponse | null>(null);
  const [processing, setProcessing] = useState(false);
  const [checkInHistory, setCheckInHistory] = useState<CheckInHistory>({});
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>("entry");
  
  // ✅ Success toast state
  const [successMessage, setSuccessMessage] = useState<string>("");
  const successOpacity = useRef(new Animated.Value(0)).current;

  // ✅ Parse registration data on mount
  useEffect(() => {
    if (params.registrationData) {
      try {
        const registration: RegistrationResponse = JSON.parse(params.registrationData as string);
        setScannedData(registration);
        
        // Extract check-in history
        const history: CheckInHistory = {
          entry: registration.hasCheckedIn?.entry || false,
          lunch: registration.hasCheckedIn?.lunch || false,
          dinner: registration.hasCheckedIn?.dinner || false,
          session: registration.hasCheckedIn?.session || false,
        };
        
        setCheckInHistory(history);
        
        // Auto-select first incomplete activity
        const nextActivity = getNextIncompleteActivity(history);
        if (nextActivity) {
          setSelectedActivity(nextActivity);
        }
      } catch (error) {
        console.error('Failed to parse registration data:', error);
        Alert.alert('Error', 'Invalid registration data');
        router.back();
      }
    }
  }, [params.registrationData]);

  // ✅ Get next incomplete activity
  const getNextIncompleteActivity = (history: CheckInHistory): ActivityType | null => {
    if (!history.entry) return "entry";
    if (!history.lunch) return "lunch";
    if (!history.dinner) return "dinner";
    if (!history.session) return "session";
    return null;
  };

  // ✅ Check if all activities are complete
  const allActivitiesComplete = (history: CheckInHistory): boolean => {
    return !!(history.entry && history.lunch && history.dinner && history.session);
  };

  // ✅ Show success toast
  const showSuccessToast = (message: string) => {
    setSuccessMessage(message);
    Animated.sequence([
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(successOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setSuccessMessage(""));
  };

  const getActivityInfo = (activity: ActivityType) => {
    const activityMap = {
      entry: { icon: "log-in" as const, label: "Entry", color: theme.primary },
      lunch: { icon: "restaurant" as const, label: "Lunch", color: theme.success },
      dinner: { icon: "moon" as const, label: "Dinner", color: "#F97316" },
      session: { icon: "people" as const, label: "Session", color: "#8B5CF6" },
    };
    return activityMap[activity];
  };

// ✅ Confirm action handler - NOW USING FAST CHECK-IN!
const handleConfirmAction = async () => {
  if (!scannedData) return;
  
  const activityInfo = getActivityInfo(selectedActivity);
  
  if (checkInHistory[selectedActivity]) {
    Alert.alert("Already Marked", `${activityInfo.label} has already been marked.`);
    return;
  }
  
  setProcessing(true);

  try {
    // ✅ USE NEW FAST CHECK-IN ENDPOINT (50x faster!)
    const response = await fetch(`${API_URL}/registrations/fast-checkin/${scannedData.qrCode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: selectedActivity,
        scannedBy: "Volunteer",
        wasDelegate: false,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Check-in failed');
    }
    
    const result = await response.json();
    
    // ✅ Check response success
    if (!result.success) {
      throw new Error(result.message || 'Check-in failed');
    }
    
    // ✅ Update local history
    const updatedHistory = { ...checkInHistory, [selectedActivity]: true };
    setCheckInHistory(updatedHistory);
    
    // ✅ Show success toast
    showSuccessToast(`✅ ${activityInfo.label} marked successfully!`);
    
    // ✅ Auto-select next incomplete activity
    const nextActivity = getNextIncompleteActivity(updatedHistory);
    if (nextActivity) {
      setSelectedActivity(nextActivity);
    }
    
    // ✅ If all complete, navigate back after 2.5 seconds
    if (allActivitiesComplete(updatedHistory)) {
      setTimeout(() => {
        router.back();
      }, 2500);
    }
    
    setProcessing(false);
  } catch (error: any) {
    console.error('❌ Action Error:', error);
    setProcessing(false);
    Alert.alert("Error", error.message || "Operation failed. Please try again.");
  }
};

  const styles = createStyles(theme);
  const allComplete = allActivitiesComplete(checkInHistory);

  // ✅ Success Toast Component
  const SuccessToast = () => {
    if (!successMessage) return null;
    
    return (
      <Animated.View 
        style={[
          styles.successToast, 
          { 
            backgroundColor: theme.success,
            opacity: successOpacity,
          }
        ]}
      >
        <Ionicons name="checkmark-circle" size={moderateScale(24)} color="#FFFFFF" />
        <Text style={styles.successToastText}>{successMessage}</Text>
      </Animated.View>
    );
  };

  if (!scannedData) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Success Toast */}
      <SuccessToast />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={moderateScale(24)} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Mark Attendance</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Photo */}
        <View style={styles.photoContainer}>
          {scannedData.photoUrl ? (
            <Image
              source={{ uri: `${API_URL}${scannedData.photoUrl}` }}
              style={styles.userPhoto}
            />
          ) : (
            <View style={[styles.photoPlaceholder, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="person" size={moderateScale(50)} color={theme.primary} />
            </View>
          )}
        </View>

        {/* Name & QR Code */}
        <View style={styles.nameSection}>
          <Text style={[styles.userName, { color: theme.text }]}>
            {scannedData.name}
          </Text>
          <View style={[styles.qrBadge, { backgroundColor: theme.primary + '15' }]}>
            <Ionicons name="qr-code" size={moderateScale(14)} color={theme.primary} />
            <Text style={[styles.qrText, { color: theme.primary }]}>
              {scannedData.qrCode}
            </Text>
          </View>
        </View>

        {/* ✅ All Complete Banner */}
        {allComplete && (
          <View style={[styles.completeBanner, { backgroundColor: theme.success + '15' }]}>
            <Ionicons name="checkmark-circle" size={moderateScale(24)} color={theme.success} />
            <Text style={[styles.completeText, { color: theme.success }]}>
              All Activities Completed! 🎉
            </Text>
          </View>
        )}

        {/* ✅ Activity Selection Grid - Only if not all complete */}
        {!allComplete && (
          <View style={styles.activitySelectionContainer}>
            <Text style={[styles.activitySelectionTitle, { color: theme.text }]}>
              Select Activity to Mark
            </Text>
            <View style={styles.activitySelectionGrid}>
              {(['entry', 'lunch', 'dinner', 'session'] as ActivityType[]).map((activity) => {
                const info = getActivityInfo(activity);
                const isCompleted = checkInHistory[activity];
                const isSelected = selectedActivity === activity;
                
                return (
                  <TouchableOpacity
                    key={activity}
                    style={[
                      styles.activitySelectionItem,
                      { 
                        backgroundColor: isSelected ? info.color + '20' : theme.card,
                        borderColor: isSelected ? info.color : theme.border,
                        opacity: isCompleted ? 0.5 : 1,
                      },
                    ]}
                    onPress={() => !isCompleted && setSelectedActivity(activity)}
                    disabled={isCompleted}
                  >
                    <Ionicons 
                      name={isCompleted ? "checkmark-circle" : info.icon} 
                      size={moderateScale(28)} 
                      color={isCompleted ? theme.success : isSelected ? info.color : theme.mutedText} 
                    />
                    <Text 
                      style={[
                        styles.activitySelectionLabel, 
                        { color: isSelected ? info.color : theme.text }
                      ]}
                    >
                      {info.label}
                    </Text>
                    {isCompleted && (
                      <Text style={[styles.completedLabel, { color: theme.success }]}>
                        ✓ Done
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Activity Status Summary */}
        <View style={styles.activityStatusContainer}>
          <Text style={[styles.activityStatusTitle, { color: theme.text }]}>
            Activity Status
          </Text>
          <View style={styles.activityStatusGrid}>
            {(['entry', 'lunch', 'dinner', 'session'] as ActivityType[]).map((activity) => {
              const info = getActivityInfo(activity);
              return (
                <View key={activity} style={styles.activityStatusItem}>
                  <Ionicons 
                    name={checkInHistory[activity] ? "checkmark-circle" : "ellipse-outline"} 
                    size={moderateScale(24)} 
                    color={checkInHistory[activity] ? theme.success : theme.mutedText} 
                  />
                  <Text style={[styles.activityStatusText, { color: theme.mutedText }]}>
                    {info.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Details Grid */}
        <View style={styles.detailsGrid}>
          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <Ionicons name="call" size={moderateScale(18)} color={theme.primary} />
            <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Mobile</Text>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {scannedData.mobile}
            </Text>
          </View>

          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <Ionicons name="location" size={moderateScale(18)} color={theme.primary} />
            <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Village</Text>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {scannedData.village}
            </Text>
          </View>

          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <Ionicons name="business" size={moderateScale(18)} color={theme.primary} />
            <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Block</Text>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {scannedData.block}
            </Text>
          </View>

          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <Ionicons name="pricetag" size={moderateScale(18)} color={theme.primary} />
            <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Category</Text>
            <Text style={[styles.detailValue, { color: theme.text }]} numberOfLines={1}>
              {scannedData.category}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons - Only if not all complete */}
      {!allComplete && (
        <View style={[styles.actionButtons, { backgroundColor: theme.surface }]}>
          <TouchableOpacity
            style={[styles.cancelButton, { backgroundColor: theme.danger + '15' }]}
            onPress={() => router.back()}
            disabled={processing}
          >
            <Ionicons name="close-circle" size={moderateScale(20)} color={theme.danger} />
            <Text style={[styles.cancelButtonText, { color: theme.danger }]}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.confirmButton, 
              { backgroundColor: getActivityInfo(selectedActivity).color }
            ]}
            onPress={handleConfirmAction}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons 
                  name={getActivityInfo(selectedActivity).icon} 
                  size={moderateScale(20)} 
                  color="#FFFFFF" 
                />
                <Text style={styles.confirmButtonText}>
                  Mark {getActivityInfo(selectedActivity).label}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof DarkTheme) => StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
  },
  backButton: {
    padding: moderateScale(8),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
  },
  headerSpacer: {
    width: moderateScale(40),
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(20),
    paddingBottom: verticalScale(100),
  },
  successToast: {
    position: 'absolute',
    top: verticalScale(12),
    left: horizontalScale(20),
    right: horizontalScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(20),
    borderRadius: moderateScale(12),
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  successToastText: {
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    fontWeight: '600',
    flex: 1,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  userPhoto: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    borderWidth: 3,
    borderColor: '#2563EB',
  },
  photoPlaceholder: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameSection: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  userName: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    marginBottom: verticalScale(8),
  },
  qrBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(12),
  },
  qrText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  completeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(16),
  },
  completeText: {
    fontSize: moderateScale(16),
    fontWeight: '700',
  },
  activitySelectionContainer: {
    marginBottom: verticalScale(16),
  },
  activitySelectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    marginBottom: verticalScale(12),
  },
  activitySelectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
  },
  activitySelectionItem: {
    width: '48%',
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    gap: verticalScale(8),
    borderWidth: 2,
  },
  activitySelectionLabel: {
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  completedLabel: {
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  activityStatusContainer: {
    marginBottom: verticalScale(16),
    padding: moderateScale(12),
    backgroundColor: 'rgba(37, 99, 235, 0.05)',
    borderRadius: moderateScale(12),
  },
  activityStatusTitle: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: verticalScale(10),
  },
  activityStatusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  activityStatusItem: {
    alignItems: 'center',
    gap: verticalScale(6),
  },
  activityStatusText: {
    fontSize: moderateScale(11),
    fontWeight: '500',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginBottom: verticalScale(16),
  },
  detailCard: {
    width: '48%',
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    gap: verticalScale(4),
  },
  detailLabel: {
    fontSize: moderateScale(11),
    fontWeight: '500',
  },
  detailValue: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    textAlign: 'center',
  },
  actionButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(16),
    gap: horizontalScale(12),
  },
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    gap: horizontalScale(6),
  },
  cancelButtonText: {
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    gap: horizontalScale(6),
  },
  confirmButtonText: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#FFFFFF',
  },
});