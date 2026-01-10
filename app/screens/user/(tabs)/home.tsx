import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme
} from "react-native";
import TabHeader from "../../../components/header";

const HomePage = () => {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  const router = useRouter();

  // Create scroll Y animated value
  const scrollY = useRef(new Animated.Value(0)).current;

  const styles = createStyles(theme);

  // Quick action cards data
  const quickActions = [
    {
      id: 1,
      title: "Register Caregiver",
      subtitle: "Add new participants",
      icon: "person-add",
      color: theme.primary,
      route: "/registration",
    },
    {
      id: 2,
      title: "Mark Attendance",
      subtitle: "Scan QR codes",
      icon: "qr-code-outline",
      color: theme.accent,
      route: "/attendance",
    },
    {
      id: 3,
      title: "Kit Distribution",
      subtitle: "Track kits",
      icon: "gift-outline",
      color: theme.success,
      route: "/kits",
    },
    {
      id: 4,
      title: "Training Materials",
      subtitle: "Videos & PDFs",
      icon: "book-outline",
      color: "#8B5CF6",
      route: "/training",
    },
  ];

  // Statistics data
  const statistics = [
    { label: "Animal Caregivers", value: "500K+", icon: "people", color: theme.primary },
    { label: "Blocks Engaged", value: "314", icon: "business", color: theme.accent },
    { label: "Districts Covered", value: "30+", icon: "location", color: theme.success },
    { label: "Event Kits", value: "100K+", icon: "gift", color: "#8B5CF6" },
  ];

  // Event sectors
  const sectors = [
    { name: "Fisheries", icon: "🐟", color: "#3B82F6" },
    { name: "Dairy", icon: "🥛", color: "#F59E0B" },
    { name: "Poultry", icon: "🐓", color: "#EF4444" },
    { name: "Livestock", icon: "🐄", color: "#10B981" },
  ];

  const QuickActionCard = ({ item }: any) => (
    <TouchableOpacity
      style={[styles.quickActionCard, { backgroundColor: theme.card }]}
      activeOpacity={0.7}
      onPress={() => router.push(item.route)}
    >
      <View style={[styles.quickActionIconContainer, { backgroundColor: item.color + "20" }]}>
        <Ionicons name={item.icon} size={moderateScale(28)} color={item.color} />
      </View>
      <Text style={[styles.quickActionTitle, { color: theme.text }]}>{item.title}</Text>
      <Text style={[styles.quickActionSubtitle, { color: theme.mutedText }]}>
        {item.subtitle}
      </Text>
    </TouchableOpacity>
  );

  const StatCard = ({ item }: any) => (
    <View style={[styles.statCard, { backgroundColor: theme.card }]}>
      <View style={[styles.statIconBg, { backgroundColor: item.color + "15" }]}>
        <Ionicons name={item.icon} size={moderateScale(24)} color={item.color} />
      </View>
      <Text style={[styles.statValue, { color: theme.text }]}>{item.value}</Text>
      <Text style={[styles.statLabel, { color: theme.mutedText }]}>{item.label}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Pass scrollY to TabHeader */}
      <TabHeader scrollY={scrollY} />

      {/* Coming Soon Overlay */}
      <View style={styles.overlay}>
        <View style={styles.comingSoonContainer}>
          <Ionicons 
            name="time-outline" 
            size={moderateScale(80)} 
            color="#FFF" 
            style={styles.comingSoonIcon}
          />
          <Text style={styles.comingSoonText}>Coming Soon</Text>
          <Text style={styles.comingSoonSubtitle}>
            We're preparing something amazing!
          </Text>
          <Text style={styles.comingSoonDescription}>
            This page is currently under development and will be available soon.
          </Text>
        </View>
      </View>

      {/* Scrollable Content (semi-visible in background) */}
      <Animated.ScrollView
        style={[styles.scrollView, styles.blurredBackground]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: false,
        })}
        scrollEventThrottle={16}
        scrollEnabled={false} // Disable scrolling while overlay is active
      >
        {/* Welcome Banner */}
        <View style={[styles.welcomeBanner, { backgroundColor: theme.card }]}>
          <View style={styles.welcomeContent}>
            <Text style={[styles.welcomeTitle, { color: theme.text }]}>
              Welcome to MPSO 2026
            </Text>
            <Text style={[styles.welcomeSubtitle, { color: theme.mutedText }]}>
              Matsya Pranee Samavesh Odisha
            </Text>
            <Text style={[styles.welcomeDescription, { color: theme.mutedText }]}>
              Empowering animal caregivers across Odisha through digital event management
            </Text>
          </View>
          <Image
            source={{
              uri: "https://cdn-icons-png.flaticon.com/512/2913/2913133.png",
            }}
            style={styles.welcomeImage}
          />
        </View>

        {/* Statistics Grid */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Event Impact</Text>
          <View style={styles.statsGrid}>
            {statistics.map((item, index) => (
              <StatCard key={index} item={item} />
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={[styles.seeAllText, { color: theme.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((item) => (
              <QuickActionCard key={item.id} item={item} />
            ))}
          </View>
        </View>

        {/* Event Sectors */}
        <View style={styles.sectorsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Event Sectors</Text>
          <View style={styles.sectorsGrid}>
            {sectors.map((sector, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.sectorCard, { backgroundColor: theme.card }]}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.sectorIconContainer, { backgroundColor: sector.color + "15" }]}
                >
                  <Text style={styles.sectorIcon}>{sector.icon}</Text>
                </View>
                <Text style={[styles.sectorName, { color: theme.text }]}>{sector.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Government Schemes Banner */}
        <TouchableOpacity
          style={[styles.schemesBanner, { backgroundColor: theme.primary }]}
          activeOpacity={0.8}
          onPress={() => router.push("/schemes")}
        >
          <View style={styles.schemesContent}>
            <Ionicons name="ribbon" size={moderateScale(32)} color="#fff" />
            <View style={styles.schemesTextContainer}>
              <Text style={styles.schemesBannerTitle}>Government Schemes</Text>
              <Text style={styles.schemesBannerSubtitle}>
                Explore 10+ schemes for animal caregivers
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={moderateScale(24)} color="#fff" />
        </TouchableOpacity>

        {/* Event Features */}
        <View style={[styles.featuresSection, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Key Features</Text>

          <View style={styles.featureItem}>
            <View style={[styles.featureIconBg, { backgroundColor: theme.primary + "15" }]}>
              <Ionicons name="checkmark-circle" size={moderateScale(24)} color={theme.primary} />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={[styles.featureTitle, { color: theme.text }]}>
                Digital Registration
              </Text>
              <Text style={[styles.featureDescription, { color: theme.mutedText }]}>
                Register participants with unique QR codes for seamless tracking
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIconBg, { backgroundColor: theme.success + "15" }]}>
              <Ionicons name="scan" size={moderateScale(24)} color={theme.success} />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={[styles.featureTitle, { color: theme.text }]}>QR Code System</Text>
              <Text style={[styles.featureDescription, { color: theme.mutedText }]}>
                Scan codes for attendance verification and kit distribution
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIconBg, { backgroundColor: theme.accent + "15" }]}>
              <Ionicons name="play-circle" size={moderateScale(24)} color={theme.accent} />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={[styles.featureTitle, { color: theme.text }]}>Training Content</Text>
              <Text style={[styles.featureDescription, { color: theme.mutedText }]}>
                Access 150+ training videos and PDFs on livestock management
              </Text>
            </View>
          </View>

          <View style={[styles.featureItem, { borderBottomWidth: 0 }]}>
            <View style={[styles.featureIconBg, { backgroundColor: "#8B5CF6" + "15" }]}>
              <Ionicons name="analytics" size={moderateScale(24)} color="#8B5CF6" />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={[styles.featureTitle, { color: theme.text }]}>Real-time Dashboard</Text>
              <Text style={[styles.featureDescription, { color: theme.mutedText }]}>
                Track registrations, attendance, and kit distribution live
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Activity Banner */}
        <View style={[styles.activityBanner, { backgroundColor: theme.success + "10" }]}>
          <Ionicons name="trending-up" size={moderateScale(28)} color={theme.success} />
          <View style={styles.activityTextContainer}>
            <Text style={[styles.activityTitle, { color: theme.text }]}>Event is Live!</Text>
            <Text style={[styles.activitySubtitle, { color: theme.mutedText }]}>
              1,250 caregivers registered today
            </Text>
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (theme: typeof DarkTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      position: 'relative',
    },
    scrollView: {
      flex: 1,
    },
    blurredBackground: {
      opacity: 0.3, // Make background content semi-transparent
    },
    scrollContent: {
      paddingBottom: verticalScale(30),
    },
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)', // Dark semi-transparent overlay
      zIndex: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    comingSoonContainer: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      paddingHorizontal: horizontalScale(30),
      paddingVertical: verticalScale(40),
      borderRadius: moderateScale(20),
      alignItems: 'center',
      marginHorizontal: horizontalScale(20),
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    comingSoonIcon: {
      marginBottom: verticalScale(20),
    },
    comingSoonText: {
      fontSize: moderateScale(36),
      fontWeight: '800',
      color: '#FFF',
      marginBottom: verticalScale(12),
      textAlign: 'center',
      letterSpacing: 1,
    },
    comingSoonSubtitle: {
      fontSize: moderateScale(18),
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.9)',
      marginBottom: verticalScale(8),
      textAlign: 'center',
    },
    comingSoonDescription: {
      fontSize: moderateScale(14),
      color: 'rgba(255, 255, 255, 0.7)',
      textAlign: 'center',
      lineHeight: moderateScale(22),
      maxWidth: moderateScale(300),
    },
    welcomeBanner: {
      marginHorizontal: horizontalScale(20),
      marginTop: verticalScale(20),
      padding: moderateScale(20),
      borderRadius: moderateScale(16),
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    welcomeContent: {
      flex: 1,
    },
    welcomeTitle: {
      fontSize: moderateScale(22),
      fontWeight: "700",
      marginBottom: verticalScale(4),
    },
    welcomeSubtitle: {
      fontSize: moderateScale(13),
      fontWeight: "600",
      marginBottom: verticalScale(8),
    },
    welcomeDescription: {
      fontSize: moderateScale(12),
      lineHeight: moderateScale(18),
    },
    welcomeImage: {
      width: moderateScale(80),
      height: moderateScale(80),
      marginLeft: horizontalScale(12),
    },
    statsSection: {
      marginTop: verticalScale(24),
      paddingHorizontal: horizontalScale(20),
    },
    sectionTitle: {
      fontSize: moderateScale(18),
      fontWeight: "700",
      marginBottom: verticalScale(16),
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
    statCard: {
      width: "48%",
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      marginBottom: verticalScale(12),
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
      marginBottom: verticalScale(12),
    },
    statValue: {
      fontSize: moderateScale(24),
      fontWeight: "700",
      marginBottom: verticalScale(4),
    },
    statLabel: {
      fontSize: moderateScale(12),
      fontWeight: "500",
    },
    quickActionsSection: {
      marginTop: verticalScale(24),
      paddingHorizontal: horizontalScale(20),
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: verticalScale(16),
    },
    seeAllText: {
      fontSize: moderateScale(14),
      fontWeight: "600",
    },
    quickActionsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
    quickActionCard: {
      width: "48%",
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      marginBottom: verticalScale(12),
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    quickActionIconContainer: {
      width: moderateScale(56),
      height: moderateScale(56),
      borderRadius: moderateScale(28),
      justifyContent: "center",
      alignItems: "center",
      marginBottom: verticalScale(12),
    },
    quickActionTitle: {
      fontSize: moderateScale(14),
      fontWeight: "600",
      marginBottom: verticalScale(4),
    },
    quickActionSubtitle: {
      fontSize: moderateScale(11),
      fontWeight: "500",
    },
    sectorsSection: {
      marginTop: verticalScale(24),
      paddingHorizontal: horizontalScale(20),
    },
    sectorsGrid: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    sectorCard: {
      width: "23%",
      padding: moderateScale(12),
      borderRadius: moderateScale(12),
      alignItems: "center",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    sectorIconContainer: {
      width: moderateScale(48),
      height: moderateScale(48),
      borderRadius: moderateScale(24),
      justifyContent: "center",
      alignItems: "center",
      marginBottom: verticalScale(8),
    },
    sectorIcon: {
      fontSize: moderateScale(24),
    },
    sectorName: {
      fontSize: moderateScale(11),
      fontWeight: "600",
      textAlign: "center",
    },
    schemesBanner: {
      marginHorizontal: horizontalScale(20),
      marginTop: verticalScale(24),
      padding: moderateScale(20),
      borderRadius: moderateScale(12),
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      elevation: 3,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 3,
    },
    schemesContent: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    schemesTextContainer: {
      marginLeft: horizontalScale(16),
      flex: 1,
    },
    schemesBannerTitle: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      color: "#fff",
      marginBottom: verticalScale(4),
    },
    schemesBannerSubtitle: {
      fontSize: moderateScale(12),
      color: "rgba(255,255,255,0.9)",
    },
    featuresSection: {
      marginHorizontal: horizontalScale(20),
      marginTop: verticalScale(24),
      padding: moderateScale(20),
      borderRadius: moderateScale(12),
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    featureItem: {
      flexDirection: "row",
      paddingVertical: verticalScale(12),
      borderBottomWidth: 1,
      borderBottomColor: "rgba(0,0,0,0.05)",
    },
    featureIconBg: {
      width: moderateScale(48),
      height: moderateScale(48),
      borderRadius: moderateScale(24),
      justifyContent: "center",
      alignItems: "center",
      marginRight: horizontalScale(12),
    },
    featureTextContainer: {
      flex: 1,
      justifyContent: "center",
    },
    featureTitle: {
      fontSize: moderateScale(14),
      fontWeight: "600",
      marginBottom: verticalScale(4),
    },
    featureDescription: {
      fontSize: moderateScale(12),
      lineHeight: moderateScale(18),
    },
    activityBanner: {
      marginHorizontal: horizontalScale(20),
      marginTop: verticalScale(24),
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      flexDirection: "row",
      alignItems: "center",
    },
    activityTextContainer: {
      marginLeft: horizontalScale(16),
      flex: 1,
    },
    activityTitle: {
      fontSize: moderateScale(16),
      fontWeight: "700",
      marginBottom: verticalScale(2),
    },
    activitySubtitle: {
      fontSize: moderateScale(12),
    },
  });

export default HomePage;