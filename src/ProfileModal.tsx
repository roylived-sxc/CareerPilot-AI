import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Icon } from "./components";
import { colors as c } from "./theme";
import { st } from "./styles";
import { UserProfile } from "./auth/types";
import { logout } from "./auth/authStorage";

export function ProfileModal({
  visible,
  user,
  onClose,
  onLogout,
}: {
  visible: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onLogout: () => void;
}) {
  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    onClose();
    onLogout();
  };

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recent";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={st.modalOverlay}>
        <View style={[st.modalCard, { maxWidth: 460 }]}>
          {/* Header */}
          <View style={st.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={st.eyebrow}>USER ACCOUNT</Text>
              <Text style={st.sectionTitle}>Profile & Session</Text>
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

          {/* Body */}
          <ScrollView contentContainerStyle={{ padding: 24, gap: 18 }}>
            {/* User Identity Card */}
            <Card style={s.userCard}>
              <View style={s.avatarBig}>
                <Text style={s.avatarBigText}>{user.initials || "CP"}</Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.userName}>{user.name}</Text>
                <Text style={s.userEmail}>{user.email}</Text>
                <View style={s.badgeRow}>
                  <View
                    style={[
                      s.statusBadge,
                      user.isGuest
                        ? { backgroundColor: "#FEF3C7" }
                        : { backgroundColor: "#DCFCE7" },
                    ]}
                  >
                    <Icon
                      name={user.isGuest ? "compass" : "check-circle"}
                      size={12}
                      color={user.isGuest ? "#B45309" : "#15803D"}
                    />
                    <Text
                      style={[
                        s.badgeText,
                        user.isGuest ? { color: "#B45309" } : { color: "#15803D" },
                      ]}
                    >
                      {user.isGuest ? "Guest Session" : "Signed In"}
                    </Text>
                  </View>
                  <Text style={s.dateText}>Since {formattedDate}</Text>
                </View>
              </View>
            </Card>

            {/* Quick Details */}
            <View style={s.infoBox}>
              <View style={s.infoRow}>
                <Icon name="shield" size={16} color={c.primary} />
                <Text style={s.infoLabel}>Authentication</Text>
                <Text style={s.infoVal}>Local Device Storage</Text>
              </View>
              <View style={s.infoRow}>
                <Icon name="cpu" size={16} color={c.primary} />
                <Text style={s.infoLabel}>AI Model</Text>
                <Text style={s.infoVal}>Gemini 3.8 Flash</Text>
              </View>
            </View>

            {/* Log Out Button */}
            <Button
              title="Log Out / Switch Account"
              icon="log-out"
              secondary
              onPress={() => void handleLogout()}
            />

            <Button title="Close" onPress={onClose} />
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
  },
  avatarBig: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: c.navy,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#93C5FD",
  },
  avatarBigText: {
    color: c.white,
    fontSize: 18,
    fontWeight: "800",
  },
  userName: {
    fontSize: 16,
    fontWeight: "800",
    color: c.ink,
  },
  userEmail: {
    fontSize: 12,
    color: "#64748B",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  dateText: {
    fontSize: 11,
    color: "#94A3B8",
  },
  infoBox: {
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoLabel: {
    fontSize: 12,
    color: "#64748B",
    flex: 1,
  },
  infoVal: {
    fontSize: 12,
    fontWeight: "600",
    color: c.ink,
  },
});
