import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLanguage } from "../../contexts/LanguageContext";
import { useTheme } from "../../contexts/ThemeContext";
import { volunteerApi, LoginVolunteerData } from "@/api/api"; // ✅ Fixed import
import { useAuthStore } from "@/store/authStore";

export default function LoginScreen() {
  const router = useRouter();
  const { theme } = useTheme(); // ✅ Removed themeMode and toggleTheme
  const { t } = useLanguage();
  
  const { setAuth } = useAuthStore();
  
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const validateForm = (): boolean => {
    if (!mobileNumber || !password) {
      Alert.alert("Error", "Please fill all fields");
      return false;
    }

    if (!/^[0-9]{10}$/.test(mobileNumber)) {
      Alert.alert("Error", "Please enter a valid 10-digit mobile number");
      return false;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      const loginData: LoginVolunteerData = {
        mobile: mobileNumber,
        password: password,
      };

      const response = await volunteerApi.login(loginData);

      console.log('✅ Login response:', response);

      setAuth(response.accessToken, response.volunteer);

      setTimeout(() => {
        router.replace("/screens/user/(tabs)/home");
      }, 100);
      
    } catch (error: any) {
      console.error("Login error:", error);
      
      let errorMessage = "Login failed. Please try again.";
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message === "Network Error") {
        errorMessage = "Cannot connect to server. Please check your internet connection.";
      }

      Alert.alert("Login Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    router.push("/screens/(auth)/Register");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.decorativeContainer}>
        <View style={[styles.circle1, { backgroundColor: theme.primary + "15" }]} />
        <View style={[styles.circle2, { backgroundColor: theme.primary + "10" }]} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ✅ REMOVED THEME TOGGLE HEADER */}

        <View style={styles.welcomeSection}>
          <View style={[styles.logoContainer, { backgroundColor: theme.primary + "20" }]}>
            <View style={[styles.logoInner, { backgroundColor: theme.primary + "30" }]}>
              <Ionicons name="fish" size={moderateScale(45)} color={theme.primary} />
            </View>
          </View>
          <Text style={[styles.welcomeTitle, { color: theme.text }]}>
            Welcome Back
          </Text>
          <Text style={[styles.appName, { color: theme.primary }]}>
            MPSO
          </Text>
          <Text style={[styles.welcomeDesc, { color: theme.mutedText }]}>
            Matsya Pranee Samavesh Odisha
          </Text>
        </View>

        <View style={styles.inputSection}>
          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: theme.text }]}>
              Mobile Number
            </Text>
            <View
              style={[
                styles.inputContainer,
                { 
                  backgroundColor: theme.surface,
                  borderColor: focusedInput === 'mobile' ? theme.primary : theme.surface,
                  borderWidth: focusedInput === 'mobile' ? 2 : 1,
                },
              ]}
            >
              <View style={[styles.inputIconContainer, { backgroundColor: theme.primary + "15" }]}>
                <Ionicons 
                  name="call" 
                  size={moderateScale(18)} 
                  color={theme.primary} 
                />
              </View>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Enter mobile number"
                placeholderTextColor={theme.mutedText}
                keyboardType="phone-pad"
                maxLength={10}
                value={mobileNumber}
                onChangeText={setMobileNumber}
                onFocus={() => setFocusedInput('mobile')}
                onBlur={() => setFocusedInput(null)}
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: theme.text }]}>
              Password
            </Text>
            <View
              style={[
                styles.inputContainer,
                { 
                  backgroundColor: theme.surface,
                  borderColor: focusedInput === 'password' ? theme.primary : theme.surface,
                  borderWidth: focusedInput === 'password' ? 2 : 1,
                },
              ]}
            >
              <View style={[styles.inputIconContainer, { backgroundColor: theme.primary + "15" }]}>
                <Ionicons 
                  name="lock-closed" 
                  size={moderateScale(18)} 
                  color={theme.primary} 
                />
              </View>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Enter password"
                placeholderTextColor={theme.mutedText}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedInput('password')}
                onBlur={() => setFocusedInput(null)}
                editable={!loading}
                autoCapitalize="none"
              />
              <TouchableOpacity 
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                activeOpacity={0.7}
                disabled={loading}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={moderateScale(20)}
                  color={theme.mutedText}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity activeOpacity={0.7}>
            <Text style={[styles.forgotPassword, { color: theme.primary }]}>
              Forgot Password?
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.loginButton,
            { 
              backgroundColor: theme.primary,
              shadowColor: theme.primary,
            },
            loading && styles.disabledButton,
          ]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.loginButtonText}>Login</Text>
              <Ionicons 
                name="arrow-forward" 
                size={moderateScale(20)} 
                color="#FFFFFF" 
                style={styles.buttonIcon}
              />
            </>
          )}
        </TouchableOpacity>

        <View style={[styles.infoBox, { backgroundColor: theme.primary + "10", borderLeftColor: theme.primary }]}>
          <Ionicons name="information-circle" size={moderateScale(20)} color={theme.primary} />
          <Text style={[styles.infoText, { color: theme.text }]}>
            Your account must be approved by admin before you can login
          </Text>
        </View>

        <View style={styles.dividerContainer}>
          <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
          <Text style={[styles.dividerText, { color: theme.mutedText }]}>or</Text>
          <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
        </View>

        <View style={styles.registerSection}>
          <Text style={[styles.registerText, { color: theme.mutedText }]}>
            Don't have an account?
          </Text>
          <TouchableOpacity onPress={handleRegister} activeOpacity={0.7}>
            <Text style={[styles.registerLink, { color: theme.primary }]}>
              Register Now
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.helpSection}>
          <Text style={[styles.helpText, { color: theme.mutedText }]}>
            Need help? Contact support
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  decorativeContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },
  circle1: {
    position: "absolute",
    width: horizontalScale(300),
    height: horizontalScale(300),
    borderRadius: horizontalScale(150),
    top: -horizontalScale(150),
    right: -horizontalScale(100),
  },
  circle2: {
    position: "absolute",
    width: horizontalScale(200),
    height: horizontalScale(200),
    borderRadius: horizontalScale(100),
    bottom: -horizontalScale(80),
    left: -horizontalScale(60),
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(24),
    paddingTop: verticalScale(80), // ✅ Increased top padding
    paddingBottom: verticalScale(20), // ✅ Reduced bottom padding
  },
  // ✅ REMOVED header and iconButton styles
  welcomeSection: {
    alignItems: "center",
    marginBottom: verticalScale(40),
  },
  logoContainer: {
    width: horizontalScale(110),
    height: horizontalScale(110),
    borderRadius: horizontalScale(55),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(24),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  logoInner: {
    width: horizontalScale(80),
    height: horizontalScale(80),
    borderRadius: horizontalScale(40),
    justifyContent: "center",
    alignItems: "center",
  },
  welcomeTitle: {
    fontSize: moderateScale(28),
    fontWeight: "700",
    marginBottom: verticalScale(6),
    letterSpacing: 0.3,
  },
  appName: {
    fontSize: moderateScale(22),
    fontWeight: "800",
    marginBottom: verticalScale(8),
    letterSpacing: 1,
  },
  welcomeDesc: {
    fontSize: moderateScale(13),
    textAlign: "center",
    paddingHorizontal: horizontalScale(30),
    lineHeight: moderateScale(18),
  },
  inputSection: {
    marginBottom: verticalScale(24),
  },
  inputWrapper: {
    marginBottom: verticalScale(20),
  },
  inputLabel: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    marginBottom: verticalScale(8),
    marginLeft: horizontalScale(4),
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: horizontalScale(16),
    borderRadius: moderateScale(14),
    height: verticalScale(58),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  inputIconContainer: {
    width: horizontalScale(36),
    height: horizontalScale(36),
    borderRadius: moderateScale(10),
    justifyContent: "center",
    alignItems: "center",
    marginRight: horizontalScale(12),
  },
  input: {
    flex: 1,
    fontSize: moderateScale(15),
    fontWeight: "500",
  },
  eyeButton: {
    padding: moderateScale(8),
  },
  forgotPassword: {
    fontSize: moderateScale(14),
    textAlign: "right",
    fontWeight: "600",
    marginTop: verticalScale(8),
    marginRight: horizontalScale(4),
  },
  loginButton: {
    height: verticalScale(58),
    borderRadius: moderateScale(14),
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: verticalScale(8),
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  disabledButton: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: moderateScale(16),
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  buttonIcon: {
    marginLeft: horizontalScale(8),
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    marginTop: verticalScale(16),
    borderLeftWidth: 4,
  },
  infoText: {
    flex: 1,
    fontSize: moderateScale(13),
    marginLeft: horizontalScale(12),
    lineHeight: moderateScale(18),
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: verticalScale(24),
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    marginHorizontal: horizontalScale(16),
  },
  registerSection: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(20),
  },
  registerText: {
    fontSize: moderateScale(15),
    fontWeight: "500",
    marginRight: horizontalScale(8),
  },
  registerLink: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  helpSection: {
    marginTop: verticalScale(20),
    alignItems: "center",
    marginBottom: verticalScale(10), // ✅ Added to prevent bottom cutoff
  },
  helpText: {
    fontSize: moderateScale(13),
    fontWeight: "500",
  },
});