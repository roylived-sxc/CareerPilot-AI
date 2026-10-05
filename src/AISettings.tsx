/**
 * AI Settings screen component
 *
 * Lets users configure their Gemini API key at runtime (stored in AsyncStorage).
 * Falls back to the env-var key if no user key is set.
 */

import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, DemoNote, Icon } from "./components";
import { st } from "./styles";
import { colors as c } from "./theme";

const AI_KEY_STORAGE = "careerpilot:gemini_key";

export async function getStoredApiKey(): Promise<string> {
  try {
    return (await AsyncStorage.getItem(AI_KEY_STORAGE)) ?? "";
  } catch {
    return "";
  }
}

export async function saveApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(AI_KEY_STORAGE, key.trim());
}

export function AISettingsModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) return;
    let active = true;
    getStoredApiKey()
      .then((storedKey) => {
        if (active) setKey(storedKey);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [visible]);

  const handleSave = async () => {
    setError("");
    try {
      await saveApiKey(key);
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 900);
    } catch {
      setError("The API key could not be saved. Check device storage and try again.");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={st.modalOverlay}>
        <View style={st.modalCard}>
          <View style={st.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={st.eyebrow}>AI FEATURES</Text>
              <Text style={st.sectionTitle}>Gemini API Key</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={st.closeButton}
            >
              <Icon name="x" />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 24, gap: 18 }}>
            <Card>
              <Icon name="zap" color={c.primary} />
              <Text style={st.quickTitle}>Unlock AI features</Text>
              <Text style={st.body}>
                AI-powered bullet rewrites, cover letters, interview coaching
                and career advice require a free Gemini API key.
              </Text>
              <Pressable
                onPress={() =>
                  Linking.openURL(
                    "https://aistudio.google.com/app/apikey",
                  ).catch(() => {})
                }
                accessibilityRole="link"
              >
                <Text style={[st.body, { color: c.primary, fontWeight: "600" }]}>
                  Get a free key at aistudio.google.com →
                </Text>
              </Pressable>
            </Card>

            {loading ? (
              <ActivityIndicator color={c.primary} />
            ) : (
              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 12, color: c.ink, fontWeight: "600" }}>
                  Your Gemini API Key
                </Text>
                <TextInput
                  accessibilityLabel="Gemini API key"
                  value={key}
                  onChangeText={setKey}
                  placeholder="AIzaSy..."
                  placeholderTextColor="#8293AD"
                  secureTextEntry={Platform.OS !== "web"}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[
                    st.jdInput,
                    { minHeight: 0, paddingVertical: 14, maxHeight: 55 },
                  ]}
                />
              </View>
            )}
            {!!error && (
              <Text accessibilityRole="alert" style={st.error}>
                {error}
              </Text>
            )}

            <Button
              title={saved ? "Saved ✓" : "Save API Key"}
              icon="check"
              onPress={() => void handleSave()}
              disabled={loading || saved}
            />
            <Button title="Close" secondary onPress={onClose} />
            <DemoNote text="Your API key is stored locally on this device only. It is sent directly to the Gemini API — never to our servers." />
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
