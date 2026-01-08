import TabHeader from "@/app/components/header";
import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { Camera, CameraView } from "expo-camera";
import { LinearGradient } from "expo-linear-gradient";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Modal,
  Pressable,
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

export default function ScanScreen() {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [scannedData, setScannedData] = useState<RegistrationResponse | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [checkInHistory, setCheckInHistory] = useState<CheckInHistory>({});
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>("entry");
  
  // ✅ Success toast state
  const [successMessage, setSuccessMessage] = useState<string>("");
  const successOpacity = useRef(new Animated.Value(0)).current;
  
  const scrollY = useRef(new Animated.Value(0)).current;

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

  const requestPermissionAndOpenCamera = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === "granted");
    if (status === "granted") {
      setShowCamera(true);
      setScanned(false);
    } else {
      Alert.alert("Permission Required", "Camera permission is required to scan QR codes");
    }
  };

  const handleBarCodeScanned = async (result: any) => {
    if (scanned || processing) return;
    
    const qrCode = result.data.trim();
    console.log('📷 QR Code Scanned:', qrCode);
    
    setScanned(true);
    setProcessing(true);

    try {
      const response = await fetch(`${API_URL}/registrations/qr/${qrCode}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.status === 404) {
        setProcessing(false);
        setScanned(false);
        Alert.alert('Not Found', 'This QR code is not registered.');
        return;
      }

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const registration: RegistrationResponse = await response.json();
      
      // ✅ Extract check-in history
      const history: CheckInHistory = {
        entry: registration.hasCheckedIn?.entry || false,
        lunch: registration.hasCheckedIn?.lunch || false,
        dinner: registration.hasCheckedIn?.dinner || false,
        session: registration.hasCheckedIn?.session || false,
      };
      
      setCheckInHistory(history);
      setScannedData(registration);
      
      // ✅ Auto-select first incomplete activity
      const nextActivity = getNextIncompleteActivity(history);
      if (nextActivity) {
        setSelectedActivity(nextActivity);
      }
      
      setShowDetailsModal(true);
      setProcessing(false);
      
    } catch (error: any) {
      console.error('❌ Scan Error:', error);
      setProcessing(false);
      setScanned(false);
      Alert.alert('Error', `Failed to fetch registration:\n${error.message}`);
    }
  };

  // ✅ Smooth action handling - No modal reopen
  const handleConfirmAction = async () => {
    if (!scannedData) return;
    
    const activityInfo = getActivityInfo(selectedActivity);
    
    if (checkInHistory[selectedActivity]) {
      Alert.alert("Already Marked", `${activityInfo.label} has already been marked.`);
      return;
    }
    
    setProcessing(true);

    try {
      const response = await fetch(`${API_URL}/registrations/checkin/${scannedData.qrCode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedActivity,
          scannedBy: "Volunteer",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Check-in failed');
      }
      
      // ✅ Update local history
      const updatedHistory = { ...checkInHistory, [selectedActivity]: true };
      setCheckInHistory(updatedHistory);
      
      // ✅ Show success toast (not full alert)
      showSuccessToast(`✅ ${activityInfo.label} marked successfully!`);
      
      // ✅ Auto-select next incomplete activity
      const nextActivity = getNextIncompleteActivity(updatedHistory);
      if (nextActivity) {
        setSelectedActivity(nextActivity);
      }
      
      // ✅ If all complete, close modal after 2 seconds
      if (allActivitiesComplete(updatedHistory)) {
        setTimeout(() => {
          handleBackToScanHome();
        }, 2500);
      }
      
      setProcessing(false);
    } catch (error: any) {
      console.error('❌ Action Error:', error);
      setProcessing(false);
      Alert.alert("Error", error.message || "Operation failed. Please try again.");
    }
  };

  const handleCancelAction = () => {
    setShowDetailsModal(false);
    setScannedData(null);
    setScanned(false);
    setCheckInHistory({});
    setSelectedActivity("entry");
  };

  const handleBackToScanHome = () => {
    setShowCamera(false);
    setScanned(false);
    setScannedData(null);
    setShowDetailsModal(false);
    setProcessing(false);
    setCheckInHistory({});
    setSelectedActivity("entry");
  };

  const styles = createStyles(theme);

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

  // ✅ Details Modal with Smooth UX
  const DetailsModal = () => {
    const allComplete = allActivitiesComplete(checkInHistory);
    
    return (
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancelAction}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            {/* Success Toast */}
            <SuccessToast />
            
            {/* Header */}
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Mark Attendance
              </Text>
              <TouchableOpacity onPress={handleCancelAction}>
                <Ionicons name="close" size={moderateScale(24)} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              {scannedData && (
                <View style={styles.detailsContainer}>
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
                </View>
              )}
            </ScrollView>

            {/* Action Buttons - Only if not all complete */}
            {!allComplete && (
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.cancelButton, { backgroundColor: theme.danger + '15' }]}
                  onPress={handleCancelAction}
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
          </View>
        </View>
      </Modal>
    );
  };

  // Camera View Screen
  if (showCamera && hasPermission) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
        <DetailsModal />
        
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: 'rgba(0,0,0,0.6)' }]}
          onPress={handleBackToScanHome}
        >
          <Ionicons name="arrow-back" size={moderateScale(24)} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["qr"],
            }}
          >
            <View style={styles.overlay}>
              <View style={[styles.scanFrame, { borderColor: theme.primary }]} />
              <Text style={styles.scanText}>
                Align QR code to mark attendance
              </Text>
            </View>
          </CameraView>
        </View>

        {processing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={[styles.processingText, { color: "#FFFFFF" }]}>
              Loading details...
            </Text>
          </View>
        )}
      </SafeAreaView>
    );
  }

  // Main Scan Home Screen
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <TabHeader scrollY={scrollY} />

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        <Pressable 
          style={styles.scanCardContainer}
          onPress={requestPermissionAndOpenCamera}
        >
          <LinearGradient
            colors={theme.gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.scanCard}
          >
            <View style={styles.decorativeCircle1} />
            <View style={styles.decorativeCircle2} />
            
            <View style={styles.qrIconContainer}>
              <View style={styles.qrFrame}>
                <View style={styles.qrCorner1} />
                <View style={styles.qrCorner2} />
                <View style={styles.qrCorner3} />
                <View style={styles.qrCorner4} />
                <Ionicons name="qr-code-outline" size={moderateScale(80)} color="rgba(255,255,255,0.3)" />
              </View>
            </View>

            <View style={styles.tapToScanButton}>
              <Ionicons name="scan" size={moderateScale(24)} color="#1a1a1a" />
              <Text style={styles.tapToScanText}>Tap Anywhere to Scan</Text>
            </View>

            <Text style={styles.infoText}>
              Scan QR code to mark Entry, Lunch, Dinner, or Session
            </Text>
          </LinearGradient>
        </Pressable>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <View style={[styles.statIconBg, { backgroundColor: theme.primary + "15" }]}>
              <Ionicons name="checkmark-done" size={moderateScale(24)} color={theme.primary} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>1,250</Text>
            <Text style={[styles.statLabel, { color: theme.mutedText }]}>Attended Today</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <View style={[styles.statIconBg, { backgroundColor: theme.success + "15" }]}>
              <Ionicons name="people" size={moderateScale(24)} color={theme.success} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>980</Text>
            <Text style={[styles.statLabel, { color: theme.mutedText }]}>Sessions Complete</Text>
          </View>
        </View>

        <View style={[styles.instructionsSection, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>4-Step Attendance</Text>
          
          {(['entry', 'lunch', 'dinner', 'session'] as ActivityType[]).map((activity, index) => {
            const info = getActivityInfo(activity);
            return (
              <View key={activity} style={styles.instructionItem}>
                <View style={[styles.instructionNumber, { backgroundColor: info.color }]}>
                  <Text style={styles.instructionNumberText}>{index + 1}</Text>
                </View>
                <Text style={[styles.instructionText, { color: theme.mutedText }]}>
                  {info.label} - Mark when participant arrives for {info.label.toLowerCase()}
                </Text>
              </View>
            );
          })}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const createStyles = (theme: typeof DarkTheme) => StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: verticalScale(30) },
  scanCardContainer: {
    paddingHorizontal: horizontalScale(20),
    marginTop: verticalScale(20),
    marginBottom: verticalScale(24),
  },
  scanCard: {
    borderRadius: moderateScale(24),
    padding: moderateScale(32),
    alignItems: "center",
    minHeight: verticalScale(380),
    overflow: "hidden",
    position: "relative",
  },
  decorativeCircle1: {
    position: "absolute",
    top: verticalScale(-50),
    left: horizontalScale(-50),
    width: moderateScale(150),
    height: moderateScale(150),
    borderRadius: moderateScale(75),
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  decorativeCircle2: {
    position: "absolute",
    bottom: verticalScale(-30),
    right: horizontalScale(-30),
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  qrIconContainer: { marginTop: verticalScale(40), marginBottom: verticalScale(40) },
  qrFrame: {
    width: moderateScale(200),
    height: moderateScale(200),
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  qrCorner1: {
    position: "absolute", top: 0, left: 0,
    width: moderateScale(40), height: moderateScale(40),
    borderTopWidth: 4, borderLeftWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.8)",
    borderTopLeftRadius: moderateScale(8),
  },
  qrCorner2: {
    position: "absolute", top: 0, right: 0,
    width: moderateScale(40), height: moderateScale(40),
    borderTopWidth: 4, borderRightWidth: 4,
    borderColor: "rgba(255,255,255,0.8)",
    borderTopRightRadius: moderateScale(8),
  },
  qrCorner3: {
    position: "absolute", bottom: 0, left: 0,
    width: moderateScale(40), height: moderateScale(40),
    borderBottomWidth: 4, borderLeftWidth: 4,
    borderColor: "rgba(255,255,255,0.8)",
    borderBottomLeftRadius: moderateScale(8),
  },
  qrCorner4: {
    position: "absolute", bottom: 0, right: 0,
    width: moderateScale(40), height: moderateScale(40),
    borderBottomWidth: 4, borderRightWidth: 4,
    borderColor: "rgba(255,255,255,0.8)",
    borderBottomRightRadius: moderateScale(8),
  },
  tapToScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingVertical: verticalScale(18),
    paddingHorizontal: horizontalScale(40),
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(20),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(4) },
    shadowOpacity: 0.3,
    shadowRadius: moderateScale(8),
    elevation: 8,
  },
  tapToScanText: {
    fontSize: moderateScale(18),
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  infoText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: moderateScale(14),
    textAlign: "center",
    paddingHorizontal: horizontalScale(20),
    lineHeight: moderateScale(20),
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: horizontalScale(20),
    gap: horizontalScale(12),
    marginBottom: verticalScale(20),
  },
  statCard: {
    flex: 1,
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statIconBg: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  statValue: {
    fontSize: moderateScale(22),
    fontWeight: "700",
    marginBottom: verticalScale(4),
  },
  statLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    textAlign: "center",
  },
  instructionsSection: {
    marginHorizontal: horizontalScale(20),
    padding: moderateScale(20),
    borderRadius: moderateScale(16),
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    marginBottom: verticalScale(16),
  },
  instructionItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(12),
  },
  instructionNumber: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: "center",
    alignItems: "center",
    marginRight: horizontalScale(12),
  },
  instructionNumberText: {
    color: "#FFFFFF",
    fontSize: moderateScale(14),
    fontWeight: "700",
  },
  instructionText: {
    flex: 1,
    fontSize: moderateScale(13),
    lineHeight: moderateScale(18),
  },
  backButton: {
    position: "absolute",
    top: verticalScale(50),
    left: horizontalScale(20),
    zIndex: 10,
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
  },
  cameraContainer: {
    flex: 1,
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(100),
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(20),
    overflow: "hidden",
  },
  camera: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: moderateScale(250),
    height: moderateScale(250),
    borderWidth: 3,
    borderRadius: moderateScale(20),
    backgroundColor: "transparent",
  },
  scanText: {
    color: "#FFFFFF",
    fontSize: moderateScale(16),
    marginTop: verticalScale(20),
    textAlign: "center",
    paddingHorizontal: horizontalScale(20),
    fontWeight: "600",
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(8),
  },
  processingOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  processingText: {
    marginTop: verticalScale(12),
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    maxHeight: '95%',
  },
  modalScroll: { maxHeight: '80%' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontWeight: '700',
  },
  // ✅ Success Toast Styles
  successToast: {
    position: 'absolute',
    top: verticalScale(80),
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
  detailsContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(20),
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
