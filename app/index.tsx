// app/index.tsx
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { 
  Image, 
  StyleSheet, 
  Text, 
  View, 
  Animated,
  Dimensions,
  BackHandler,
} from "react-native";
import { useLanguage } from "./contexts/LanguageContext";
import { useTheme } from "./contexts/ThemeContext";
import { useAuthStore } from "../store/authStore";
import { Ionicons } from "@expo/vector-icons";
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

export default function Index() {
  const router = useRouter();
  const { theme } = useTheme();
  const { t } = useLanguage();
  
  // ✅ Get auth state
  const { isAuthenticated, accessToken } = useAuthStore();

  // ✅ Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;

  // ✅ Auto-navigate based on auth status
  useEffect(() => {
    // Start animations
    Animated.parallel([
      // Fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      // Scale up
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      // Slide up
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 100,
        friction: 10,
        useNativeDriver: true,
      }),
      // Progress bar
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: false,
      }),
      // Wave animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(waveAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();

    // Navigate after animations
    const timer = setTimeout(() => {
      // ✅ Check if user is already logged in - GO TO SCAN PAGE
      if (isAuthenticated && accessToken) {
        console.log('✅ User already authenticated, redirecting to scan page...');
        router.replace("/screens/user/(tabs)/scan");
      } else {
        console.log('❌ No auth token found, redirecting to login...');
        router.replace("/screens/(auth)/LoginScreen");
      }
    }, 2500); // 2.5 second splash screen

    return () => clearTimeout(timer);
  }, [isAuthenticated, accessToken]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const waveTranslateY = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  const fishScale = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.primary }]}>
      {/* Animated Background Elements */}
      <Animated.View 
        style={[
          styles.wave,
          { 
            backgroundColor: 'rgba(255,255,255,0.1)',
            transform: [{ translateY: waveTranslateY }]
          }
        ]} 
      />
      
      <Animated.View 
        style={[
          styles.wave,
          { 
            backgroundColor: 'rgba(255,255,255,0.05)',
            bottom: 0,
            transform: [{ translateY: Animated.multiply(waveTranslateY, -1) }]
          }
        ]} 
      />

      <View style={styles.content}>
        {/* Animated Logo Container */}
        <Animated.View 
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [
                { scale: scaleAnim },
                { translateY: slideAnim }
              ]
            }
          ]}
        >
          {/* Logo with fish animation */}
          <View style={[styles.logoCircle, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Animated.View style={{ transform: [{ scale: fishScale }] }}>
              <Ionicons name="fish" size={80} color="#FFFFFF" />
            </Animated.View>
            
            {/* Outer ring */}
            <View style={styles.logoRing} />
          </View>
          
          {/* Department Icon */}
          <View style={[styles.deptIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Ionicons name="shield-checkmark" size={28} color="#FFFFFF" />
          </View>
        </Animated.View>

        {/* Title with fade animation */}
        <Animated.View 
          style={[
            styles.titleContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.title}>MPSO Odisha</Text>
          <Text style={styles.subtitle}>
            {t("welcomeDesc") || "Government of Odisha"}
          </Text>
        </Animated.View>

        {/* Animated Progress Bar */}
        <Animated.View 
          style={[
            styles.loadingContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.loadingBar}>
            <Animated.View 
              style={[
                styles.loadingProgress, 
                { 
                  width: progressWidth,
                  backgroundColor: "#FFFFFF"
                }
              ]} 
            />
          </View>
          
          {/* Loading Dots */}
          <View style={styles.loadingDots}>
            {[0, 1, 2].map((i) => (
              <Animated.View
                key={i}
                style={[
                  styles.loadingDot,
                  { 
                    backgroundColor: "#FFFFFF",
                    opacity: waveAnim.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [0.3, 1, 0.3],
                    }),
                    transform: [{
                      scale: waveAnim.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [1, 1.3, 1],
                      })
                    }]
                  }
                ]}
              />
            ))}
          </View>
          
          <Text style={styles.loadingText}>Loading...</Text>
        </Animated.View>

        {/* Feature Icons */}
        <Animated.View 
          style={[
            styles.featuresContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.featureItem}>
            <Ionicons name="people" size={24} color="rgba(255,255,255,0.9)" />
            <Text style={styles.featureText}>Volunteer Management</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="map" size={24} color="rgba(255,255,255,0.9)" />
            <Text style={styles.featureText}>District Coverage</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="stats-chart" size={24} color="rgba(255,255,255,0.9)" />
            <Text style={styles.featureText}>Resource Planning</Text>
          </View>
        </Animated.View>
      </View>
      
      {/* Footer with fade animation */}
      <Animated.View 
        style={[
          styles.footerContainer,
          {
            opacity: fadeAnim,
          }
        ]}
      >
        <Text style={styles.footer}>
          Department of Fisheries & Animal Resources Development, Odisha
        </Text>
        <View style={styles.govtSeal}>
          <Ionicons name="ribbon" size={16} color="rgba(255,255,255,0.8)" />
          <Text style={styles.govtText}>Government of Odisha</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 40,
    overflow: 'hidden',
  },
  wave: {
    position: 'absolute',
    width: width * 2,
    height: height * 0.3,
    borderRadius: width,
    opacity: 0.5,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: '100%',
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
    position: 'relative',
  },
  logoCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    justifyContent: "center",
    alignItems: "center",
    position: 'relative',
  },
  logoRing: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  deptIcon: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
    paddingHorizontal: 40,
    lineHeight: 22,
    fontWeight: '500',
  },
  loadingContainer: {
    marginTop: 30,
    width: width * 0.7,
    alignItems: 'center',
  },
  loadingBar: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
    width: '100%',
    marginBottom: 20,
  },
  loadingProgress: {
    height: "100%",
    borderRadius: 3,
  },
  loadingDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  loadingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  loadingText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    letterSpacing: 1,
    fontWeight: '500',
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 40,
  },
  featureItem: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 10,
  },
  featureText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '500',
  },
  footerContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  footer: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    marginBottom: 10,
    fontWeight: '500',
  },
  govtSeal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 10,
  },
  govtText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
    marginLeft: 6,
    fontWeight: '600',
  },
});