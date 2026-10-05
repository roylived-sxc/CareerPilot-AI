import React, { useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Resume } from "./model";
import { Button, Card, DemoBanner, Icon, Section } from "./components";
import { PageHeading } from "./shared";
import { st } from "./styles";
import { colors as c } from "./theme";
import { sectionLabels, SectionKey, Suggestion } from "./resume/analysis";
import { rewriteBullet } from "./resume/rewriter";
import { isDemoMode } from "./ai/gemini";

/** Inline AI rewriter panel shown below each improvement suggestion card */
function AIRewritePanel({ suggestion }: { suggestion: Suggestion }) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  const run = async () => {
    setError("");
    setLoading(true);
    setSuggestions([]);
    const demo = await isDemoMode();
    setIsDemo(demo);
    const result = await rewriteBullet(suggestion.detected);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
    } else {
      setSuggestions(result.suggestions);
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setOpen((o) => !o);
          if (!open && suggestions.length === 0 && !loading) {
            void run();
          }
        }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 7,
          paddingVertical: 6,
          paddingHorizontal: 12,
          backgroundColor: c.soft,
          borderRadius: 9,
          alignSelf: "flex-start",
        }}
      >
        <Icon name="zap" size={13} color={c.primary} />
        <Text style={{ fontSize: 12, color: c.primary, fontWeight: "600" }}>
          {open ? "Hide AI rewrites" : "Improve with AI"}
        </Text>
      </Pressable>
      {open && (
        <View
          style={{
            backgroundColor: "#F0F6FF",
            borderRadius: 12,
            padding: 14,
            gap: 10,
          }}
        >
          {loading && (
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <ActivityIndicator size="small" color={c.primary} />
              <Text style={st.footnote}>Generating suggestions…</Text>
            </View>
          )}
          {!!error && <Text style={[st.footnote, { color: "#BB3545" }]}>{error}</Text>}
          {isDemo && suggestions.length > 0 && <DemoBanner />}
          {suggestions.map((s, i) => (
            <View
              key={i}
              style={{
                backgroundColor: c.white,
                borderRadius: 10,
                padding: 12,
                borderWidth: 1,
                borderColor: c.line,
                gap: 4,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "700", color: c.primary }}>
                OPTION {i + 1}
              </Text>
              <Text style={[st.body, { fontSize: 13 }]}>{s}</Text>
            </View>
          ))}
          {suggestions.length > 0 && (
            <Pressable accessibilityRole="button" onPress={() => void run()}>
              <Text style={[st.footnote, { color: c.primary, fontWeight: "600" }]}>
                ↻ Try again
              </Text>
            </Pressable>
          )}
          <Text style={st.footnote}>
            AI suggestions are a starting point. Only use what's true about your experience.
          </Text>
        </View>
      )}
    </View>
  );
}
export function ResumeScreen({
  wide,
  resume,
  picking,
  analyzing,
  error,
  select,
  sample,
  remove,
  next,
  analyze,
}: {
  wide: boolean;
  resume: Resume | null;
  picking: boolean;
  analyzing: boolean;
  error: string;
  select: () => void;
  sample: () => void;
  remove: () => void;
  next: () => void;
  analyze: () => void;
}) {
  const [preview, setPreview] = useState(false);
  const analysis = resume?.analysis;
  return (
    <>
      <PageHeading
        eyebrow="01 / IMPROVE"
        title="Your Resume"
        subtitle="Give your resume the clarity and confidence it deserves."
      />
      <View style={[st.columns, !wide && { flexDirection: "column" }]}>
        <View style={{ flex: wide ? 1 : undefined, gap: 20 }}>
          <Card>
            <View style={st.upload}>
              <View style={st.uploadIcon}>
                <Icon name="upload-cloud" size={32} color={c.primary} />
              </View>
              <Text style={st.sectionTitle}>
                {resume?.text
                  ? "Your resume is ready"
                  : "Start with your resume"}
              </Text>
              <Text style={[st.body, { textAlign: "center" }]}>
                Select your resume for a private, on-device review.
              </Text>
              <Button
                title={
                  picking
                    ? "Reading resume…"
                    : resume
                      ? "Replace resume"
                      : "Select resume"
                }
                icon="upload"
                onPress={select}
                disabled={picking}
              />
              <Text style={st.footnote}>PDF, DOCX or TXT · Up to 10 MB</Text>
              <Text style={[st.footnote, { textAlign: "center" }]}>
                {Platform.OS === "web"
                  ? "Selectable-text PDF, DOCX and UTF-8 TXT. No OCR."
                  : "DOCX and UTF-8 TXT work here. For PDF, use the web app. No OCR."}
              </Text>
            </View>
            {!!error && (
              <Text
                accessibilityRole="alert"
                style={[st.body, { color: "#BB3545" }]}
              >
                {error}
              </Text>
            )}
            {resume && (
              <View style={st.resumeFile}>
                <Icon name="file-text" color={c.primary} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={st.quickTitle}>{resume.name}</Text>
                  <Text style={st.footnote}>
                    {resume.size.toLocaleString()} bytes ·{" "}
                    {resume.format?.toUpperCase() || "Legacy selection"} ·{" "}
                    {resume.source === "demo"
                      ? "Demo Resume"
                      : "Selected on this device"}
                  </Text>
                  <Text style={st.footnote}>
                    {new Date(resume.selectedAt).toLocaleDateString()}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove resume"
                  disabled={picking}
                  onPress={remove}
                  style={{ padding: 12 }}
                >
                  <Icon name="x" size={17} />
                </Pressable>
              </View>
            )}
            <Button
              title="Use Demo Resume"
              secondary
              onPress={sample}
              disabled={picking}
            />
            {resume && !resume.text && (
              <Text style={st.body}>
                This older selection contains filename information only. Select
                the file again to extract its content.
              </Text>
            )}
            <Button
              title={
                analyzing
                  ? "Analyzing…"
                  : analysis
                    ? "Analyze Resume again"
                    : "Analyze Resume"
              }
              icon="zap"
              onPress={analyze}
              disabled={!resume?.text || picking}
            />
            <Text style={st.footnote}>
              Extracted text and results are saved locally on this device. No
              document is sent to an AI service. Remove the resume to clear its
              saved content.
            </Text>
            {resume?.text && (
              <>
                <Button
                  title={
                    preview ? "Hide extracted text" : "Review extracted text"
                  }
                  secondary
                  onPress={() => setPreview(!preview)}
                />
                {preview && (
                  <ScrollView
                    style={{
                      maxHeight: 280,
                      backgroundColor: c.bg,
                      borderRadius: 12,
                    }}
                    nestedScrollEnabled
                  >
                    <Text selectable style={[st.body, { padding: 14 }]}>
                      {resume.text}
                    </Text>
                  </ScrollView>
                )}
                <Text style={st.footnote}>
                  Check the extracted text, especially columns, tables and PDF
                  reading order. Only extracted text contributes to the score.
                </Text>
              </>
            )}
          </Card>
          <Card style={{ backgroundColor: "#EDF4FF" }}>
            <Icon name="shield" color={c.primary} />
            <Text style={st.sectionTitle}>Your story, authentically you.</Text>
            <Text style={st.body}>
              Highlight what you’ve actually done. Strong resumes make real
              accomplishments clear — they never invent them.
            </Text>
            <Button
              title="Continue to job matching"
              icon="arrow-right"
              onPress={next}
            />
          </Card>
        </View>
        <View style={{ flex: wide ? 1.2 : undefined, gap: 20 }}>
          <Card>
            <View style={[st.rowBetween, { flexWrap: "wrap", gap: 8 }]}>
              <Text style={st.sectionTitle}>Resume Score</Text>
              <View style={st.demoPill}>
                <Text style={st.demoPillText}>LOCAL RULES · V1</Text>
              </View>
            </View>
            {analysis ? (
              <>
                <View style={st.scoreRow}>
                  <View style={st.scoreCircle}>
                    <Text style={st.scoreNumber}>
                      {analysis.score}
                      <Text style={{ fontSize: 16 }}>/100</Text>
                    </Text>
                  </View>
                  <View style={{ flex: 1, gap: 8 }}>
                    <Text style={st.sectionTitle}>
                      {analysis.score >= 80
                        ? "A strong foundation"
                        : "Room to strengthen your story"}
                    </Text>
                    <Text style={st.body}>
                      {analysis.wordCount} words reviewed
                      {resume?.source === "demo"
                        ? " in the fictional Demo Resume"
                        : " from your resume"}
                      .
                    </Text>
                  </View>
                </View>
                {analysis.breakdown.map((item) => (
                  <View key={item.name} style={{ gap: 8 }}>
                    <View style={st.rowBetween}>
                      <Text style={[st.smallText, { flex: 1 }]}>
                        {item.name}
                      </Text>
                      <Text style={st.smallStrong}>
                        {item.earned}/{item.possible}
                      </Text>
                    </View>
                    <View style={st.track}>
                      <View
                        style={[
                          st.trackFill,
                          { width: `${(item.earned / item.possible) * 100}%` },
                        ]}
                      />
                    </View>
                    <Text style={st.footnote}>{item.evidence}</Text>
                  </View>
                ))}
              </>
            ) : (
              <Text style={st.body}>
                Select a resume, then tap Analyze Resume. Your score will come
                from its extracted content.
              </Text>
            )}
            <Text style={st.footnote}>
              English-language structure heuristics, not an AI, ATS or hiring
              prediction. Formatting, truthfulness and role relevance cannot be
              assessed. Optional certifications and achievements sections are
              not required for points.
            </Text>
          </Card>
          {analysis && (
            <>
              <Card>
                <Text style={st.sectionTitle}>Detected sections</Text>
                {(Object.keys(sectionLabels) as SectionKey[]).map((key) => (
                  <View
                    key={key}
                    style={{
                      flexDirection: "row",
                      gap: 10,
                      alignItems: "center",
                    }}
                  >
                    <Icon
                      name={
                        analysis.sections[key] ? "check-circle" : "minus-circle"
                      }
                      size={17}
                      color={analysis.sections[key] ? c.success : c.muted}
                    />
                    <Text style={[st.body, { flex: 1 }]}>
                      {sectionLabels[key]} ·{" "}
                      {analysis.sections[key] ? "Detected" : "Not detected"}
                    </Text>
                  </View>
                ))}
                <Text style={st.footnote}>
                  Headings and readable content identify sections. Unusual
                  headings or extraction order may be missed; “not detected”
                  does not prove a section is absent.
                </Text>
              </Card>
              <View>
                <Section title="Top Improvement Suggestions" />
                {analysis.suggestions.length === 0 && (
                  <Card>
                    <Text style={st.body}>
                      All current rules are satisfied. Review accuracy,
                      relevance and readability yourself before applying.
                    </Text>
                  </Card>
                )}
                {analysis.suggestions.map((item, i) => (
                  <Card key={item.title} style={{ marginBottom: 12, gap: 9 }}>
                    <Text style={st.improvementNum}>
                      {String(i + 1).padStart(2, "0")}
                    </Text>
                    <Text style={st.quickTitle}>{item.title}</Text>
                    <Text style={st.body}>
                      <Text style={st.smallStrong}>Detected: </Text>
                      {item.detected}
                    </Text>
                    <Text style={st.body}>
                      <Text style={st.smallStrong}>Why it matters: </Text>
                      {item.why}
                    </Text>
                    <Text style={st.body}>
                      <Text style={st.smallStrong}>Try this: </Text>
                      {item.improvement}
                    </Text>
                    <AIRewritePanel suggestion={item} />
                  </Card>
                ))}
              </View>
            </>
          )}
        </View>
      </View>
    </>
  );
}
