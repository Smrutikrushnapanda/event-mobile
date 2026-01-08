import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import FloatingBubbles from "./FloatingBubbles";
import { useTheme } from "../contexts/ThemeContext";
import { useAuthStore } from "@/store/authStore"; // ✅ Import auth store
import { volunteerApi } from "@/api/api"; // ✅ Import API

interface TabHeaderProps {
  scrollY?: Animated.Value;
}

const TabHeader: React.FC<TabHeaderProps> = ({ scrollY = new Animated.Value(0) }) => {
  const { theme } = useTheme();
  const router = useRouter();

  // ✅ Get volunteer data and logout from auth store
  const { volunteer, logout, isAuthenticated } = useAuthStore();

  // ✅ Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated || !volunteer) {
      router.replace("/screens/(auth)/LoginScreen");
    }
  }, [isAuthenticated, volunteer]);

  // ✅ If no volunteer data, use defaults
  const fullName = volunteer?.name || "Volunteer";
  const designation = volunteer?.assignedRole || volunteer?.department || "MPSO Volunteer";
  const profileImage = volunteer?.photoUrl 
    ? `http://10.0.2.2:5000${volunteer.photoUrl}` 
    : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4CUbLYxKCfk35FhKezdBqxsb6azqWyKKqxg&s";

  const handleProfilePress = () => {
    router.push("/screens/user/profile");
  };

  const handleNotificationPress = () => {
    router.push("/(tabs)/message");
  };

  // ✅ Handle logout from header (long press on profile)
  const handleLongPress = () => {
    Alert.alert(
      "Logout",
      "Do you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await volunteerApi.logout();
              logout();
              router.replace("/screens/(auth)/LoginScreen");
            } catch (error) {
              console.error("Logout error:", error);
              logout();
              router.replace("/screens/(auth)/LoginScreen");
            }
          },
        },
      ]
    );
  };

  // Animated header height
  const headerHeight = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [verticalScale(160), verticalScale(80)],
    extrapolate: "clamp",
  });

  const profileSize = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [moderateScale(48), moderateScale(36)],
    extrapolate: "clamp",
  });

  const nameSize = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [moderateScale(18), moderateScale(15)],
    extrapolate: "clamp",
  });

  const designationHeight = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [verticalScale(18), 0],
    extrapolate: "clamp",
  });

  const designationOpacity = scrollY.interpolate({
    inputRange: [0, 30],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const notificationSize = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [moderateScale(40), moderateScale(36)],
    extrapolate: "clamp",
  });

  const headerPaddingTop = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [verticalScale(60), verticalScale(45)],
    extrapolate: "clamp",
  });

  const headerPaddingBottom = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [verticalScale(10), verticalScale(8)],
    extrapolate: "clamp",
  });

  const styles = createStyles(theme);

  return (
    <Animated.View style={[styles.headerContainer, { height: headerHeight }]}>
      <FloatingBubbles />

      <Animated.View 
        style={[
          styles.header,
          {
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
          }
        ]}
      >
        <View style={styles.headerContent}>
          {/* Profile Section */}
          <TouchableOpacity
            style={styles.profileSection}
            onPress={handleProfilePress}
            onLongPress={handleLongPress} // ✅ Long press to logout
            activeOpacity={0.8}
          >
            <View style={styles.headerProfileContainer}>
              <Animated.Image
                source={{ uri: profileImage }}
                style={[
                  styles.headerProfileImage,
                  {
                    width: profileSize,
                    height: profileSize,
                    borderRadius: Animated.divide(profileSize, 2),
                  },
                ]}
              />
              <View style={styles.headerStatusIndicator} />
            </View>
            <View style={styles.textSection}>
              <Animated.Text
                style={[styles.name, { fontSize: nameSize }]}
                numberOfLines={1}
              >
                {fullName}
              </Animated.Text>
              <Animated.View 
                style={[
                  { 
                    height: designationHeight,
                    opacity: designationOpacity,
                    overflow: 'hidden',
                  }
                ]} 
              >
                <Text 
                  style={styles.title} 
                  numberOfLines={1}
                >
                  {designation}
                </Text>
              </Animated.View>
            </View>
          </TouchableOpacity>

          {/* Notification */}
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={handleNotificationPress}
            activeOpacity={0.7}
          >
            <Animated.View 
              style={[
                styles.notificationIcon,
                {
                  width: notificationSize,
                  height: notificationSize,
                  borderRadius: Animated.divide(notificationSize, 2),
                }
              ]}
            >
              <Ionicons
                name="notifications"
                size={moderateScale(22)}
                color={theme.primary}
              />
              {/* Mock notification badge */}
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </Animated.View>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    headerContainer: {
      backgroundColor: theme.primary,
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      overflow: "hidden",
    },
    header: {
      flex: 1,
      paddingHorizontal: horizontalScale(20),
      justifyContent: "center",
    },
    headerContent: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    profileSection: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      marginRight: horizontalScale(12),
    },
    headerProfileContainer: {
      position: "relative",
      marginRight: horizontalScale(12),
    },
    headerProfileImage: {
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.3)",
    },
    headerStatusIndicator: {
      position: "absolute",
      bottom: moderateScale(2),
      right: moderateScale(2),
      width: moderateScale(14),
      height: moderateScale(14),
      borderRadius: moderateScale(7),
      backgroundColor: theme.success,
      borderWidth: 2,
      borderColor: "#fff",
    },
    textSection: {
      flex: 1,
      justifyContent: "center",
    },
    name: {
      fontWeight: "600",
      color: "white",
      marginBottom: verticalScale(2),
    },
    title: {
      fontSize: moderateScale(13),
      color: "rgba(255,255,255,0.8)",
      fontWeight: "400",
    },
    notificationButton: {
      padding: moderateScale(4),
    },
    notificationIcon: {
      backgroundColor: "rgba(255,255,255,0.9)",
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
    },
    notificationBadge: {
      position: "absolute",
      top: moderateScale(6),
      right: moderateScale(6),
      minWidth: moderateScale(16),
      height: moderateScale(16),
      borderRadius: moderateScale(8),
      backgroundColor: theme.danger,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: moderateScale(4),
    },
    badgeText: {
      fontSize: moderateScale(9),
      color: "#fff",
      fontWeight: "700",
    },
  });

export default TabHeader;