import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useTheme } from "../../utils/theme";

const K_TOKEN = "auth:token";
const K_PROFILE = "user:profile";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const router = useRouter();
  const t = useTheme();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = await AsyncStorage.getItem(K_TOKEN);
        if (!token) {
          router.replace("/auth/login");
          return;
        }

        const savedProfile = await AsyncStorage.getItem(K_PROFILE);
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile);
          setUser(parsed);
          setName(parsed.name || "");
          setAvatar(parsed.avatar || null);
          setBio(parsed.bio || "");
          setEmail(parsed.email || "");
        } else {
          const defaultProfile = {
            name: "Traveler",
            avatar: null,
            bio: "Adventure awaits 🌍",
            email: "traveler@email.com",
            joined: new Date().toLocaleDateString(),
            trips: 0,
            favorites: 0,
          };
          await AsyncStorage.setItem(K_PROFILE, JSON.stringify(defaultProfile));
          setUser(defaultProfile);
        }
      } catch (e) {
        console.log("Profile load error:", e);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const pickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied", "We need permission to select an image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setAvatar(uri);
    }
  };

  const saveProfile = async () => {
    const updated = { name, avatar, bio, email, joined: user.joined || new Date().toLocaleDateString(), trips: user.trips || 0, favorites: user.favorites || 0 };
    await AsyncStorage.setItem(K_PROFILE, JSON.stringify(updated));
    setUser(updated);
    setEditing(false);
    Alert.alert("Saved!", "Your profile has been updated.");
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace("/auth/login");
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: t.bg }]}>
        <ActivityIndicator size="large" color={t.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: t.bg }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: t.text }]}>My Profile</Text>

      {/* Avatar */}
      <Pressable onPress={pickAvatar}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatarPlaceholder, { borderColor: t.border }]}>
            <Text style={{ color: t.text }}>Tap to add photo</Text>
          </View>
        )}
      </Pressable>

      {/* User Info */}
      {editing ? (
        <>
          <TextInput
            style={[styles.input, { color: t.text, borderColor: t.border }]}
            placeholder="Your name"
            placeholderTextColor={t.text + "66"}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={[styles.input, { color: t.text, borderColor: t.border }]}
            placeholder="Your email"
            placeholderTextColor={t.text + "66"}
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={[styles.textArea, { color: t.text, borderColor: t.border }]}
            placeholder="Your bio"
            placeholderTextColor={t.text + "66"}
            value={bio}
            onChangeText={setBio}
            multiline
          />
          <Pressable
            onPress={saveProfile}
            style={[styles.button, { backgroundColor: t.primary }]}
          >
            <Text style={[styles.buttonText, { color: t.onPrimary }]}>Save</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={[styles.name, { color: t.text }]}>{user?.name}</Text>
          <Text style={[styles.email, { color: t.text + "99" }]}>{user?.email}</Text>
          <Text style={[styles.bio, { color: t.text + "cc" }]}>{user?.bio}</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: t.text }]}>{user?.trips || 0}</Text>
              <Text style={[styles.statLabel, { color: t.text + "99" }]}>Trips</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: t.text }]}>{user?.favorites || 0}</Text>
              <Text style={[styles.statLabel, { color: t.text + "99" }]}>Favorites</Text>
            </View>
          </View>

          <Pressable
            onPress={() => setEditing(true)}
            style={[styles.button, { backgroundColor: t.primary, marginTop: 15 }]}
          >
            <Text style={[styles.buttonText, { color: t.onPrimary }]}>Edit Profile</Text>
          </Pressable>
        </>
      )}

      {/* Logout */}
      <Pressable
        onPress={handleLogout}
        style={[styles.button, { backgroundColor: "#ff3b30", marginTop: 25 }]}
      >
        <Text style={[styles.buttonText, { color: "#fff" }]}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 30,
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 26, fontWeight: "700", marginBottom: 20 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  name: { fontSize: 22, fontWeight: "600", marginTop: 10 },
  email: { fontSize: 16, marginBottom: 8 },
  bio: { fontSize: 15, textAlign: "center", marginBottom: 15, paddingHorizontal: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    width: "80%",
    padding: 10,
    marginBottom: 12,
    textAlign: "center",
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    width: "80%",
    padding: 10,
    height: 80,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "80%",
    marginTop: 15,
  },
  statBox: { alignItems: "center" },
  statNumber: { fontSize: 20, fontWeight: "700" },
  statLabel: { fontSize: 14 },
  button: {
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    width: "60%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  buttonText: { fontWeight: "600", fontSize: 16 },
});
