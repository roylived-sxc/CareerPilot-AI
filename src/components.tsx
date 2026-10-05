import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  TextInputProps,
  ViewStyle,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors as c } from "./theme";
import { Status } from "./model";
export type IconName = React.ComponentProps<typeof Feather>["name"];
export function Icon({
  name,
  size = 20,
  color = c.ink,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <Feather name={name} size={size} color={color} />;
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function Button({
  title,
  onPress,
  icon,
  secondary,
  disabled,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
      ]}
    >
      {icon && (
        <Icon name={icon} size={17} color={secondary ? c.primary : c.white} />
      )}
      <Text style={[s.buttonText, secondary && { color: c.primary }]}>
        {title}
      </Text>
    </Pressable>
  );
}
export function Badge({ status }: { status: Status }) {
  const palette: Record<Status, [string, string]> = {
    Saved: ["#EDF2F9", "#526781"],
    Applied: ["#EAF0FF", "#255CD0"],
    Assessment: ["#FFF3DE", "#AC7A27"],
    Interview: ["#E5EEFF", "#224DA3"],
    Offer: ["#E6F4E7", "#3F8050"],
    Rejected: ["#FDEBED", "#BB3545"],
    Withdrawn: ["#EDF1F5", "#637086"],
  };
  return (
    <View style={[s.badge, { backgroundColor: palette[status][0] }]}>
      <View
        style={{
          width: 5,
          height: 5,
          borderRadius: 3,
          backgroundColor: palette[status][1],
        }}
      />
      <Text
        style={{ fontSize: 11, fontWeight: "600", color: palette[status][1] }}
      >
        {status}
      </Text>
    </View>
  );
}
export function Section({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>{title}</Text>
      {action && (
        <Pressable accessibilityRole="button" onPress={onPress} style={s.link}>
          <Text style={s.linkText}>{action}</Text>
          <Icon name="arrow-up-right" size={15} color={c.primary} />
        </Pressable>
      )}
    </View>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#8494AA"
        {...props}
        style={[
          s.input,
          props.multiline && { minHeight: 100, textAlignVertical: "top" },
          props.style,
        ]}
      />
    </View>
  );
}
export function DemoNote({
  text = "Demo preview · Illustrative results, not an AI assessment.",
}: {
  text?: string;
}) {
  return (
    <View style={s.demo}>
      <Icon name="info" size={14} color={c.muted} />
      <Text style={s.demoText}>{text}</Text>
    </View>
  );
}
export function DemoBanner() {
  return (
    <View
      style={{
        backgroundColor: "#FFF3CD",
        borderWidth: 1,
        borderColor: "#F0C040",
        borderRadius: 12,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      <Feather name="eye" size={16} color="#92650A" />
      <View style={{ flex: 1, gap: 3 }}>
        <Text
          style={{ fontSize: 12, fontWeight: "700", color: "#92650A" }}
        >
          DEMO MODE — Sample Output
        </Text>
        <Text style={{ fontSize: 11, color: "#92650A", lineHeight: 16 }}>
          No API key configured. This is pre-written example content showing
          what the AI feature looks like. Add a Gemini key in AI Settings to
          generate real results.
        </Text>
      </View>
    </View>
  );
}
export const s = StyleSheet.create({
  card: {
    shadowColor: "#153365",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 1,
    backgroundColor: c.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.line,
    padding: 22,
    gap: 16,
  },
  button: {
    backgroundColor: c.primary,
    minHeight: 48,
    paddingHorizontal: 19,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  secondary: {
    backgroundColor: c.soft,
    borderWidth: 1,
    borderColor: "#D2E1F8",
  },
  buttonText: {
    color: c.white,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
    textAlign: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
    alignSelf: "flex-start",
  },
  section: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 15,
  },
  sectionTitle: {
    flexShrink: 1,
    color: c.ink,
    fontSize: 19,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  link: { flexDirection: "row", alignItems: "center", gap: 5, minHeight: 40 },
  linkText: { fontSize: 12, color: c.primary, fontWeight: "600" },
  label: { fontSize: 12, color: c.ink, fontWeight: "600" },
  input: {
    backgroundColor: "#F8FAFF",
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    lineHeight: 22,
    color: c.ink,
  },
  demo: { flexDirection: "row", alignItems: "center", gap: 7 },
  demoText: { color: c.muted, fontSize: 11, lineHeight: 17, flex: 1 },
});
