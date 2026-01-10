import TabHeader from "@/app/components/header";
import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { Camera, CameraView } from "expo-camera";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RegistrationResponse } from "@/api/api";

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.19.144.5:5000';

export default function ScanScreen() {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  const router = useRouter();
  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [processing, setProcessing] = useState(false);
  
  const scrollY = useRef(new Animated.Value(0)).current;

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
    // ✅ Fetch registration data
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
    
    console.log('✅ Registration found:', registration.name);
    
    setProcessing(false);
    
    // ✅ Navigate to attendance details screen
    router.push({
      pathname: '/screens/user/AttendanceDetailsScreen',
      params: {
        registrationData: JSON.stringify(registration),
      },
    });
    
    // Reset camera state
    setShowCamera(false);
    setScanned(false);
    
  } catch (error: any) {
    console.error('❌ Scan Error:', error);
    setProcessing(false);
    setScanned(false);
    Alert.alert('Error', `Failed to fetch registration:\n${error.message}`);
  }
};

  const handleBackToScanHome = () => {
    setShowCamera(false);
    setScanned(false);
    setProcessing(false);
  };

  const styles = createStyles(theme);

  // Camera View Screen
  if (showCamera && hasPermission) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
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
          
          {[
            { activity: 'entry', label: 'Entry', color: theme.primary, icon: 'log-in' },
            { activity: 'lunch', label: 'Lunch', color: theme.success, icon: 'restaurant' },
            { activity: 'dinner', label: 'Dinner', color: '#F97316', icon: 'moon' },
            { activity: 'session', label: 'Session', color: '#8B5CF6', icon: 'people' },
          ].map((item, index) => (
            <View key={item.activity} style={styles.instructionItem}>
              <View style={[styles.instructionNumber, { backgroundColor: item.color }]}>
                <Text style={styles.instructionNumberText}>{index + 1}</Text>
              </View>
              <Text style={[styles.instructionText, { color: theme.mutedText }]}>
                {item.label} - Mark when participant arrives for {item.label.toLowerCase()}
              </Text>
            </View>
          ))}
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
});