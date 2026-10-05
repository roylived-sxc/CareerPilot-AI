/**
 * Interview Coach Screen
 *
 * Generates behavioral, technical and role-specific interview questions
 * from the user's resume and a job description using Gemini.
 */

import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Resume } from "./model";
import { Button, Card, DemoBanner, DemoNote, Icon, Section } from "./components";
import { PageHeading } from "./shared";
import { st } from "./styles";
import { colors as c } from "./theme";
import {
  generateInterviewQuestions,
  InterviewPack,
  InterviewQuestion,
} from "./interview/coach";
import { isDemoMode } from "./ai/gemini";

function QuestionCard({ q, hint, index }: InterviewQuestion & { index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => setOpen((o) => !o)}
      style={{
        backgroundColor: c.white,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: c.line,
        padding: 16,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <Text
          style={{
            fontSize: 11,
            fontWeight: "700",
            color: c.primary,
            backgroundColor: c.soft,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
          }}
        >
          Q{index + 1}
        </Text>
        <Text style={[st.body, { flex: 1, fontSize: 13 }]}>{q}</Text>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={16} color={c.muted} />
      </View>
      {open && (
        <View
          style={{
            backgroundColor: "#F0F6FF",
            borderRadius: 10,
            padding: 12,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Icon name="info" size={14} color={c.primary} />
          <Text style={[st.footnote, { flex: 1, color: c.primary }]}>
            {hint}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

function CategoryBlock({
  title,
  icon,
  questions,
  color,
}: {
  title: string;
  icon: string;
  questions: InterviewQuestion[];
  color: string;
}) {
  if (!questions || questions.length === 0) return null;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: color,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={icon as any} size={16} color={c.primary} />
        </View>
        <Text style={st.quickTitle}>{title}</Text>
      </View>
      {questions.map((q, i) => (
        <QuestionCard key={i} {...q} index={i} />
      ))}
    </View>
  );
}

export function InterviewCoachScreen({
  wide,
  resume,
}: {
  wide: boolean;
  resume: Resume | null;
}) {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pack, setPack] = useState<InterviewPack | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  const generate = async () => {
    if (!resume?.text) {
      setError("Select and analyze a resume first.");
      return;
    }
    if (jd.trim().length < 40) {
      setError("Add a job description (at least 40 characters).");
      return;
    }
    setError("");
    setLoading(true);
    setPack(null);
    const demo = await isDemoMode();
    setIsDemo(demo);
    const result = await generateInterviewQuestions(resume.text, jd);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
    } else {
      setPack(result.pack);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="04 / INTERVIEW"
        title="Interview Coach"
        subtitle="Practice the questions you're most likely to face."
      />
      <View style={[st.columns, !wide && { flexDirection: "column" }]}>
        <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
          <Card>
            <Text style={st.sectionTitle}>Job description</Text>
            <Text style={st.body}>
              Paste the job description to generate tailored questions.
            </Text>
            <View style={st.resumeFile}>
              <Icon name="file-text" color={c.primary} />
              <Text style={[st.smallText, { flex: 1 }]}>
                {resume?.name ?? "No resume selected yet"}
              </Text>
            </View>
            <TextInput
              accessibilityLabel="Job description for interview prep"
              multiline
              textAlignVertical="top"
              value={jd}
              onChangeText={(v) => {
                setJd(v);
                setError("");
              }}
              placeholder="Paste the job description here..."
              placeholderTextColor="#8293AD"
              style={st.jdInput}
            />
            {!!error && (
              <Text accessibilityRole="alert" style={st.error}>
                {error}
              </Text>
            )}
            <Button
              title={loading ? "Generating…" : "Generate Questions"}
              icon="message-circle"
              disabled={loading || !resume?.text}
              onPress={() => void generate()}
            />
            <DemoNote text="Questions are generated by Gemini AI based on your resume and the job description. All data is sent to Google's API." />
          </Card>
        </View>

        <View style={{ flex: wide ? 1.4 : undefined, gap: 18 }}>
          {loading && (
            <Card style={{ alignItems: "center", padding: 40, gap: 16 }}>
              <ActivityIndicator size="large" color={c.primary} />
              <Text style={st.body}>Generating your interview questions…</Text>
            </Card>
          )}

          {pack && !loading && (
            <>
              {isDemo && <DemoBanner />}
              <Card>
                <View style={st.rowBetween}>
                  <Text style={st.sectionTitle}>Your Questions</Text>
                  <View style={st.demoPill}>
                    <Text style={st.demoPillText}>{isDemo ? "DEMO PREVIEW" : "AI GENERATED"}</Text>
                  </View>
                </View>
                <Text style={st.body}>
                  Tap any question to reveal a preparation hint.
                </Text>
              </Card>
              <Card style={{ gap: 22 }}>
                <CategoryBlock
                  title="Behavioral"
                  icon="users"
                  questions={pack.behavioral}
                  color="#EAF1FF"
                />
                <View style={st.divider} />
                <CategoryBlock
                  title="Technical"
                  icon="cpu"
                  questions={pack.technical}
                  color="#E7EFFF"
                />
                <View style={st.divider} />
                <CategoryBlock
                  title="Role-Specific"
                  icon="target"
                  questions={pack.roleSpecific}
                  color="#E5F5ED"
                />
              </Card>
            </>
          )}

          {!pack && !loading && (
            <Card
              style={{
                alignItems: "center",
                justifyContent: "center",
                minHeight: 300,
                backgroundColor: "#EDF4FF",
                padding: 36,
              }}
            >
              <View style={st.matchGraphic}>
                <Icon name="message-circle" size={53} color={c.primary} />
              </View>
              <Text
                style={[st.sectionTitle, { fontSize: 20, textAlign: "center" }]}
              >
                Practice makes confident.
              </Text>
              <Text style={[st.body, { textAlign: "center", maxWidth: 280 }]}>
                Add a job description and generate your personalized question
                bank.
              </Text>
            </Card>
          )}
        </View>
      </View>
    </>
  );
}
