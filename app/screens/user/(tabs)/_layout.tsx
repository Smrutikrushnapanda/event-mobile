import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Animated, Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { horizontalScale, moderateScale, verticalScale } from "../../../../utils/metrics";
import { useTheme } from "../../../contexts/ThemeContext";

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { theme } = useTheme();
  const animatedValue = new Animated.Value(0);

  const handlePressIn = () => {
    Animated.spring(animatedValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(animatedValue, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
  };

  const animatedScale = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.95],
  });

  return (
    <View style={[styles.tabBar, { backgroundColor: theme.tabBar, borderTopColor: theme.border }]}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const isScanner = route.name === "scan";

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        // Get icon name based on route
        let iconName: keyof typeof Ionicons.glyphMap = "home";
        if (route.name === "home") iconName = "home";
        if (route.name === "scan") iconName = "qr-code-outline";
        if (route.name === "report") iconName = "document-text";

        // Scanner tab - larger and elevated
        if (isScanner) {
          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              style={styles.scannerButtonContainer}
              activeOpacity={0.8}
            >
              <Animated.View style={[styles.scannerButton, { backgroundColor: theme.primary, transform: [{ scale: animatedScale }] }]}>
                <Ionicons name={iconName} size={moderateScale(28)} color="#FFFFFF" />
              </Animated.View>
            </TouchableOpacity>
          );
        }

        // Regular tabs
        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={styles.tabButton}
            activeOpacity={0.8}
          >
            <Animated.View style={{ transform: [{ scale: animatedScale }] }}>
              <Ionicons
                name={iconName}
                size={moderateScale(22)}
                color={isFocused ? theme.primary : theme.mutedText}
              />
            </Animated.View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: "Scan",
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: "Report",
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    height: verticalScale(70),
    paddingBottom: Platform.OS === "ios" ? verticalScale(20) : verticalScale(10),
    paddingTop: verticalScale(10),
    borderTopWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  tabButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scannerButtonContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -verticalScale(30),
  },
  scannerButton: {
    width: horizontalScale(70),
    height: horizontalScale(70),
    borderRadius: horizontalScale(35),
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: horizontalScale(4),
    borderColor: "#FFFFFF",
  },
});
