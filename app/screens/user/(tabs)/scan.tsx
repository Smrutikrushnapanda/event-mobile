import TabHeader from "@/app/components/header";
import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { Camera, CameraView } from "expo-camera";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef, useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Particle interface
interface Particle {
  id: string;
  type: 'circle' | 'square';
  size: number;
  startX: number;
  startY: number;
  duration: number;
  delay: number;
  animatedValue: Animated.Value;
}

export default function ScanScreen() {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  const router = useRouter();
  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [manualQRCode, setManualQRCode] = useState("");
  const [particles, setParticles] = useState<Particle[]>([]);
  
  const scanLockRef = useRef(false);
  const scrollY = useRef(new Animated.Value(0)).current;
  const particleAnimationsRef = useRef<Animated.CompositeAnimation[]>([]);

  // ✅ Handle back button to close app
  useEffect(() => {
    const backAction = () => {
      // ✅ If camera is open, close camera
      if (showCamera) {
        setShowCamera(false);
        setScanned(false);
        scanLockRef.current = false;
        return true; // Prevent default behavior
      }
      BackHandler.exitApp()
      // ✅ If on scan screen, close app
      // Alert.alert("Exit App", "Do you want to exit?", [
      //   {
      //     text: "Cancel",
      //     onPress: () => null,
      //     style: "cancel"
      //   },
      //   { text: "YES", onPress: () => BackHandler.exitApp() }
      // ]);
      return true; // Prevent default behavior
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [showCamera]);

  // Generate random particles
  const generateParticles = () => {
    const newParticles: Particle[] = [];
    const particleCount = 8;
    const cardWidth = horizontalScale(350);
    const cardHeight = verticalScale(380);

    for (let i = 0; i < particleCount; i++) {
      const isCircle = Math.random() > 0.5;
      const size = moderateScale(Math.random() * 20 + 10);
      const delay = Math.random() * 2000;
      const duration = Math.random() * 3000 + 4000;

      newParticles.push({
        id: `particle-${i}`,
        type: isCircle ? 'circle' : 'square',
        size,
        startX: Math.random() * cardWidth - cardWidth / 2,
        startY: Math.random() * cardHeight,
        duration,
        delay,
        animatedValue: new Animated.Value(0),
      });
    }

    setParticles(newParticles);
    animateParticles(newParticles);
  };

  // Animate particles with loop
  const animateParticles = (particlesToAnimate: Particle[]) => {
    particleAnimationsRef.current.forEach(anim => anim.stop());
    particleAnimationsRef.current = [];

    particlesToAnimate.forEach((particle) => {
      const startAnimation = () => {
        const animation = Animated.sequence([
          Animated.delay(particle.delay),
          Animated.timing(particle.animatedValue, {
            toValue: 1,
            duration: particle.duration,
            useNativeDriver: true,
          }),
        ]);

        particleAnimationsRef.current.push(animation);
        animation.start(({ finished }) => {
          if (finished) {
            particle.animatedValue.setValue(0);
            startAnimation();
          }
        });
      };

      startAnimation();
    });
  };

  useEffect(() => {
    generateParticles();

    return () => {
      particleAnimationsRef.current.forEach(anim => anim.stop());
    };
  }, []);

  const requestPermissionAndOpenCamera = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === "granted");
    if (status === "granted") {
      setShowCamera(true);
      setScanned(false);
      scanLockRef.current = false;
    } else {
      Alert.alert("Permission Required", "Camera permission is required to scan QR codes");
    }
  };

  const handleBarCodeScanned = (result: any) => {
    if (scanLockRef.current) return;
    scanLockRef.current = true;

    const qrCode = result.data?.trim();
    console.log("📷 QR Code Scanned:", qrCode);

    setShowCamera(false);

    router.push({
      pathname: "/screens/user/AttendanceDetailsScreen",
      params: { qrCode },
    });

    setTimeout(() => {
      scanLockRef.current = false;
    }, 1000);
  };

  const handleManualSubmit = () => {
    const trimmedQRCode = manualQRCode.trim();
    
    if (!trimmedQRCode) {
      Alert.alert("Input Required", "Please enter a QR code");
      return;
    }

    console.log('⌨️ Manual QR Code Entered:', trimmedQRCode);
    
    router.push({
      pathname: '/screens/user/AttendanceDetailsScreen',
      params: {
        qrCode: trimmedQRCode,
      },
    });
    
    setManualQRCode("");
  };

  const handleBackToScanHome = () => {
    setShowCamera(false);
    setScanned(false);
    scanLockRef.current = false;
  };

  const styles = createStyles(theme);

  // Render a single particle
  const renderParticle = (particle: Particle) => {
    const cardHeight = verticalScale(380);
    
    const translateY = particle.animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [particle.startY + cardHeight, -50],
    });

    const translateX = particle.animatedValue.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [particle.startX, particle.startX + horizontalScale(30), particle.startX - horizontalScale(20)],
    });

    const opacity = particle.animatedValue.interpolate({
      inputRange: [0, 0.1, 0.9, 1],
      outputRange: [0, 1, 1, 0],
    });

    const rotation = particle.animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    const particleStyle = {
      transform: [{ translateX }, { translateY }, { rotate: rotation }],
      opacity,
    };

    return (
      <Animated.View
        key={particle.id}
        style={[
          {
            position: 'absolute',
            width: particle.size,
            height: particle.size,
            borderRadius: particle.type === 'circle' ? particle.size / 2 : 4,
            backgroundColor: particle.type === 'circle' 
              ? 'rgba(255, 255, 255, 0.15)' 
              : 'rgba(255, 255, 255, 0.1)',
            borderWidth: particle.type === 'circle' ? 0 : 1.5,
            borderColor: 'rgba(255, 255, 255, 0.2)',
          },
          particleStyle,
        ]}
      />
    );
  };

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
                Scan Farmer or Guest QR Code
              </Text>
            </View>
          </CameraView>
        </View>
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
            {/* Animated Particles */}
            <View style={styles.particlesContainer}>
              {particles.map(particle => renderParticle(particle))}
            </View>

            {/* Decorative Circles */}
            <View style={styles.decorativeCircle1} />
            <View style={styles.decorativeCircle2} />
            
            {/* QR Frame and Icon */}
            <View style={styles.qrIconContainer}>
              <View style={styles.qrFrame}>
                <View style={styles.qrCorner1} />
                <View style={styles.qrCorner2} />
                <View style={styles.qrCorner3} />
                <View style={styles.qrCorner4} />
                <Ionicons name="qr-code-outline" size={moderateScale(80)} color="rgba(255,255,255,0.3)" />
              </View>
            </View>

            {/* Tap to Scan Button */}
            <View style={styles.tapToScanButton}>
              <Ionicons name="scan" size={moderateScale(24)} color="#fff" />
              <Text style={styles.tapToScanText}>Tap Anywhere to Scan</Text>
            </View>

            <Text style={styles.infoText}>
              Scan Farmer or Guest QR codes for check-in
            </Text>
          </LinearGradient>
        </Pressable>

        {/* Manual QR Code Input Section */}
        <View style={[styles.manualInputSection, { backgroundColor: theme.card }]}>
          <View style={styles.manualInputHeader}>
            <Ionicons name="keypad-outline" size={moderateScale(20)} color={theme.mutedText} />
            <Text style={[styles.manualInputTitle, { color: theme.text }]}>
              QR code Entry 
            </Text>
          </View>
          <Text style={[styles.manualInputSubtitle, { color: theme.mutedText }]}>
            Enter QR code 
          </Text>
          
          <View style={styles.manualInputContainer}>
            <TextInput
              style={[styles.manualInput, { 
                backgroundColor: theme.background, 
                color: theme.text,
                borderColor: theme.border 
              }]}
              placeholder="Enter QR Code (e.g., EVENT-8FE0GM89FQ3)"
              placeholderTextColor={theme.mutedText}
              value={manualQRCode}
              onChangeText={setManualQRCode}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="go"
              onSubmitEditing={handleManualSubmit}
            />
            
            <TouchableOpacity
              style={[styles.manualSubmitButton, { 
                backgroundColor: manualQRCode.trim() ? theme.primary : theme.border 
              }]}
              onPress={handleManualSubmit}
              disabled={!manualQRCode.trim()}
            >
              <Ionicons 
                name="arrow-forward" 
                size={moderateScale(24)} 
                color="#FFFFFF" 
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <View style={[styles.statIconBg, { backgroundColor: theme.primary + "15" }]}>
              <Ionicons name="people" size={moderateScale(24)} color={theme.primary} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>Farmers</Text>
            <Text style={[styles.statLabel, { color: theme.mutedText }]}>Animal Caregivers</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <View style={[styles.statIconBg, { backgroundColor: theme.success + "15" }]}>
              <Ionicons name="star" size={moderateScale(24)} color={theme.success} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>Guests</Text>
            <Text style={[styles.statLabel, { color: theme.mutedText }]}>VIPs & Delegates</Text>
          </View>
        </View>

        {/* Instructions Section */}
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
                {item.label} - Mark when participant arrives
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
  
  // Particles Container
  particlesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    borderRadius: moderateScale(24),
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
  qrIconContainer: { marginTop: verticalScale(40), marginBottom: verticalScale(40), zIndex: 2 },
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
    paddingVertical: verticalScale(18),
    paddingHorizontal: horizontalScale(40),
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(20),
    zIndex: 2,
  },
  tapToScanText: {
    fontSize: moderateScale(18),
    fontWeight: "bold",
    color: "#fff",
  },
  infoText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: moderateScale(14),
    textAlign: "center",
    paddingHorizontal: horizontalScale(20),
    lineHeight: moderateScale(20),
    zIndex: 2,
  },
  
  // Manual Input Styles
  manualInputSection: {
    marginHorizontal: horizontalScale(20),
    marginBottom: verticalScale(20),
    padding: moderateScale(20),
    borderRadius: moderateScale(16),
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  manualInputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    marginBottom: verticalScale(4),
  },
  manualInputTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
  manualInputSubtitle: {
    fontSize: moderateScale(12),
    marginBottom: verticalScale(12),
  },
  manualInputContainer: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  manualInput: {
    flex: 1,
    height: verticalScale(50),
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(16),
    fontSize: moderateScale(14),
    fontWeight: "500",
    borderWidth: 1,
  },
  manualSubmitButton: {
    width: moderateScale(50),
    height: verticalScale(50),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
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
    fontSize: moderateScale(18),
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
});