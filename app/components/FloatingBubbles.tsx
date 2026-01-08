import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

const { width, height } = Dimensions.get("window");

interface Bubble {
  id: number;
  size: number;
  x: number;
  duration: number;
  delay: number;
}

const FloatingBubbles = () => {
  const bubbles: Bubble[] = [
    { id: 1, size: 60, x: 50, duration: 8000, delay: 0 },
    { id: 2, size: 40, x: 200, duration: 20000, delay: 100 },
    { id: 3, size: 80, x: 300, duration: 17000, delay: 2000 },
    { id: 4, size: 50, x: 100, duration: 11000, delay: 500 },
    { id: 5, size: 70, x: 250, duration: 11000, delay: 1500 },
  ];

  return (
    <View style={styles.container}>
      {bubbles.map((bubble) => (
        <BubbleItem key={bubble.id} {...bubble} />
      ))}
    </View>
  );
};

const BubbleItem: React.FC<Bubble> = ({ size, x, duration, delay }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const animatedX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startAnimation = () => {
      animatedValue.setValue(0);
      animatedX.setValue(0);

      Animated.parallel([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: duration,
          delay: delay,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(animatedX, {
            toValue: 1,
            duration: duration / 2,
            delay: delay,
            useNativeDriver: true,
          }),
          Animated.timing(animatedX, {
            toValue: 0,
            duration: duration / 2,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => startAnimation());
    };

    startAnimation();
  }, [duration, delay]);

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [height * 0.3, -size],
  });

  const translateX = animatedX.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 30],
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 0.1, 0.9, 1],
    outputRange: [0, 0.6, 0.6, 0],
  });

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          left: x,
          transform: [{ translateY }, { translateX }],
          opacity,
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  bubble: {
    position: "absolute",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    bottom: 0,
  },
});

export default FloatingBubbles;