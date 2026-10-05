import React, { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Resume, sampleJD } from "./model";
import { Button, Card, DemoNote, Icon } from "./components";
import { PageHeading, ResultList } from "./shared";
import { st } from "./styles";
import { colors as c } from "./theme";
import { MatchResult } from "./match";
import { CoverLetterModal } from "./CoverLetterModal";

export function MatchScreen({
  wide,
  busy,
  matching,
  resume,
  jd,
  setJd,
  matched,
  matchResult,
  error,
  match,
  select,
  save,
}: {
  wide: boolean;
  busy: boolean;
  matching: boolean;
  resume: Resume | null;
  jd: string;
  setJd: (v: string) => void;
  matched: boolean;
  matchResult: MatchResult | null;
  error: string;
  match: () => void;
  select: () => void;
  save: () => void;
}) {
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  return (
    <>
      {resume && (
        <CoverLetterModal
          visible={showCoverLetter}
          onClose={() => setShowCoverLetter(false)}
          resume={resume}
          jd={jd}
          company={matchResult ? "" : ""}
          role={matchResult ? "" : ""}
        />
      )}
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
                disabled={busy}
                onPress={() => setJd(sampleJD)}
                style={{ paddingVertical: 10 }}
              >
                <Text style={st.textLink}>Use sample</Text>
              </Pressable>
            </View>
            <Text style={st.body}>
              Paste a job description to compare against your selected resume.
            </Text>
            <TextInput
              accessibilityLabel="Job description"
              multiline
              editable={!busy}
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
            <Button
              title={matching ? "Matching…" : "Match Resume"}
              disabled={busy}
              icon="crosshair"
              onPress={match}
            />
            <DemoNote text="Evaluates extracted resume text against this job description locally on your device." />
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
          {matched && matchResult ? (
            <>
              <Card>
                <View style={st.rowBetween}>
                  <Text style={st.sectionTitle}>Match Score</Text>
                  <View style={st.demoPill}>
                    <Text style={st.demoPillText}>DETERMINISTIC MATCH</Text>
                  </View>
                </View>
                <View style={st.scoreRow}>
                  <View style={st.scoreCircle}>
                    <Text style={st.scoreNumber}>
                      {matchResult.score}
                      <Text style={{ fontSize: 19 }}>%</Text>
                    </Text>
                  </View>
                  <View style={{ flex: 1, gap: 7 }}>
                    <Text style={st.sectionTitle}>{matchResult.headline}</Text>
                    <Text style={st.body}>{matchResult.summary}</Text>
                  </View>
                </View>
                <DemoNote
                  text={`Calculated by evaluating ${matchResult.totalRequirements} detected requirements against your resume text. No data leaves this device.`}
                />
              </Card>
              <Card>
                <ResultList
                  title="Matched Requirements"
                  icon="check-circle"
                  items={
                    matchResult.matchedRequirements.length
                      ? matchResult.matchedRequirements.map((r) => ({
                          label: r.label,
                          evidence: r.evidence,
                        }))
                      : [
                          "No direct keyword or requirement matches identified yet.",
                        ]
                  }
                />
                <View style={st.divider} />
                <ResultList
                  title="Missing or Weak Requirements"
                  icon="alert-circle"
                  warning
                  items={
                    matchResult.missingRequirements.length
                      ? matchResult.missingRequirements.map((r) => r.label)
                      : [
                          "All identified requirements are covered in your resume.",
                        ]
                  }
                />
                <View style={st.divider} />
                <ResultList
                  title="Recommendations"
                  icon="arrow-up-right"
                  items={matchResult.recommendations}
                />
                <Button
                  title="Save as application"
                  disabled={busy}
                  icon="plus"
                  onPress={save}
                />
                <Button
                  title="Generate Cover Letter"
                  secondary
                  icon="edit-3"
                  disabled={busy || !resume?.text}
                  onPress={() => setShowCoverLetter(true)}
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
                Add a resume and a job description to calculate your match
                score, strengths, and opportunities to improve.
              </Text>
              <View style={st.matchSteps}>
                <Text style={st.miniLabel}>YOUR RESUME</Text>
                <Icon name="plus" size={14} color={c.muted} />
                <Text style={st.miniLabel}>THE OPPORTUNITY</Text>
              </View>
              <DemoNote text="No external AI services. All matching is calculated locally on this device." />
            </Card>
          )}
        </View>
      </View>
    </>
  );
}
