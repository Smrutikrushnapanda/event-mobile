// app/screens/user/(tabs)/report.tsx
import TabHeader from "@/app/components/header";
import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

export default function ReportScreen() {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;

  // Create scroll Y animated value for header
  const scrollY = useRef(new Animated.Value(0)).current;

  const reports = [
    {
      icon: "location",
      title: "Block-wise Report",
      description: "View registration and attendance by blocks",
      color: theme.primary,
      count: "314 Blocks",
    },
    {
      icon: "people",
      title: "Attendance Report",
      description: "Complete attendance summary with details",
      color: theme.success,
      count: "1,250 Today",
    },
    {
      icon: "gift",
      title: "Kit Distribution Report",
      description: "Kit distribution status and analytics",
      color: theme.accent,
      count: "980 Distributed",
    },
    {
      icon: "calendar",
      title: "Daily Summary",
      description: "Day-wise event activity overview",
      color: "#8B5CF6",
      count: "Last 7 Days",
    },
  ];

  const stats = [
    { label: "Total Blocks", value: "314", icon: "location", color: theme.primary },
    { label: "Districts", value: "30+", icon: "business", color: theme.accent },
    { label: "Caregivers", value: "500K+", icon: "people", color: theme.success },
    { label: "QR Codes", value: "100K+", icon: "qr-code", color: "#8B5CF6" },
  ];

  const quickExports = [
    { icon: "document-text", label: "PDF", color: "#EF4444" },
    { icon: "document", label: "Excel", color: "#10B981" },
    { icon: "mail", label: "Email", color: "#3B82F6" },
    { icon: "share-social", label: "Share", color: "#F59E0B" },
  ];

  const styles = createStyles(theme);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Tab Header with scroll animation */}
      <TabHeader scrollY={scrollY} />

      {/* Coming Soon Overlay */}
      <View style={styles.overlay}>
        <View style={styles.comingSoonContainer}>
          <Ionicons 
            name="analytics-outline" 
            size={moderateScale(80)} 
            color="#FFF" 
            style={styles.comingSoonIcon}
          />
          <Text style={styles.comingSoonText}>Reports Coming Soon</Text>
          <Text style={styles.comingSoonSubtitle}>
            Advanced analytics dashboard in development
          </Text>
          <Text style={styles.comingSoonDescription}>
            We're building comprehensive reporting tools to give you detailed insights into event metrics and analytics.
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
        {/* Event Overview Card */}
        <LinearGradient
          colors={theme.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.overviewCard}
        >
          <View style={styles.overviewHeader}>
            <View>
              <Text style={styles.overviewTitle}>MPSO Event Report</Text>
              <Text style={styles.overviewSubtitle}>Real-time Analytics Dashboard</Text>
            </View>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>

          {/* Mini Stats in Overview */}
          <View style={styles.miniStatsContainer}>
            <View style={styles.miniStat}>
              <Text style={styles.miniStatValue}>98.5%</Text>
              <Text style={styles.miniStatLabel}>Attendance Rate</Text>
            </View>
            <View style={styles.miniStatDivider} />
            <View style={styles.miniStat}>
              <Text style={styles.miniStatValue}>92.3%</Text>
              <Text style={styles.miniStatLabel}>Kit Distribution</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Summary Stats Grid */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Event Statistics</Text>
          <View style={styles.statsContainer}>
            {stats.map((stat, index) => (
              <View key={index} style={[styles.statBox, { backgroundColor: theme.card }]}>
                <View style={[styles.statIconBg, { backgroundColor: stat.color + "15" }]}>
                  <Ionicons name={stat.icon as any} size={moderateScale(24)} color={stat.color} />
                </View>
                <Text style={[styles.statValue, { color: theme.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: theme.mutedText }]}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Reports List */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Available Reports</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={[styles.viewAllText, { color: theme.primary }]}>View All</Text>
            </TouchableOpacity>
          </View>

          {reports.map((report, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.reportCard, { backgroundColor: theme.card }]}
              activeOpacity={0.7}
            >
              <View style={[styles.reportIcon, { backgroundColor: report.color + "15" }]}>
                <Ionicons name={report.icon as any} size={moderateScale(28)} color={report.color} />
              </View>
              <View style={styles.reportContent}>
                <Text style={[styles.reportTitle, { color: theme.text }]}>{report.title}</Text>
                <Text style={[styles.reportDesc, { color: theme.mutedText }]}>
                  {report.description}
                </Text>
                <View style={styles.reportBadge}>
                  <Ionicons name="time" size={moderateScale(12)} color={theme.mutedText} />
                  <Text style={[styles.reportBadgeText, { color: theme.mutedText }]}>
                    {report.count}
                  </Text>
                </View>
              </View>
              <View style={[styles.chevronContainer, { backgroundColor: report.color + "10" }]}>
                <Ionicons name="chevron-forward" size={moderateScale(20)} color={report.color} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Export Options */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Export</Text>
          <View style={styles.exportContainer}>
            {quickExports.map((exp, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.exportButton, { backgroundColor: theme.card }]}
                activeOpacity={0.7}
              >
                <View style={[styles.exportIconBg, { backgroundColor: exp.color + "15" }]}>
                  <Ionicons name={exp.icon as any} size={moderateScale(24)} color={exp.color} />
                </View>
                <Text style={[styles.exportLabel, { color: theme.text }]}>{exp.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Download All Button */}
        <TouchableOpacity
          style={[styles.downloadButton, { backgroundColor: theme.primary }]}
          activeOpacity={0.8}
        >
          <Ionicons name="download" size={moderateScale(20)} color="#FFFFFF" />
          <Text style={styles.downloadText}>Download Complete Report</Text>
        </TouchableOpacity>

        {/* Report Generation Info */}
        <View style={[styles.infoCard, { backgroundColor: theme.card }]}>
          <Ionicons name="information-circle" size={moderateScale(24)} color={theme.primary} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: theme.text }]}>Report Generation</Text>
            <Text style={[styles.infoText, { color: theme.mutedText }]}>
              Reports are generated in real-time from the MPSO database. Last updated: Just now
            </Text>
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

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
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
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
      fontSize: moderateScale(32),
      fontWeight: '800',
      color: '#FFF',
      marginBottom: verticalScale(8),
      textAlign: 'center',
      letterSpacing: 0.5,
    },
    comingSoonSubtitle: {
      fontSize: moderateScale(18),
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.9)',
      marginBottom: verticalScale(16),
      textAlign: 'center',
    },
    comingSoonDescription: {
      fontSize: moderateScale(14),
      color: 'rgba(255, 255, 255, 0.7)',
      textAlign: 'center',
      lineHeight: moderateScale(22),
      marginBottom: verticalScale(24),
      maxWidth: moderateScale(320),
    },
    featureList: {
      width: '100%',
      marginTop: verticalScale(8),
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: verticalScale(12),
      paddingHorizontal: horizontalScale(8),
    },
    featureText: {
      fontSize: moderateScale(14),
      color: 'rgba(255, 255, 255, 0.85)',
      marginLeft: horizontalScale(10),
      fontWeight: '500',
    },
    overviewCard: {
      marginHorizontal: horizontalScale(20),
      marginTop: verticalScale(20),
      marginBottom: verticalScale(24),
      padding: moderateScale(20),
      borderRadius: moderateScale(16),
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
    },
    overviewHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: verticalScale(20),
    },
    overviewTitle: {
      fontSize: moderateScale(20),
      fontWeight: "700",
      color: "#FFFFFF",
      marginBottom: verticalScale(4),
    },
    overviewSubtitle: {
      fontSize: moderateScale(13),
      color: "rgba(255,255,255,0.9)",
    },
    liveIndicator: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "rgba(255,255,255,0.2)",
      paddingHorizontal: horizontalScale(10),
      paddingVertical: verticalScale(6),
      borderRadius: moderateScale(12),
      gap: horizontalScale(6),
    },
    liveDot: {
      width: moderateScale(8),
      height: moderateScale(8),
      borderRadius: moderateScale(4),
      backgroundColor: "#10B981",
    },
    liveText: {
      color: "#FFFFFF",
      fontSize: moderateScale(11),
      fontWeight: "700",
    },
    miniStatsContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-around",
      backgroundColor: "rgba(255,255,255,0.1)",
      paddingVertical: verticalScale(16),
      borderRadius: moderateScale(12),
    },
    miniStat: {
      alignItems: "center",
      flex: 1,
    },
    miniStatValue: {
      fontSize: moderateScale(24),
      fontWeight: "700",
      color: "#FFFFFF",
      marginBottom: verticalScale(4),
    },
    miniStatLabel: {
      fontSize: moderateScale(12),
      color: "rgba(255,255,255,0.8)",
    },
    miniStatDivider: {
      width: 1,
      height: verticalScale(40),
      backgroundColor: "rgba(255,255,255,0.2)",
    },
    statsSection: {
      paddingHorizontal: horizontalScale(20),
      marginBottom: verticalScale(24),
    },
    sectionTitle: {
      fontSize: moderateScale(18),
      fontWeight: "700",
      marginBottom: verticalScale(16),
    },
    statsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
    statBox: {
      width: "48%",
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      alignItems: "center",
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
      textAlign: "center",
    },
    section: {
      paddingHorizontal: horizontalScale(20),
      marginBottom: verticalScale(24),
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: verticalScale(16),
    },
    viewAllText: {
      fontSize: moderateScale(14),
      fontWeight: "600",
    },
    reportCard: {
      flexDirection: "row",
      alignItems: "center",
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      marginBottom: verticalScale(12),
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    reportIcon: {
      width: moderateScale(56),
      height: moderateScale(56),
      borderRadius: moderateScale(12),
      justifyContent: "center",
      alignItems: "center",
      marginRight: horizontalScale(12),
    },
    reportContent: {
      flex: 1,
    },
    reportTitle: {
      fontSize: moderateScale(15),
      fontWeight: "600",
      marginBottom: verticalScale(4),
    },
    reportDesc: {
      fontSize: moderateScale(12),
      lineHeight: moderateScale(16),
      marginBottom: verticalScale(6),
    },
    reportBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: horizontalScale(4),
    },
    reportBadgeText: {
      fontSize: moderateScale(11),
      fontWeight: "500",
    },
    chevronContainer: {
      width: moderateScale(32),
      height: moderateScale(32),
      borderRadius: moderateScale(16),
      justifyContent: "center",
      alignItems: "center",
      marginLeft: horizontalScale(8),
    },
    exportContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    exportButton: {
      width: "23%",
      alignItems: "center",
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    exportIconBg: {
      width: moderateScale(48),
      height: moderateScale(48),
      borderRadius: moderateScale(24),
      justifyContent: "center",
      alignItems: "center",
      marginBottom: verticalScale(8),
    },
    exportLabel: {
      fontSize: moderateScale(12),
      fontWeight: "600",
    },
    downloadButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginHorizontal: horizontalScale(20),
      marginBottom: verticalScale(20),
      paddingVertical: verticalScale(16),
      borderRadius: moderateScale(12),
      gap: horizontalScale(8),
      elevation: 3,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 3,
    },
    downloadText: {
      color: "#FFFFFF",
      fontSize: moderateScale(16),
      fontWeight: "700",
    },
    infoCard: {
      marginHorizontal: horizontalScale(20),
      padding: moderateScale(16),
      borderRadius: moderateScale(12),
      flexDirection: "row",
      alignItems: "flex-start",
      gap: horizontalScale(12),
      elevation: 1,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 1,
    },
    infoContent: {
      flex: 1,
    },
    infoTitle: {
      fontSize: moderateScale(14),
      fontWeight: "600",
      marginBottom: verticalScale(4),
    },
    infoText: {
      fontSize: moderateScale(12),
      lineHeight: moderateScale(18),
    },
  });