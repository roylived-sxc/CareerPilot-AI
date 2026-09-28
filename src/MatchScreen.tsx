import React from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Resume, sampleJD } from "./model";
import { Button, Card, DemoNote, Icon } from "./components";
import { PageHeading, ResultList } from "./shared";
import { st } from "./styles";
import { colors as c } from "./theme";
export function MatchScreen({
  wide,
  resume,
  jd,
  setJd,
  matched,
  error,
  match,
  select,
  save,
}: {
  wide: boolean;
  resume: Resume | null;
  jd: string;
  setJd: (v: string) => void;
  matched: boolean;
  error: string;
  match: () => void;
  select: () => void;
  save: () => void;
}) {
  return (
    <>
      <PageHeading
        eyebrow="02 / MATCH"
        title="Job Description"
        subtitle="Connect your experience to your next opportunity."
      />
      <View style={[st.columns, !wide && { flexDirection: "column" }]}>
        <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
          <Card>
            <View style={st.rowBetween}>
              <Text style={st.sectionTitle}>The opportunity</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setJd(sampleJD)}
                style={{ paddingVertical: 10 }}
              >
                <Text style={st.textLink}>Use sample</Text>
              </Pressable>
            </View>
            <Text style={st.body}>
              Paste a job description to explore a sample comparison.
            </Text>
            <TextInput
              accessibilityLabel="Job description"
              multiline
              textAlignVertical="top"
              value={jd}
              onChangeText={setJd}
              placeholder="Paste the job description here..."
              placeholderTextColor="#8293AD"
              style={st.jdInput}
            />
            <View style={st.rowBetween}>
              <Text style={st.footnote}>{jd.length} characters</Text>
              <Text style={st.footnote}>40 minimum</Text>
            </View>
            <View style={st.resumeFile}>
              <Icon name="file-text" color={c.primary} />
              <Text style={[st.smallText, { flex: 1 }]}>
                {resume?.name ?? "No resume selected yet"}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={select}
                style={{ padding: 8 }}
              >
                <Text style={st.textLink}>{resume ? "Change" : "Select"}</Text>
              </Pressable>
            </View>
            {error !== "" && (
              <Text accessibilityRole="alert" style={st.error}>
                {error}
              </Text>
            )}
            <Button title="Match Resume" icon="crosshair" onPress={match} />
            <DemoNote text="Demo mode: this shows a fixed sample comparison, regardless of the text or resume selected." />
          </Card>
          <View style={st.tip}>
            <Icon name="check-circle" color={c.primary} />
            <Text style={[st.tipBody, { flex: 1 }]}>
              A match score is a guide, not a verdict. Apply when your
              experience and curiosity make you a good fit.
            </Text>
          </View>
        </View>
        <View style={{ flex: wide ? 1.1 : undefined, gap: 18 }}>
          {matched ? (
            <>
              <Card>
                <View style={st.rowBetween}>
                  <Text style={st.sectionTitle}>Match Score</Text>
                  <View style={st.demoPill}>
                    <Text style={st.demoPillText}>SAMPLE RESULT</Text>
                  </View>
                </View>
                <View style={st.scoreRow}>
                  <View style={st.scoreCircle}>
                    <Text style={st.scoreNumber}>
                      84<Text style={{ fontSize: 19 }}>%</Text>
                    </Text>
                  </View>
                  <View style={{ flex: 1, gap: 7 }}>
                    <Text style={st.sectionTitle}>Promising alignment</Text>
                    <Text style={st.body}>
                      Sample comparison for a Product Designer role.
                    </Text>
                  </View>
                </View>
                <DemoNote text="Illustrative only. This percentage is not calculated from your uploaded resume or job description." />
              </Card>
              <Card>
                <ResultList
                  title="Matched Requirements"
                  icon="check-circle"
                  items={[
                    "Figma, wireframing & interactive prototypes",
                    "User research & usability testing",
                    "Cross-functional product collaboration",
                  ]}
                />
                <View style={st.divider} />
                <ResultList
                  title="Missing or Weak Requirements"
                  icon="alert-circle"
                  warning
                  items={[
                    "Accessibility expertise is not evidenced in the sample.",
                    "Design-system ownership needs stronger examples.",
                  ]}
                />
                <View style={st.divider} />
                <ResultList
                  title="Recommendations"
                  icon="arrow-up-right"
                  items={[
                    "If you have relevant accessibility work, describe the specific checks you performed.",
                    "Clarify your actual role in a design-system project, if applicable.",
                    "For skills you don’t yet have, build a learning plan. Never claim unearned skills or experience.",
                  ]}
                />
                <Button
                  title="Save as application"
                  icon="plus"
                  onPress={save}
                />
              </Card>
            </>
          ) : (
            <Card
              style={{
                alignItems: "center",
                justifyContent: "center",
                minHeight: 430,
                backgroundColor: "#EDF4FF",
                padding: 36,
              }}
            >
              <View style={st.matchGraphic}>
                <Icon name="crosshair" size={53} color={c.primary} />
              </View>
              <Text
                style={[st.sectionTitle, { fontSize: 23, textAlign: "center" }]}
              >
                The right fit starts here.
              </Text>
              <Text style={[st.body, { textAlign: "center", maxWidth: 290 }]}>
                Add a resume and a job description to see an illustrative match,
                strengths, and opportunities to improve.
              </Text>
              <View style={st.matchSteps}>
                <Text style={st.miniLabel}>YOUR RESUME</Text>
                <Icon name="plus" size={14} color={c.muted} />
                <Text style={st.miniLabel}>THE OPPORTUNITY</Text>
              </View>
              <DemoNote text="No external AI services. No data leaves the app." />
            </Card>
          )}
        </View>
      </View>
    </>
  );
}
