import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { supabase } from "../../lib/supabase";

SplashScreen.preventAutoHideAsync();

export default function SignUp() {
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isValidEmail, setIsValidEmail] = useState(false);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
    setTimeout(() => emailRef.current?.focus(), 150);
  }, [fontsLoaded]);

  useEffect(() => {
    setIsValidEmail(email.includes("@") && email.includes("."));
  }, [email]);

  if (!fontsLoaded) return null;

  const handleSignUp = async () => {
    if (!isValidEmail || password.length < 6) {
      Alert.alert("Invalid input", "Please enter a valid email and password.");
      return;
    }

    try {
      // 1) Sign up user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        Alert.alert("Sign Up failed", signUpError.message);
        return;
      }

      // 2) Sign in immediately
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        Alert.alert("Login failed", signInError.message);
        return;
      }

      // 3) Wait shortly to ensure session is stored
      await new Promise((resolve) => setTimeout(resolve, 400));

      // 4) Navigate to main index
      router.replace("/(main)/");
    } catch (err) {
      Alert.alert("Error", err?.message ?? String(err));
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={{ flex: 1, backgroundColor: "#121315", position: "relative" }}>
        {/* Top FA9700 Bar */}
        <View
          style={{
            position: "absolute",
            top: 0,
            width: "100%",
            height: 130,
            backgroundColor: "#FA9700",
            borderBottomLeftRadius: 10,
            borderBottomRightRadius: 10,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 30, fontWeight: "800", color: "#FFF", top: 15 }}>
            Sign Up
          </Text>
        </View>

        {/* Back Button */}
        <TouchableOpacity
          style={{ position: "absolute", top: 60, left: 17 }}
          onPress={() => router.replace("/(auth)/welcome")}
        >
          <Feather name="chevron-left" size={30} color="#FFF" />
        </TouchableOpacity>

        {/* Inputs Section */}
        <View style={{ marginTop: 250, paddingHorizontal: 20 }}>
          {/* Email Input */}
          <TextInput
            ref={emailRef}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor="#8F96AB"
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              width: "100%",
              height: 60,
              borderRadius: 10,
              backgroundColor: "#191D20",
              color: "#FFF",
              paddingHorizontal: 20,
              fontSize: 18,
              fontFamily: "Inter_500Medium",
              marginBottom: 15,
            }}
          />

          {/* Password Input */}
          <View
            style={{
              width: "100%",
              height: 60,
              borderRadius: 10,
              backgroundColor: "#191D20",
              paddingHorizontal: 20,
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <TextInput
              ref={passwordRef}
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#8F96AB"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              style={{
                flex: 1,
                color: "#FFF",
                fontSize: 18,
                fontFamily: "Inter_500Medium",
              }}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather
                name={showPassword ? "eye" : "eye-off"}
                size={24}
                color={showPassword ? "#FFF" : "#3A4A63"}
              />
            </TouchableOpacity>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            onPress={handleSignUp}
            style={{
              width: "100%",
              height: 65,
              backgroundColor: "#FFF",
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
              marginTop: 30,
            }}
          >
            <Text style={{ fontSize: 21, fontWeight: "800", color: "#121315" }}>
              Continue
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sign In Link - bottom */}
        <Text
          style={{
            fontSize: 20,
            fontWeight: "600",
            color: "#FFF",
            textAlign: "center",
            position: "absolute",
            bottom: 50,
            width: "100%",
          }}
        >
          Already have an account?{" "}
          <Text
            style={{ color: "#1cb2f5" }}
            onPress={() => router.replace("/(auth)/login")}
          >
            Sign In
          </Text>
        </Text>
      </View>
    </TouchableWithoutFeedback>
  );
}
