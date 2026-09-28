import React from "react";
import { Pressable, Text, View } from "react-native";
import { Application } from "./model";
import { Badge, Icon, IconName } from "./components";
import { st } from "./styles";
import { colors as c } from "./theme";
export function PageHeading({
  eyebrow,
  title,
  subtitle,
  compact,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  compact?: boolean;
}) {
  return (
    <View
      style={{
        gap: 9,
        marginBottom: compact ? 0 : 28,
        maxWidth: "100%",
        flexShrink: 1,
      }}
    >
      <Text style={st.eyebrow}>{eyebrow}</Text>
      <Text style={st.title}>{title}</Text>
      <Text style={st.body}>{subtitle}</Text>
    </View>
  );
}
export function CompanyMark({ name }: { name: string }) {
  const palette: Record<string, string> = {
    Linear: "#5B57C9",
    Notion: "#242725",
    Spotify: "#E2ECFF",
    Figma: "#F9EAE5",
    Airbnb: "#FFE9E8",
    Stripe: "#EDE9FF",
  };
  return (
    <View
      style={[st.companyMark, { backgroundColor: palette[name] ?? "#E8F0FC" }]}
    >
      <Text
        style={{
          fontSize: 20,
          fontWeight: "800",
          color: ["Linear", "Notion"].includes(name) ? "#FFF" : c.ink,
        }}
      >
        {name.slice(0, 1).toUpperCase()}
      </Text>
    </View>
  );
}
export function JobRow({
  app,
  onPress,
  last,
}: {
  app: Application;
  onPress: () => void;
  last: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${app.title} at ${app.company}, ${app.status}`}
      onPress={onPress}
      style={[
        st.jobRow,
        !last && { borderBottomColor: c.line, borderBottomWidth: 1 },
      ]}
    >
      <CompanyMark name={app.company} />
      <View style={{ flex: 1, gap: 7 }}>
        <Text style={st.quickTitle}>{app.title}</Text>
        <Text style={st.footnote}>
          {app.company} · {app.location}
        </Text>
        <View style={st.inline}>
          <Icon name="calendar" size={12} color={c.muted} />
          <Text style={st.footnote}>{app.date}</Text>
        </View>
      </View>
      <View style={{ alignItems: "flex-end", gap: 8 }}>
        <Badge status={app.status} />
        <Text style={st.footnote}>
          {app.score === null ? "No match yet" : `${app.score}% match`}
        </Text>
      </View>
    </Pressable>
  );
}
export function ResultList({
  title,
  icon,
  items,
  warning,
}: {
  title: string;
  icon: IconName;
  items: (string | { label: string; evidence?: string })[];
  warning?: boolean;
}) {
  return (
    <View style={{ gap: 13 }}>
      <Text style={st.quickTitle}>{title}</Text>
      {items.map((item, index) => {
        const isObj = typeof item === "object";
        const label = isObj ? item.label : item;
        const evidence = isObj ? item.evidence : undefined;
        return (
          <View key={label + index} style={{ flexDirection: "row", gap: 10 }}>
            <Icon
              name={icon}
              size={16}
              color={
                warning
                  ? c.orange
                  : icon === "check-circle"
                    ? c.success
                    : c.primary
              }
            />
            <View style={{ flex: 1, gap: 3, marginTop: -3 }}>
              <Text style={[st.body, { fontSize: 13, color: c.ink }]}>
                {label}
              </Text>
              {evidence ? (
                <Text
                  style={[st.footnote, { fontStyle: "italic", color: c.muted }]}
                >
                  Evidence: “{evidence}”
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
