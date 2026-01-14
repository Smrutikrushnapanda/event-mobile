import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuthStore } from "@/store/authStore";
import { volunteerApi } from "@/api/api";

// Helper function to add opacity to hex colors
const addOpacityToHex = (hex:  string, opacity: number): string => {
  const hexColor = hex.replace("#", "");
  const r = parseInt(hexColor.substring(0, 2), 16);
  const g = parseInt(hexColor.substring(2, 4), 16);
  const b = parseInt(hexColor.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const ProfilePage = () => {
  const { theme, themeMode, setThemeMode } = useTheme(); // ✅ Add setThemeMode
  const router = useRouter();
  
  const { volunteer, logout, isAuthenticated } = useAuthStore();

  React.useEffect(() => {
    if (! isAuthenticated || !volunteer) {
      router.replace("/screens/(auth)/LoginScreen");
    }
  }, [isAuthenticated, volunteer]);

  if (!volunteer) {
    return null;
  }

  const fullName = volunteer.name || "Volunteer";
  const styles = createStyles(theme);

  // ✅ Handle logout
  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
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

  // ✅ Handle theme change
  const handleThemeChange = () => {
    Alert.alert(
      "Change Theme",
      "Select your preferred theme",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Light",
          onPress: () => setThemeMode("light"),
        },
        {
          text: "Dark",
          onPress: () => setThemeMode("dark"),
        },
        {
          text: "System",
          onPress: () => setThemeMode("system"),
        },
      ]
    );
  };

  const ProfileItem = ({ icon, label, value }: { icon: string; label:  string; value: string }) => (
    <View style={styles.profileItem}>
      <View style={styles.profileItemLeft}>
        <Ionicons name={icon as any} size={moderateScale(20)} color={theme.primary} />
        <Text style={[styles.profileItemLabel, { color: theme.mutedText }]}>{label}</Text>
      </View>
      <Text style={[styles.profileItemValue, { color: theme.text }]}>{value}</Text>
    </View>
  );

  const StatCard = ({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) => (
    <View style={[styles.statCard, { backgroundColor: theme.card }]}>
      <View style={[styles.statIconContainer, { backgroundColor: addOpacityToHex(color, 0.12) }]}>
        <Ionicons name={icon as any} size={moderateScale(20)} color={color} />
      </View>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.mutedText }]}>{label}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={moderateScale(24)} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={[styles.themeButton, styles.headerButton]} 
            onPress={handleThemeChange}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={themeMode === "dark" ? "moon" : themeMode === "light" ? "sunny" : "contrast"} 
              size={moderateScale(20)} 
              color="#fff" 
            />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.editButton, styles.headerButton]} activeOpacity={0.7}>
            <Ionicons name="create-outline" size={moderateScale(20)} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header Card */}
        <View style={[styles.profileHeader, { backgroundColor: theme.card }]}>
          <View style={styles.profileImageContainer}>
            <Image 
              source={{ 
                uri: volunteer.photoUrl 
                  ? `http://10.0.2.2:5000${volunteer.photoUrl}` 
                  : "https://cdn-icons-png.flaticon.com/512/9187/9187532.png" 
              }} 
              style={styles.profileImage} 
            />
            <View style={[styles.statusIndicator, { backgroundColor: theme. success }]} />
          </View>
          <Text style={[styles.profileName, { color: theme.text }]}>{fullName}</Text>
          <Text style={[styles.profileDesignation, { color: theme. mutedText }]}>
            {volunteer.assignedRole || volunteer.department}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <StatCard
            icon="business"
            label="Department"
            value={volunteer.department. split(' ')[0]}
            color={theme. primary}
          />
          <StatCard
            icon="checkmark-done"
            label="Status"
            value={volunteer.status. charAt(0).toUpperCase() + volunteer.status.slice(1)}
            color={theme.success}
          />
          <StatCard
            icon="calendar"
            label="Age"
            value={volunteer.age. toString()}
            color={theme. accent}
          />
        </View>

        {/* Personal Information */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Personal Information
          </Text>
          <ProfileItem icon="mail" label="Email" value={volunteer.email} />
          <ProfileItem icon="call" label="Phone" value={volunteer.mobile} />
          <ProfileItem icon="location" label="Block" value={volunteer.block} />
          <ProfileItem icon="business" label="District" value={volunteer.district} />
          <ProfileItem icon="person" label="Gender" value={volunteer.gender} />
        </View>

        {/* Volunteer Information */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Volunteer Information
          </Text>
          <ProfileItem icon="briefcase" label="Department" value={volunteer.department} />
          {volunteer.assignedRole && (
            <ProfileItem icon="star" label="Assigned Role" value={volunteer.assignedRole} />
          )}
          <ProfileItem 
            icon="calendar" 
            label="Joined On" 
            value={new Date(volunteer.createdAt).toLocaleDateString()} 
          />
          {volunteer.approvedAt && (
            <ProfileItem 
              icon="checkmark-circle" 
              label="Approved On" 
              value={new Date(volunteer.approvedAt).toLocaleDateString()} 
            />
          )}
        </View>

        {/* Quick Actions */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles. sectionTitle, { color: theme.text }]}>Quick Actions</Text>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Ionicons name="document-text" size={moderateScale(20)} color={theme.primary} />
            <Text style={[styles.actionButtonText, { color: theme.text }]}>
              View My Tasks
            </Text>
            <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.mutedText} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Ionicons name="stats-chart" size={moderateScale(20)} color={theme.primary} />
            <Text style={[styles.actionButtonText, { color: theme.text }]}>
              My Activity
            </Text>
            <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.mutedText} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Ionicons name="settings" size={moderateScale(20)} color={theme.primary} />
            <Text style={[styles.actionButtonText, { color: theme.text }]}>Settings</Text>
            <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.mutedText} />
          </TouchableOpacity>
          {/* Theme Change Option */}
          <TouchableOpacity 
            style={styles.actionButton} 
            activeOpacity={0.7}
            onPress={handleThemeChange}
          >
            <Ionicons 
              name={themeMode === "dark" ? "moon" :  themeMode === "light" ? "sunny" : "contrast"} 
              size={moderateScale(20)} 
              color={theme.primary} 
            />
            <Text style={[styles.actionButtonText, { color: theme. text }]}>
              Theme:  {themeMode. charAt(0).toUpperCase() + themeMode.slice(1)}
            </Text>
            <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.mutedText} />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: theme.danger }]}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <Ionicons name="log-out" size={moderateScale(20)} color="#fff" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const createStyles = (theme:  any) =>
  StyleSheet.create({
    container: {
      flex:  1,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: verticalScale(50),
      paddingBottom: verticalScale(15),
      paddingHorizontal: horizontalScale(20),
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    backButton: {
      padding: moderateScale(4),
    },
    headerTitle: {
      fontSize: moderateScale(20),
      fontWeight: "600",
      color: "#fff",
    },
    headerRight: {
      flexDirection:  "row",
      alignItems:  "center",
    },
    headerButton: {
      padding: moderateScale(4),
      marginLeft: horizontalScale(8),
    },
    themeButton: {
      // Additional styling for theme button if needed
    },
    editButton: {
      // Keep existing edit button style
    },
    scrollView:  {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: horizontalScale(20),
      paddingBottom: verticalScale(30),
    },
    profileHeader: {
      marginTop: verticalScale(30),
      padding: moderateScale(24),
      borderRadius: moderateScale(16),
      alignItems: "center",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity:  0.1,
      shadowRadius: 2,
    },
    profileImageContainer: {
      position: "relative",
      marginBottom: verticalScale(16),
    },
    profileImage: {
      width: moderateScale(100),
      height: moderateScale(100),
      borderRadius: moderateScale(50),
      borderWidth: 4,
      borderColor: "#fff",
    },
    statusIndicator: {
      position:  "absolute",
      bottom: moderateScale(4),
      right: moderateScale(4),
      width: moderateScale(20),
      height: moderateScale(20),
      borderRadius:  moderateScale(10),
      borderWidth: 3,
      borderColor: "#fff",
    },
    profileName: {
      fontSize: moderateScale(24),
      fontWeight: "700",
      marginBottom: verticalScale(4),
    },
    profileDesignation:  {
      fontSize: moderateScale(14),
      fontWeight: "500",
    },
    statsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: verticalScale(20),
      marginBottom: verticalScale(20),
    },
    statCard: {
      flex: 1,
      marginHorizontal: horizontalScale(4),
      padding: moderateScale(12), // Reduced padding
      borderRadius: moderateScale(12),
      alignItems: "center",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity:  0.1,
      shadowRadius: 2,
    },
    statIconContainer: {
      width: moderateScale(40), // Smaller container
      height: moderateScale(40), // Smaller container
      borderRadius: moderateScale(20),
      justifyContent: "center",
      alignItems: "center",
      marginBottom: verticalScale(6), // Reduced margin
    },
    statValue: {
      fontSize: moderateScale(16), // Smaller font size
      fontWeight: "700",
      marginBottom: verticalScale(2), // Reduced margin
    },
    statLabel: {
      fontSize: moderateScale(10), // Smaller font size
      fontWeight: "500",
      textAlign: "center",
    },
    section: {
      marginBottom: verticalScale(16),
      padding: moderateScale(20),
      borderRadius: moderateScale(12),
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    sectionTitle: {
      fontSize: moderateScale(18),
      fontWeight: "600",
      marginBottom: verticalScale(16),
    },
    profileItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: verticalScale(12),
      borderBottomWidth: 1,
      borderBottomColor: "rgba(0,0,0,0.05)",
    },
    profileItemLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    profileItemLabel: {
      fontSize: moderateScale(14),
      marginLeft: horizontalScale(12),
      fontWeight: "500",
    },
    profileItemValue: {
      fontSize: moderateScale(14),
      fontWeight: "600",
      flex: 1,
      textAlign: "right",
    },
    actionButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: verticalScale(14),
      borderBottomWidth: 1,
      borderBottomColor: "rgba(0,0,0,0.05)",
    },
    actionButtonText: {
      flex: 1,
      fontSize:  moderateScale(15),
      marginLeft: horizontalScale(12),
      fontWeight: "500",
    },
    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      marginTop: verticalScale(10),
    },
    logoutButtonText:  {
      color: "#fff",
      fontSize:  moderateScale(16),
      fontWeight: "600",
      marginLeft: horizontalScale(8),
    },
  });

export default ProfilePage;