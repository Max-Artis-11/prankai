import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Octicons from "@expo/vector-icons/Octicons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import * as MediaLibrary from "expo-media-library";
import { Stack, usePathname, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import { Video } from 'expo-av';
import { File, Paths } from 'expo-file-system';
import { useLocalSearchParams } from "expo-router";
import Purchases from 'react-native-purchases';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabase";

const GEMINI_API_KEY = "AIzaSyDUlvvkXQxAA-TE7QVCu4SD3U5iwUi5Fos";

async function generateWithGemini(prompt, images) {
  const parts = [{ text: prompt }];

  for (const img of images) {
    const file = new File(img.uri);
    const base64 = await file.base64();

    parts.push({
      inline_data: {
        mime_type: "image/jpeg",
        data: base64,
      },
    });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
      }),
    }
  );

  return await res.json();
}

async function saveBase64ToPhotos(base64Uri) {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status !== "granted") return;

  let pureBase64 = base64Uri;
  if (base64Uri.includes(",")) {
    pureBase64 = base64Uri.split(",")[1];
  }

  const binaryString = atob(pureBase64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const fileName = `output-${Date.now()}.png`;
  const file = new File(Paths.cache, fileName);

  await file.write(bytes);

  await MediaLibrary.saveToLibraryAsync(file.uri);
}

export default function MainLayout() {
  const params = useLocalSearchParams();

  const PRESET_IMAGES = {
    "strangers/a": require("../../assets/images/strangers/a.jpeg"),
  };

  const [showResultModal, setShowResultModal] = useState(false);
  const [generatedImageUri, setGeneratedImageUri] = useState(null);

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  const { height, width } = Dimensions.get("window");

  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const settingsTranslateX = useRef(new Animated.Value(width)).current;

  const navHeight = height / 5;
  const isProfile = pathname.includes("profile");
  const showClose = isProfile;
  const CIRCLE_SIZE = 35 * 2.25 * 0.9;

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/(auth)/welcome");
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const { data: { user } } = await supabase.auth.getUser();

              if (!user) throw new Error("User not logged in");

              const userId = user.id;

              const res = await fetch(
                "https://ybfngvqsdvcnnmacotnn.supabase.co/functions/v1/delete-user",
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ userId }),
                }
              );

              const data = await res.json();

              if (!res.ok) throw new Error(data.error || "Failed to delete account");

              await supabase.auth.signOut();
              router.replace("/(auth)/welcome");
            } catch (error) {
              console.log("Delete account error:", error.message);
              Alert.alert("Error", error.message);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserEmail(user.email);
    };
    fetchUser();
  }, []);

  const handleCenterPress = () => {
    if (showClose) {
      router.replace("/(main)/");
    } else {
      setShowGenerate(true);
    }
  };

  const bottomSheetHeight = height * 0.21;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(bottomSheetHeight)).current;

  useEffect(() => {
    if (showBottomSheet) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      Animated.timing(sheetTranslateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
      sheetTranslateY.setValue(bottomSheetHeight);
    }
  }, [showBottomSheet]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 5,
      onPanResponderMove: (_, g) => {
        let v = g.dy;
        if (v < 0) v = 0;
        if (v > bottomSheetHeight) v = bottomSheetHeight;
        sheetTranslateY.setValue(v);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > bottomSheetHeight / 3) {
          setShowBottomSheet(false);
        } else {
          Animated.spring(sheetTranslateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const sheetAnim = useRef(new Animated.Value(0)).current;

  function OrderBadge({ index }) {
    return (
      <View
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: "#18181B",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#FFF", fontSize: 12, fontWeight: "700" }}>
          {index}
        </Text>
      </View>
    );
  }

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", e => {
      sheetAnim.setValue(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      sheetAnim.setValue(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (showSettingsModal) {
      settingsTranslateX.setValue(width);
      Animated.timing(settingsTranslateX, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [showSettingsModal]);

  const closeSettings = () => {
    Animated.timing(settingsTranslateX, {
      toValue: width,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowSettingsModal(false);
    });
  };

  const [selectedImages, setSelectedImages] = useState([]);

  const resetGenerateModal = () => {
    setSelectedImages([]);
    setPrompt("");
    setShowGenerate(false);
  };

  const promptInputRef = useRef(null);

  useEffect(() => {
    if (selectedImages.length > 0 && promptInputRef.current) {
      promptInputRef.current.focus();
    }
  }, [selectedImages]);

  useEffect(() => {
    if (selectedImages.length > 0) {
      setTimeout(() => {
        promptInputRef.current?.focus();
      }, 100);
    }
  }, [selectedImages]);

  useEffect(() => {
    if (
      showGenerate &&
      selectedImages.length === 0 &&
      !params?.presetImage
    ) {
      const t = setTimeout(() => {
        pickImage(3, { closeOnCancel: true });
      }, 300);

      return () => clearTimeout(t);
    }
  }, [showGenerate, selectedImages.length, params?.presetImage]);

  const pickImage = async (remainingSlots = 3, { closeOnCancel = false } = {}) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow photo library access to generate images."
      );

      if (closeOnCancel) {
        resetGenerateModal();
      }
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: remainingSlots,
      quality: 1,
    });

    if (result.canceled) {
      if (closeOnCancel) {
        resetGenerateModal();
      }
      return;
    }

    setSelectedImages(prev =>
      [...prev, ...result.assets].slice(0, 3)
    );
  };

  const handleCreate = async () => {
    if (!prompt || selectedImages.length === 0 || isGenerating) return;

    const { data: userData, error: fetchError } = await supabase
      .from('users')
      .select('credits')
      .eq('id', session?.user?.id)
      .single();

    if (fetchError || !userData || userData.credits < 4) {
      Alert.alert("Insufficient Credits", "You need at least 4 credits to generate.");
      return;
    }

    setIsGenerating(true);

    try {
      const result = await generateWithGemini(prompt, selectedImages);

      const imagePart =
        result?.candidates?.[0]?.content?.parts?.find(p => p.inlineData);

      if (!imagePart) {
        console.log("No image returned", result);
        Alert.alert(
          "Prompt failed",
          "Please try again with a different prompt or images."
        );
        setIsGenerating(false);
        return;
      }

      const uri = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;

      setGeneratedImageUri(uri);
      await saveBase64ToPhotos(uri);

      await supabase
        .from('users')
        .update({ credits: userData.credits - 4 })
        .eq('id', session?.user?.id);

      setIsGenerating(false);
      setShowGenerate(false);
      setShowResultModal(true);
    } catch (e) {
      console.log(e);
      setIsGenerating(false);
    }
  };

  const [isGenerating, setIsGenerating] = useState(false);

  const openGenerate = () => {
    setShowGenerate(true);
  };

  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!params?.presetImage) return;

    const asset = PRESET_IMAGES[params.presetImage];
    if (!asset) return;

    setSelectedImages([
      { uri: Image.resolveAssetSource(asset).uri },
    ]);

    setShowGenerate(true);

    router.replace("/(main)/");
  }, [params?.presetImage]);

  const [showProModal, setShowProModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('yearly');

  const [credits, setCredits] = useState(0);

  useEffect(() => {
    if (showSettingsModal && session?.user?.id) {
      const fetchCredits = async () => {
        const { data, error } = await supabase
          .from('users')
          .select('credits')
          .eq('id', session.user.id)
          .single();
        if (!error && data) setCredits(data.credits);
      };
      fetchCredits();
    }
  }, [showSettingsModal, session]);

  const handlePurchase = async (plan) => {
    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current) {
        const packageToBuy = plan === 'yearly' ? offerings.current.annual : offerings.current.monthly;
        if (packageToBuy) {
          await Purchases.purchasePackage(packageToBuy);
          setShowProModal(false);
        } else {
          Alert.alert("No package available", "Check your RevenueCat offerings.");
        }
      } else {
        Alert.alert("No offerings found", "Please check RevenueCat dashboard.");
      }
    } catch (error) {
      Alert.alert('Purchase Error', error.message || "Unknown error");
    }
  };

  const handleRestore = async () => {
    try {
      await Purchases.restorePurchases();
      Alert.alert('Restore Complete', 'Purchases restored if available.');
    } catch (error) {
      Alert.alert('Restore Error', error.message || "Unknown error");
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: true,
          headerTitle: "Prank AI",
          headerTitleAlign: "center",
          headerStyle: {
            backgroundColor: "#EEEEF2",
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 0,
          },
          headerTitleStyle: {
            fontSize: 20,
            fontWeight: "600",
            color: "#18181B",
          },
          headerShadowVisible: false,

          headerLeft: () => (
            <TouchableOpacity
              onPress={() => setShowProModal(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#FA9700",
                borderRadius: 999,
                paddingHorizontal: 10,
                height: 35,
                justifyContent: "center",
              }}
            >
              <Octicons name="upload" size={19} color="#FFFFFF" style={{ marginRight: 10 }} />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 18,
                  fontWeight: "600",
                }}
              >
                Pro
              </Text>
            </TouchableOpacity>
          ),

          headerRight: () => (
            <TouchableOpacity
              onPress={() => setShowSettingsModal(true)}
              style={{ marginRight: 13 }}
            >
              <MaterialCommunityIcons name="nut" size={25} color="#18181B" />
            </TouchableOpacity>
          ),
        }}
      >
        <Stack.Screen
          name="generate"
          options={{ presentation: "transparentModal", headerShown: false }}
        />
      </Stack>

      <Modal visible={showResultModal} animationType="slide">
        <View style={{ flex: 1, backgroundColor: "#EEEEF2", paddingHorizontal: 20 }}>
          <TouchableOpacity
            onPress={() => {
              setShowResultModal(false);
              setGeneratedImageUri(null);
              resetGenerateModal();
            }}
            style={{
              position: "absolute",
              left: 20,
              top: insets.top,
              height: 56,
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <Feather name="x" size={30} color="#18181B" />
          </TouchableOpacity>

          <View style={{ paddingTop: insets.top + 80 }}>
            <Image
              source={{ uri: generatedImageUri }}
              style={{ width: "100%", height: 320, borderRadius: 15 }}
            />
          </View>

          <TouchableOpacity
            onPress={async () => {
              if (!generatedImageUri) return;
              const { status } = await MediaLibrary.requestPermissionsAsync();
              if (status !== "granted") return;

              let pureBase64 = generatedImageUri;
              if (generatedImageUri.includes(",")) {
                pureBase64 = generatedImageUri.split(",")[1];
              }

              const binaryString = atob(pureBase64);
              const len = binaryString.length;
              const bytes = new Uint8Array(len);
              for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
              }

              const file = new File(Paths.cache, "output.png");
              await file.write(bytes);

              await MediaLibrary.saveToLibraryAsync(file.uri);
            }}
            style={{
              marginTop: 30,
              width: "100%",
              height: 65,
              paddingHorizontal: 20,
              backgroundColor: "#18181B",
              borderRadius: 20,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#FFF", fontSize: 23, fontWeight: "700" }}>
              Save
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal visible={showSettingsModal} animationType="none" onRequestClose={closeSettings}>
        <Animated.View
          style={{
            flex: 1,
            backgroundColor: "#EEEEF2",
            transform: [{ translateX: settingsTranslateX }],
          }}
        >
          <View
            style={{
              height: 56 + insets.top,
              paddingTop: insets.top,
              backgroundColor: "#EEEEF2",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              onPress={closeSettings}
              style={{
                position: "absolute",
                left: 20,
                height: 56,
                bottom: 0,
                justifyContent: "center",
              }}
            >
              <Feather name="chevron-left" size={30} color="#18181B" />
            </TouchableOpacity>

            <Text style={{ fontSize: 20, fontWeight: "600", color: "#18181B" }}>
              Prank AI
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={{ width: "100%", paddingHorizontal: 17, marginTop: 20 }}>
              <View
                style={{
                  backgroundColor: "#FFF",
                  borderWidth: 1,
                  borderColor: "#D3D3D3",
                  borderRadius: 20,
                  paddingVertical: 25,
                  paddingHorizontal: 15,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: "600", marginBottom: 21 }}>ACCOUNT</Text>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 21 }}>
                  <Text style={{ fontSize: 14 }}>Email</Text>
                  <Text style={{ fontSize: 14, color: "#D3D3D3" }}>{userEmail}</Text>
                </View>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontSize: 14 }}>Credits</Text>
                  <Text style={{ fontSize: 14, color: "#D3D3D3" }}>{credits}</Text>
                </View>
              </View>
            </View>

            <View style={{ width: "100%", paddingHorizontal: 17, marginTop: 20 }}>
              <View
                style={{
                  backgroundColor: "#FFF",
                  borderWidth: 1,
                  borderColor: "#D3D3D3",
                  borderRadius: 20,
                  paddingVertical: 25,
                  paddingHorizontal: 15,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: "600", marginBottom: 25 }}>LEGAL</Text>
                <Text style={{ fontSize: 14, marginBottom: 25 }}>Privacy Policy</Text>
                <Text style={{ fontSize: 14 }}>Terms of Service</Text>
              </View>
            </View>

            <View style={{ width: "100%", paddingHorizontal: 17, marginTop: 20 }}>
              <View
                style={{
                  backgroundColor: "#FFF",
                  borderWidth: 1,
                  borderColor: "#D3D3D3",
                  borderRadius: 20,
                  paddingVertical: 25,
                  paddingHorizontal: 15,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: "600", marginBottom: 25 }}>SUPPORT</Text>
                <Text style={{ fontSize: 14, marginBottom: 25 }}>Contact Support</Text>
                <Text style={{ fontSize: 14, marginBottom: 25 }}>Subscription Info</Text>
                <Text style={{ fontSize: 14 }}>Restore Purchases</Text>
              </View>
            </View>

            <View style={{ width: "100%", paddingHorizontal: 17, marginTop: 20 }}>
              <View
                style={{
                  backgroundColor: "#FFF",
                  borderWidth: 1,
                  borderColor: "#D3D3D3",
                  borderRadius: 20,
                  paddingVertical: 25,
                  paddingHorizontal: 15,
                }}
              >
                <TouchableOpacity onPress={handleSignOut}>
                  <Text style={{ fontSize: 14, color: "#FF0000", marginBottom: 25 }}>Sign Out</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDeleteAccount}>
                  <Text style={{ fontSize: 14, color: "#FF0000" }}>Delete Account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </Modal>

      <Modal visible={showGenerate} animationType="slide" presentationStyle="fullScreen" onRequestClose={resetGenerateModal}>
        <View style={{ flex: 1, backgroundColor: "#EEEEF2" }}>
          {isGenerating && (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.6)",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 999,
              }}
            >
              <ActivityIndicator size="large" color="#FFF" />
            </View>
          )}

          <TouchableOpacity
            onPress={resetGenerateModal}
            disabled={isGenerating}
            style={{
              position: "absolute",
              left: 20,
              top: insets.top,
              height: 56,
              justifyContent: "center",
              zIndex: 20,
            }}
          >
            <Feather name="x" size={30} color="#18181B" />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 50, paddingBottom: 260 }}>
            {selectedImages.length > 0 && (
              <>
                <View style={{ paddingHorizontal: 20 }}>
                  <Image
                    source={{ uri: selectedImages[0].uri }}
                    style={{ width: "100%", height: 320, borderRadius: 15 }}
                  />
                </View>

                {selectedImages.length > 1 && (
                  <>
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color: "#18181B",
                        textAlign: "center",
                        marginTop: 20,
                      }}
                    >
                      Reference Images
                    </Text>

                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20, paddingHorizontal: 20 }}>
                      {[1, 2].map((i) => {
                        const img = selectedImages[i];
                        return (
                          <TouchableOpacity
                            key={i}
                            onPress={() => !img && !isGenerating && pickImage(1)}
                            style={{
                              width: (width - 60) / 2,
                              height: (width - 60) / 2,
                              borderRadius: 10,
                              backgroundColor: img ? "transparent" : "#FFF",
                              borderWidth: img ? 0 : 1,
                              borderColor: img ? "transparent" : "#D3D3D3",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            {img ? (
                              <Image
                                source={{ uri: img.uri }}
                                style={{ width: "100%", height: "100%", borderRadius: 10 }}
                              />
                            ) : (
                              <FontAwesome6 name="plus" size={21} color="#D3D3D3" />
                            )}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </>
                )}
              </>
            )}
          </ScrollView>

          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom, backgroundColor: "#EEEEF2" }}>
              <TextInput
                ref={promptInputRef}
                value={prompt}
                onChangeText={setPrompt}
                editable={!isGenerating}
                placeholder="Describe what you want to edit..."
                placeholderTextColor="#6B6B6B"
                multiline
                textAlignVertical="top"
                style={{
                  width: "100%",
                  height: 110,
                  borderWidth: 3,
                  borderColor: "#FA9700",
                  borderRadius: 20,
                  backgroundColor: "#FFF",
                  padding: 14,
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#6B6B6B",
                  marginBottom: 12,
                }}
              />

              <TouchableOpacity activeOpacity={0.9} onPress={handleCreate} disabled={isGenerating} style={{ opacity: isGenerating ? 0.5 : 1 }}>
                <LinearGradient
                  colors={["#FA9700", "#FFB650"]}
                  style={{ height: 55, borderRadius: 30, flexDirection: "row", justifyContent: "center", alignItems: "center" }}
                >
                  <Text style={{ fontSize: 30, fontWeight: "700", color: "#FFF" }}>
                    {isGenerating ? "Generating..." : "Create"}
                  </Text>
                  {!isGenerating && <Octicons name="sparkles-fill" size={20} color="#FFF" style={{ marginLeft: 8 }} />}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal
        visible={showProModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowProModal(false)}
      >
        <View
          style={{
            flex: 1,
            width: "100%",
            height: "100%",
            backgroundColor: "#000",
          }}
        >
          <Video
            source={require("../../assets/images/back.mp4")}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            resizeMode="cover"
            shouldPlay
            isLooping
            isMuted
          />

          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.75)",
            }}
          />

          <TouchableOpacity
            onPress={() => setShowProModal(false)}
            style={{
              position: "absolute",
              top: insets.top + 10,
              left: 20,
              zIndex: 10,
            }}
          >
            <Feather name="x" size={10} color="#FFFFFF" />
          </TouchableOpacity>

          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 23,
            }}
          >
            <Text
              style={{
                color: "#FFF",
                fontSize: 30,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {selectedPlan === "yearly" && "Try PrankAI for free for 3 days.\n"}
              Edit your photos humourosly.
              {"\n"}Cancel anytime.
            </Text>

            <View style={{ marginTop: 30, width: "100%" }}>
              <TouchableOpacity
                onPress={() => setSelectedPlan("yearly")}
                style={{
                  width: "100%",
                  height: 90,
                  borderRadius: 15,
                  borderWidth: 3,
                  borderColor: selectedPlan === "yearly" ? "#FA9700" : "#808080",
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 20,
                  marginBottom: 10,
                }}
              >
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 25,
                    borderWidth: 3,
                    borderColor: selectedPlan === "yearly" ? "#FA9700" : "#808080",
                    backgroundColor: selectedPlan === "yearly" ? "#FA9700" : "transparent",
                    marginRight: 15,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {selectedPlan === "yearly" && (
                    <Feather name="check" size={20} color="#FFF" />
                  )}
                </View>

                <Text
                  style={{
                    color: selectedPlan === "yearly" ? "#FFF" : "#D3D3D3",
                    fontSize: 20,
                    fontWeight: "500",
                  }}
                >
                  Yearly
                </Text>

                <View
                  style={{
                    marginLeft: "auto",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: selectedPlan === "yearly" ? "#FFF" : "#D3D3D3",
                      fontSize: 20,
                      fontWeight: "500",
                    }}
                  >
                    £49.00 / yr
                  </Text>

                  <View
                    style={{
                      backgroundColor: "#FA9700",
                      borderRadius: 3,
                      paddingHorizontal: 5,
                      marginLeft: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFF",
                        fontSize: 20,
                        fontWeight: "600",
                      }}
                    >
                      SAVE 59%
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setSelectedPlan("monthly")}
                style={{
                  width: "100%",
                  height: 90,
                  borderRadius: 15,
                  borderWidth: 3,
                  borderColor: selectedPlan === "monthly" ? "#FA9700" : "#808080",
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 20,
                }}
              >
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 25,
                    borderWidth: 3,
                    borderColor: selectedPlan === "monthly" ? "#FA9700" : "#808080",
                    backgroundColor: selectedPlan === "monthly" ? "#FA9700" : "transparent",
                    marginRight: 15,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {selectedPlan === "monthly" && (
                    <Feather name="check" size={20} color="#FFF" />
                  )}
                </View>

                <Text
                  style={{
                    color: selectedPlan === "monthly" ? "#FFF" : "#D3D3D3",
                    fontSize: 20,
                    fontWeight: "500",
                  }}
                >
                  Monthly
                </Text>

                <Text
                  style={{
                    color: selectedPlan === "monthly" ? "#FFF" : "#D3D3D3",
                    fontSize: 20,
                    fontWeight: "500",
                    marginLeft: "auto",
                  }}
                >
                  £9.99 / mo
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={{
                width: "87%",
                height: 65,
                backgroundColor: "#FA9700",
                borderRadius: 999,
                justifyContent: "center",
                alignItems: "center",
                marginTop: 30,
              }}
              onPress={() => handlePurchase(selectedPlan)}
            >
              <Text style={{ color: "#FFF", fontSize: 25, fontWeight: "600" }}>
                {selectedPlan === "yearly" ? "Start 3-day trial" : "Subscribe"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={{ marginTop: 30 }} onPress={handleRestore}>
              <Text style={{ color: "#FA9700", fontSize: 20, fontWeight: "600" }}>
                Restore purchases
              </Text>
            </TouchableOpacity>

            <Text
              style={{
                color: "#D3D3D3",
                fontSize: 20,
                fontWeight: "500",
                textAlign: "center",
                marginTop: 30,
                paddingHorizontal: 30,
              }}
            >
              {selectedPlan === "yearly"
                ? "Free trial for 3 days, then £49.00 yearly.\nIncludes 2400 credits."
                : "£9.99 monthly.\nIncludes 200 credits per month."}
            </Text>
          </View>
        </View>
      </Modal>

      <View
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          height: navHeight,
          backgroundColor: "transparent",
          justifyContent: "center",
          zIndex: 9999,
          elevation: 9999,
          pointerEvents: "box-none",
        }}
      >
        <TouchableOpacity
          onPress={handleCenterPress}
          activeOpacity={0.8}
          style={{
            width: CIRCLE_SIZE,
            height: CIRCLE_SIZE,
            borderRadius: CIRCLE_SIZE / 2,
            backgroundColor: "#FA9700",
            justifyContent: "center",
            alignItems: "center",
            position: "absolute",
            left: width / 2 - CIRCLE_SIZE / 2,
            top: navHeight / 2 - CIRCLE_SIZE / 2,
            zIndex: 10000,
            elevation: 10000,
          }}
        >
          {showClose ? <Feather name="x" size={26} color="#FFF" /> : <Text style={{ fontSize: 38 }}>🤪</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}