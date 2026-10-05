import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Application, statistics } from "./model";
import { Button, Card, Icon, Section } from "./components";
import { JobRow, PageHeading } from "./shared";
import { st } from "./styles";
import { colors as c } from "./theme";
import { AISettingsModal } from "./AISettings";
export function HomeScreen({
  wide,
  applications,
  go,
  edit,
  add,
  userName,
}: {
  wide: boolean;
  applications: Application[];
  go: (tab: "Resume" | "Match" | "Applications") => void;
  edit: (app: Application) => void;
  add: () => void;
  userName?: string;
}) {
  const [showAISettings, setShowAISettings] = useState(false);
  const stats = statistics(applications);
  const hour = new Date().getHours();
  const firstName = userName ? `, ${userName.split(" ")[0]}` : "";
  const greeting =
    (hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening") + (firstName ? `${firstName}!` : "!");
  const recent = [...applications]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  return (
    <>
      <AISettingsModal
        visible={showAISettings}
        onClose={() => setShowAISettings(false)}
      />
      {wide && (
        <View style={st.pageHeading}>
          <PageHeading
            compact
            eyebrow="YOUR CAREER, IN FOCUS"
            title="Your next chapter starts here."
            subtitle="A clearer plan for your next career move."
          />
          {wide && (
            <Text style={st.footnote}>
              {new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </Text>
          )}
        </View>
      )}
      <View style={[st.hero, !wide && { padding: 25 }]}>
        <View style={{ flex: 1, gap: 14 }}>
          <View style={st.heroLabel}>
            <Icon name="sun" size={17} color={c.accent} />
            <Text style={st.heroLabelText}>A LITTLE PROGRESS, EVERY DAY</Text>
          </View>
          <Text style={[st.heroTitle, !wide && { fontSize: 28 }]}>
            {greeting}
          </Text>
          <Text style={st.heroBody}>
            Keep going — you’re one step closer to your next opportunity.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => go("Resume")}
            style={st.heroButton}
          >
            <Text style={st.heroButtonText}>Improve Resume</Text>
            <Icon name="arrow-up-right" size={17} color={c.white} />
          </Pressable>
        </View>
        {wide && (
          <View style={st.heroArt}>
            <View style={st.orbitOuter} />
            <View style={st.orbitInner} />
            <View style={st.artDocument}>
              <View style={st.artAvatar} />
              <View style={st.artLine} />
              <View style={[st.artLine, { width: 70 }]} />
              <View style={st.artDivider} />
              {[100, 90, 110, 80].map((w, i) => (
                <View
                  key={i}
                  style={[
                    st.artLine,
                    { width: w, height: 4, backgroundColor: "#D2E0F4" },
                  ]}
                />
              ))}
            </View>
            <View style={st.artBadge}>
              <Icon name="trending-up" color={c.primary} size={21} />
              <View>
                <Text style={st.artBadgeTitle}>Built for your next move</Text>
                <Text style={st.artBadgeBody}>One step at a time</Text>
              </View>
            </View>
          </View>
        )}
      </View>
      <View style={st.statGrid}>
        {(
          [
            {
              label: "Saved",
              value: applications.filter((a) => a.status === "Saved").length,
              icon: "bookmark",
              color: "#EAF1FF",
              note: "Ready for your next step",
            },
            {
              label: "Applied",
              value: applications.filter((a) => a.status === "Applied").length,
              icon: "send",
              color: "#EAF0FA",
              note: "Keep the momentum going",
            },
            {
              label: "Interviews",
              value: stats.interviews,
              icon: "message-circle",
              color: "#E7EFFF",
              note: "Your chance to connect",
            },
            {
              label: "Offers",
              value: stats.offers,
              icon: "award",
              color: "#E5F5ED",
              note: "Good things are happening",
            },
          ] as const
        ).map((item) => (
          <Card
            key={item.label}
            style={{
              width: wide ? "23.7%" : "48%",
              padding: wide ? 20 : 16,
              gap: 8,
            }}
          >
            <View style={st.rowBetween}>
              <View style={[st.statIcon, { backgroundColor: item.color }]}>
                <Icon
                  name={item.icon}
                  size={17}
                  color={item.label === "Offers" ? c.success : c.primary}
                />
              </View>
              <Icon name="arrow-up-right" size={14} color="#7C91B0" />
            </View>
            <Text style={st.statValue}>{item.value}</Text>
            <Text style={st.statLabel}>{item.label}</Text>
            {wide && <Text style={st.statNote}>{item.note}</Text>}
          </Card>
        ))}
      </View>
      <View style={[st.columns, !wide && { flexDirection: "column" }]}>
        <View style={{ flex: wide ? 1.65 : undefined, gap: 24 }}>
          <View>
            <Section
              title="Recent Applications"
              action="View all"
              onPress={() => go("Applications")}
            />
            <Card style={{ padding: 0, gap: 0 }}>
              {recent.length ? (
                recent.map((app, i) => (
                  <JobRow
                    key={app.id}
                    app={app}
                    onPress={() => edit(app)}
                    last={i === recent.length - 1}
                  />
                ))
              ) : (
                <View style={{ padding: 24, gap: 12 }}>
                  <Text style={st.body}>
                    Your next opportunity belongs here.
                  </Text>
                  <Button title="Add an application" onPress={add} />
                </View>
              )}
            </Card>
          </View>
          <View style={st.tip}>
            <Icon name="sun" color={c.primary} size={24} />
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={st.tipTitle}>
                Small changes. Stronger first impressions.
              </Text>
              <Text style={st.tipBody}>
                Tailor your resume to each role. Lead with relevant achievements
                and let your real experience do the talking.
              </Text>
            </View>
          </View>
        </View>
        <View style={{ flex: wide ? 1 : undefined }}>
          <Section title="Quick Actions" />
          <Card style={{ gap: 0, paddingVertical: 7 }}>
            {(
              [
                {
                  icon: "file-text",
                  title: "Improve Resume",
                  body: "Make every word work for you",
                  target: "Resume" as const,
                },
                {
                  icon: "crosshair",
                  title: "Match Job",
                  body: "Match with a job description",
                  target: "Match" as const,
                },
                {
                  icon: "plus",
                  title: "Add Application",
                  body: "Keep your job search organized",
                  target: "Applications" as const,
                },
                {
                  icon: "bar-chart-2",
                  title: "View Progress",
                  body: "See your application pipeline",
                  target: "Applications" as const,
                },
                {
                  icon: "zap",
                  title: "AI Settings",
                  body: "Configure your Gemini API key",
                  target: "ai-settings" as const,
                },
              ]
            ).map((a, i, arr) => (
              <Pressable
                key={a.title}
                accessibilityRole="button"
                onPress={() => {
                  if (a.title === "Add Application") add();
                  else if (a.target === "ai-settings") setShowAISettings(true);
                  else go(a.target as "Resume" | "Match" | "Applications");
                }}
                style={[
                  st.quickAction,
                  i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: c.line },
                ]}
              >
                <View style={st.quickIcon}>
                  <Icon name={a.icon as any} size={19} color={a.target === "ai-settings" ? "#7C3AED" : c.primary} />
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={st.quickTitle}>{a.title}</Text>
                  <Text style={st.quickBody}>{a.body}</Text>
                </View>
                <Icon name="chevron-right" size={16} color={c.muted} />
              </Pressable>
            ))}
          </Card>
          <View style={st.privateNote}>
            <Icon name="shield" size={14} color={c.muted} />
            <Text style={st.footnote}>Your progress stays on this device.</Text>
          </View>
        </View>
      </View>
    </>
  );
}
