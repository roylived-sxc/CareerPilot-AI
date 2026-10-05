/**
 * Cover Letter Modal
 *
 * Generates a professional cover letter from the user's resume + job description.
 * Shown from the Match screen after running a match.
 */

import React, { useState } from "react";
import {
  ActivityIndicator,
  Clipboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Resume } from "./model";
import { Button, Card, DemoBanner, DemoNote, Icon } from "./components";
import { st } from "./styles";
import { colors as c } from "./theme";
import { generateCoverLetter } from "./cover/generator";
import { isDemoMode } from "./ai/gemini";

export function CoverLetterModal({
  visible,
  onClose,
  resume,
  jd,
  company,
  role,
}: {
  visible: boolean;
  onClose: () => void;
  resume: Resume | null;
  jd: string;
  company: string;
  role: string;
}) {
  const [loading, setLoading] = useState(false);
  const [letter, setLetter] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [editCompany, setEditCompany] = useState(company);
  const [editRole, setEditRole] = useState(role);
  const [isDemo, setIsDemo] = useState(false);

  const generate = async () => {
    if (!resume?.text) {
      setError("No resume text available. Analyze your resume first.");
      return;
    }
    setError("");
    setLoading(true);
    setLetter("");
    const demo = await isDemoMode();
    setIsDemo(demo);
    const result = await generateCoverLetter(
      resume.text,
      jd,
      editCompany || company,
      editRole || role,
    );
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
    } else {
      setLetter(result.letter);
    }
  };

  const copyToClipboard = () => {
    if (Platform.OS === "web") {
      void navigator.clipboard?.writeText(letter).catch(() => {});
    } else {
      Clipboard.setString(letter);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={st.modalOverlay}>
        <View style={st.modalCard}>
          <View style={st.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={st.eyebrow}>AI GENERATED</Text>
              <Text style={st.sectionTitle}>Cover Letter</Text>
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

          <ScrollView
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 24, gap: 18 }}
          >
            <Card style={{ gap: 12 }}>
              <Text style={st.quickTitle}>Confirm details</Text>
              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: c.ink }}>
                  Company
                </Text>
                <TextInput
                  accessibilityLabel="Company name"
                  value={editCompany}
                  onChangeText={setEditCompany}
                  placeholder="e.g. Linear"
                  placeholderTextColor="#8293AD"
                  style={[
                    st.jdInput,
                    { minHeight: 0, paddingVertical: 12, maxHeight: 50 },
                  ]}
                />
              </View>
              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: c.ink }}>
                  Role
                </Text>
                <TextInput
                  accessibilityLabel="Job role"
                  value={editRole}
                  onChangeText={setEditRole}
                  placeholder="e.g. Product Designer"
                  placeholderTextColor="#8293AD"
                  style={[
                    st.jdInput,
                    { minHeight: 0, paddingVertical: 12, maxHeight: 50 },
                  ]}
                />
              </View>
            </Card>

            {!!error && (
              <Text accessibilityRole="alert" style={st.error}>
                {error}
              </Text>
            )}

            <Button
              title={loading ? "Generating…" : letter ? "Regenerate" : "Generate Cover Letter"}
              icon="edit-3"
              disabled={loading}
              onPress={() => void generate()}
            />

            {loading && (
              <Card style={{ alignItems: "center", padding: 32, gap: 12 }}>
                <ActivityIndicator color={c.primary} size="large" />
                <Text style={st.body}>Writing your cover letter…</Text>
              </Card>
            )}

            {!!letter && !loading && (
              <>
                {isDemo && <DemoBanner />}
                <Card style={{ gap: 14 }}>
                <View style={st.rowBetween}>
                  <Text style={st.quickTitle}>Your Cover Letter</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={copyToClipboard}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      backgroundColor: copied ? "#E5F5ED" : c.soft,
                      borderRadius: 8,
                    }}
                  >
                    <Icon
                      name={copied ? "check" : "copy"}
                      size={14}
                      color={copied ? c.success : c.primary}
                    />
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: copied ? c.success : c.primary,
                      }}
                    >
                      {copied ? "Copied!" : "Copy"}
                    </Text>
                  </Pressable>
                </View>
                <TextInput
                  accessibilityLabel="Generated cover letter"
                  multiline
                  value={letter}
                  onChangeText={setLetter}
                  textAlignVertical="top"
                  style={[
                    st.jdInput,
                    { minHeight: 300, fontSize: 13, lineHeight: 21 },
                  ]}
                />
                <Text style={st.footnote}>
                  You can edit the letter above before copying. Always review
                  AI-generated content for accuracy.
                </Text>
              </Card>
              </>
            )}

            <DemoNote text="Cover letter is generated by Gemini AI using your resume and the job description. Data is sent to Google's API." />
            <Button title="Close" secondary onPress={onClose} />
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
