import { Inter_500Medium, Inter_700Bold, useFonts } from "@expo-google-fonts/inter";
import { FontAwesome5 } from "@expo/vector-icons";
import { Video } from "expo-av";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef } from "react";
import { Animated, Dimensions, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../../lib/supabase";

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function Welcome() {
  const router = useRouter();
  const { height, width } = Dimensions.get("window");

  // Load fonts
  const [fontsLoaded] = useFonts({
    Inter_500Medium,
    Inter_700Bold,
  });

  // Check if user is already logged in
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          router.replace("/(main)/index");
        }
      } catch (error) {
        console.warn("Supabase session error:", error);
      }
    };
    checkSession();
  }, []);

  // Hide splash screen when fonts are loaded
  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // Smooth arrow animation
  const arrowAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loopAnimation = () => {
      Animated.sequence([
        Animated.timing(arrowAnim, { toValue: 4, duration: 400, useNativeDriver: true }),
        Animated.timing(arrowAnim, { toValue: -4, duration: 400, useNativeDriver: true }),
      ]).start(() => loopAnimation());
    };
    loopAnimation();
  }, []);

  if (!fontsLoaded) return null;

  const bottomHeight = height / 3;

  return (
    <View style={{ flex: 1 }}>
      {/* Video Background */}
      <Video
        source={require("../../assets/images/example.mp4")}
        style={{ position: "absolute", top: 0, left: 0, width, height }}
        resizeMode="cover"
        isLooping
        shouldPlay
        isMuted
      />

      {/* Bottom Tab / Overlay */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          height: bottomHeight,
          backgroundColor: "#FA9700",
          borderTopLeftRadius: 35,
          borderTopRightRadius: 35,
          paddingHorizontal: 20,
          paddingTop: 27,
          alignItems: "center",
        }}
      >
        {/* Title */}
        <Text
          style={{
            fontSize: 35,
            textAlign: "center",
            fontWeight: "700",
          }}
        >
          <Text style={{ color: "#C257F7" }}>Prank </Text>
          <Text style={{ color: "#FFF", fontSize: 30, fontWeight: "700" }}>AI Video Generator</Text>
        </Text>

        {/* Description */}
        <Text
          style={{
            color: "#FFF",
            fontSize: 19,
            fontWeight: "600",
            marginTop: 13,
            marginBottom: 13,
            textAlign: "center",
          }}
        >
          Create prank 😆 videos simply by describing them!
        </Text>

        {/* Continue Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#FFF",
            height: 60,
            width: "100%",
            paddingHorizontal: 18,
            borderRadius: 11,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 10,
          }}
          onPress={() => router.replace("/(auth)/login")}
        >
          <Text
            style={{
              fontSize: 21,
              fontWeight: "800",
              color: "#121315",
              flex: 1,
              textAlign: "center",
            }}
          >
            Continue
          </Text>
          <Animated.View style={{ transform: [{ translateX: arrowAnim }] }}>
            <FontAwesome5 name="arrow-right" size={15} color="#121315" />
          </Animated.View>
        </TouchableOpacity>

        {/* Terms */}
        <Text style={{ color: "#FFF", fontSize: 14, textAlign: "center", marginTop: 20 }}>
          By continuing I agree with{" "}
          <Text style={{ textDecorationLine: "underline" }}>Terms and Privacy Policy</Text>
        </Text>
      </View>
    </View>
  );
}
