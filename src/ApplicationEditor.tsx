import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Application, statuses, validateApplication } from "./model";
import { Button, Field, Icon } from "./components";
import { st } from "./styles";
import { colors as c } from "./theme";
export function ApplicationEditor({
  application,
  onClose,
  onSave,
  onDelete,
}: {
  application: Application;
  onClose: () => void;
  onSave: (a: Application) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState({ ...application });
  const [score, setScore] = useState(
    application.score === null ? "" : String(application.score),
  );
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const submitted = useRef(false);
  const update = (key: keyof Application, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setError("");
  };
  const submit = () => {
    if (submitted.current) return;
    const next = {
      ...draft,
      company: draft.company.trim(),
      title: draft.title.trim(),
      link: draft.link.trim(),
      date: draft.date.trim(),
      score: score.trim() === "" ? null : Number(score),
    };
    const issue = validateApplication(next);
    if (issue) setError(issue);
    else {
      submitted.current = true;
      onSave(next);
    }
  };
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={st.modalOverlay}
      >
        <SafeAreaView style={st.modalCard}>
          <View style={st.modalHeader}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={st.eyebrow}>YOUR CAREER PIPELINE</Text>
              <Text style={st.sectionTitle}>
                {draft.id ? "Application details" : "Save an opportunity"}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close application editor"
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
            <Field
              label="Company *"
              value={draft.company}
              placeholder="e.g. Linear"
              onChangeText={(v) => update("company", v)}
            />
            <Field
              label="Job title *"
              value={draft.title}
              placeholder="e.g. Product Designer"
              onChangeText={(v) => update("title", v)}
            />
            <Field
              label="Location"
              value={draft.location}
              placeholder="e.g. Remote"
              onChangeText={(v) => update("location", v)}
            />
            <Field
              label="Application / saved date *"
              value={draft.date}
              placeholder="YYYY-MM-DD"
              onChangeText={(v) => update("date", v)}
            />
            <Field
              label="Job link"
              value={draft.link}
              placeholder="https://company.com/careers/role"
              autoCapitalize="none"
              keyboardType="url"
              onChangeText={(v) => update("link", v)}
            />
            {/^https?:\/\//.test(draft.link) && (
              <Button
                title="Open job listing"
                secondary
                icon="external-link"
                onPress={() => {
                  void Linking.openURL(draft.link).catch(() =>
                    setError("Unable to open this link. Check the URL."),
                  );
                }}
              />
            )}
            <Field
              label="Resume match score (0–100, optional)"
              value={score}
              keyboardType="decimal-pad"
              placeholder="e.g. 84"
              onChangeText={(value) => {
                setScore(value);
                setError("");
              }}
            />
            <View style={{ gap: 10 }}>
              <Text style={st.smallStrong}>Application status</Text>
              <View style={st.statusOptions}>
                {statuses.map((status) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: draft.status === status }}
                    key={status}
                    onPress={() => update("status", status)}
                    style={[
                      st.statusOption,
                      draft.status === status && {
                        borderColor: c.primary,
                        backgroundColor: c.soft,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        st.smallText,
                        draft.status === status && {
                          color: c.primary,
                          fontWeight: "700",
                        },
                      ]}
                    >
                      {status}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Field
              label="Notes"
              multiline
              value={draft.notes}
              placeholder="Next steps, contacts, interview preparation…"
              onChangeText={(v) => update("notes", v)}
            />
            {error !== "" && (
              <Text accessibilityRole="alert" style={st.error}>
                {error}
              </Text>
            )}
            <Button
              title={draft.id ? "Save changes" : "Save application"}
              icon="check"
              onPress={submit}
            />
            <Button title="Cancel" secondary onPress={onClose} />
            {!!draft.id &&
              (confirmDelete ? (
                <View style={{ gap: 12 }}>
                  <Text style={st.error}>
                    Delete this application from this device?
                  </Text>
                  <Button title="Yes, delete application" onPress={onDelete} />
                  <Button
                    title="Keep application"
                    secondary
                    onPress={() => setConfirmDelete(false)}
                  />
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmDelete(true)}
                  style={{ padding: 14, alignItems: "center" }}
                >
                  <Text style={{ color: "#C53B46", fontSize: 13 }}>
                    Delete application
                  </Text>
                </Pressable>
              ))}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
