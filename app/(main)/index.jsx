import { useRouter } from "expo-router";
import { Image, ScrollView, Text, View } from "react-native";

export default function Index() {
  const router = useRouter();

  const cardStyle = {
    width: 160,
    height: 235,
    borderRadius: 12,
    marginRight: 13,
    overflow: "hidden",
  };

  const imgStyle = {
    width: "100%",
    height: "100%",
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={{ flex: 1, backgroundColor: "#EEEEF2" }}
      contentContainerStyle={{ paddingBottom: 50 }}
    >
      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>
          Strangers 😈
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/strangers/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/strangers/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/strangers/c.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/strangers/d.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/strangers/e.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/strangers/f.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Vandalise 🚫</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/vandalise/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/vandalise/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/vandalise/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Luxury 🤑💸</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/luxury/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/luxury/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/luxury/c.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/luxury/d.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/luxury/e.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Celebrities 🤩</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/celebrities/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/celebrities/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/celebrities/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Animals 🐾</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/animals/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/animals/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/animals/c.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/animals/d.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Gaming 🎮</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gaming/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gaming/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gaming/c.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gaming/d.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gaming/e.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gaming/f.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gaming/g.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Environment 🌍</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/environment/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/environment/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/environment/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Wheather 🌦️</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/weather/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/weather/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/weather/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Characters 🎭</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/characters/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/characters/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/characters/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Movies 🎬</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/movies/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/movies/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/movies/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Legoify 🗂️</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/legoify/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/legoify/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/legoify/c.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/legoify/d.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Gender Swap 🚺</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gender/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/gender/b.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Food 🍔</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/food/a.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Injury 🩸</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/injury/a.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Object Warp ✨</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/objects/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/objects/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/objects/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Pee Time 👅</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/peetime/mark.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 10, paddingHorizontal: 23 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Body Pranks 👁️👄👁️</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23, marginTop: 10 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/bodypranks/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/bodypranks/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/bodypranks/c.jpeg")} /></View>
      </ScrollView>

      <View style={{ marginTop: 20, paddingHorizontal: 23, marginBottom: 10 }}>
        <Text style={{ color: "#18181B", fontSize: 18, fontWeight: "600" }}>Fashion 👔</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 23 }}>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/fashion/a.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/fashion/b.jpeg")} /></View>
        <View style={cardStyle}><Image style={imgStyle} source={require("../../assets/images/fashion/c.jpeg")} /></View>
      </ScrollView>
    </ScrollView>
  );
}
