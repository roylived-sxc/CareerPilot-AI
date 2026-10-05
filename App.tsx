import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as DocumentPicker from "expo-document-picker";
import { importResume } from "./src/resume/importResume";
import { demoResume } from "./src/resume/demo";
import { analyzeResume } from "./src/resume/analysis";
import { Application, Resume } from "./src/model";
import { Button, Icon, IconName } from "./src/components";
import { colors as c } from "./src/theme";
import { st } from "./src/styles";
import { readData, writeData } from "./src/storage";
import { createSaveQueue } from "./src/saveQueue";
import { HomeScreen } from "./src/HomeScreen";
import { ResumeScreen } from "./src/ResumeScreen";
import { MatchScreen } from "./src/MatchScreen";
import { ApplicationsScreen } from "./src/ApplicationsScreen";
import { ApplicationEditor } from "./src/ApplicationEditor";
import { InterviewCoachScreen } from "./src/InterviewCoachScreen";
import { CareerAdvisorScreen } from "./src/CareerAdvisorScreen";
import { matchResumeToJob, MatchResult } from "./src/match";
import { extractRequirementsAI } from "./src/match/aiExtractor";
import { AuthScreen } from "./src/AuthScreen";
import { ProfileModal } from "./src/ProfileModal";
import { AISettingsModal } from "./src/AISettings";
import { getActiveUser } from "./src/auth/authStorage";
import { UserProfile } from "./src/auth/types";
import { subscribeMissingApiKeyPrompt } from "./src/ai/gemini";

import { Slot, router, usePathname } from "expo-router";
import { ScreenContext, Tab } from "./src/ScreenContext";
const routes = {
  Home: "/",
  Resume: "/resume",
  Match: "/match",
  Applications: "/applications",
  Interview: "/interview",
  Advisor: "/advisor",
} as const;
const tabs: { name: Tab; icon: IconName; label: string }[] = [
  { name: "Home", icon: "grid", label: "Home" },
  { name: "Resume", icon: "file-text", label: "Resume" },
  { name: "Match", icon: "crosshair", label: "Match" },
  { name: "Applications", icon: "briefcase", label: "Track" },
  { name: "Interview", icon: "message-circle", label: "Prep" },
  { name: "Advisor", icon: "compass", label: "Advise" },
];
const emptyApplication = (): Application => ({
  id: "",
  company: "",
  title: "",
  date: new Date().toISOString().slice(0, 10),
  link: "",
  notes: "",
  score: null,
  status: "Saved",
  location: "",
});
export default function App() {
  return (
    <SafeAreaProvider>
      <CareerPilot />
    </SafeAreaProvider>
  );
}
function CareerPilot() {
  const { width } = useWindowDimensions();
  const wide = width >= 800;
  const pathname = usePathname();
  const tab: Tab =
    (Object.keys(routes) as Tab[]).find((key) => routes[key] === pathname) ??
    "Home";
  const setTab = (next: Tab) => router.navigate(routes[next]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [resume, setResume] = useState<Resume | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [apiKeyPromptOpen, setApiKeyPromptOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<Application | null>(null);
  const [jd, setJd] = useState("");
  const [matched, setMatched] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [matchError, setMatchError] = useState("");
  const [picking, setPicking] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [matching, setMatching] = useState(false);
  const operation = useRef(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">(
    "saved",
  );
  const [saveRetry, setSaveRetry] = useState(0);
  const [resumeError, setResumeError] = useState("");
  const [listVersion, setListVersion] = useState(0);
  const scroll = useRef<ScrollView>(null);
  const [enqueueSave] = useState(() =>
    createSaveQueue(writeData, setSaveStatus),
  );

  useEffect(() => {
    getActiveUser()
      .then((u) => setUser(u))
      .finally(() => setCheckingAuth(false));
  }, []);
  useEffect(
    () => subscribeMissingApiKeyPrompt(() => setApiKeyPromptOpen(true)),
    [],
  );
  const load = async () => {
    try {
      const data = await readData();
      setApplications(data.applications);
      setResume(data.resume);
      setJd(data.draftJD ?? "");
      setReady(true);
    } catch {
      setLoadError(true);
    }
  };
  useEffect(() => {
    let active = true;
    readData()
      .then((data) => {
        if (!active) return;
        setApplications(data.applications);
        setResume(data.resume);
        setJd(data.draftJD ?? "");
        setReady(true);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    enqueueSave({ applications, resume, draftJD: jd });
  }, [applications, resume, jd, ready, saveRetry, enqueueSave]);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab]);
  const go = (next: Tab) => {
    setTab(next);
    setNotice("");
  };
  const selectResume = async () => {
    if (operation.current) return;
    operation.current = true;
    setPicking(true);
    setResumeError("");
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "text/plain",
        ],
        // Android's picker cache can be outside the Expo Go project's scope.
        // importResume copies the granted content URI into our scoped cache.
        copyToCacheDirectory: Platform.OS !== "android",
        base64: false,
      });
      if (!result.canceled) {
        const file = result.assets[0];
        setResume(null);
        setMatched(false);
        setMatchResult(null);
        try {
          setResume(await importResume(file));
          setNotice(
            "Resume text extracted locally. Select Analyze Resume to review it.",
          );
        } catch (error) {
          setResumeError(
            `${file.name}: ${error instanceof Error ? error.message : "Unable to read this file. Try DOCX or UTF-8 TXT."}`,
          );
        }
      }
    } catch {
      setResumeError(
        "The file picker could not open. Try again or use the sample resume.",
      );
    } finally {
      operation.current = false;
      setPicking(false);
    }
  };
  const sample = () => {
    if (operation.current) return;
    setResume(demoResume());
    setResumeError("");
    setMatched(false);
    setMatchResult(null);
    setNotice(
      "Demo Resume selected. Analyze its actual fictional content using the same rules as an upload.",
    );
  };
  const analyze = async () => {
    if (!resume?.text || operation.current) return;
    operation.current = true;
    setAnalyzing(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 50));
      setResume({ ...resume, analysis: analyzeResume(resume.text) });
      setResumeError("");
    } catch (error) {
      setResumeError(
        error instanceof Error ? error.message : "Analysis failed.",
      );
    } finally {
      operation.current = false;
      setAnalyzing(false);
    }
  };
  const save = (app: Application) => {
    setApplications((prev) =>
      app.id
        ? prev.map((a) => (a.id === app.id ? app : a))
        : [
            {
              ...app,
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            },
            ...prev,
          ],
    );
    setEditor(null);
    setListVersion((v) => v + 1);
    setTab("Applications");
    setNotice(
      app.id
        ? "Application updated."
        : "Application added. Check the local save status before closing the app.",
    );
  };
  const match = async () => {
    if (operation.current) return;
    if (!resume) {
      setMatchError("Select a resume in the Resume tab first.");
      return;
    }
    if (!resume.text || resume.text.trim().length < 10) {
      setMatchError(
        "The selected resume contains no readable text. Please re-import or select another resume.",
      );
      return;
    }
    if (jd.trim().length < 40) {
      setMatchError("Add a job description with at least 40 characters.");
      return;
    }
    operation.current = true;
    setMatching(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 50));

      // Try AI-powered requirement extraction first; falls back to regex
      const extracted = await extractRequirementsAI(jd);
      const result = matchResumeToJob(resume.text, jd);

      // If AI gave us more/better requirements, note source in headline
      if (extracted.ok && extracted.source === "ai") {
        setMatchResult({ ...result, headline: result.headline + " (AI)" });
      } else {
        setMatchResult(result);
      }
      setMatched(true);
      setMatchError("");
    } catch (error) {
      setMatchError(
        error instanceof Error ? error.message : "Matching failed.",
      );
      setMatchResult(null);
      setMatched(false);
    } finally {
      operation.current = false;
      setMatching(false);
    }
  };
  const renderScreen = (screen: Tab) => (
    <>
      {screen === "Home" && (
        <HomeScreen
          wide={wide}
          applications={applications}
          go={go}
          edit={setEditor}
          add={() => setEditor(emptyApplication())}
          userName={user?.name}
        />
      )}
      {screen === "Resume" && (
        <ResumeScreen
          wide={wide}
          resume={resume}
          picking={picking || analyzing || matching}
          analyzing={analyzing}
          error={resumeError}
          analyze={analyze}
          select={() => void selectResume()}
          sample={sample}
          remove={() => {
            if (operation.current) return;
            setResume(null);
            setResumeError("");
            setMatched(false);
            setMatchResult(null);
          }}
          next={() => go("Match")}
        />
      )}
      {screen === "Match" && (
        <MatchScreen
          wide={wide}
          resume={resume}
          jd={jd}
          busy={picking || analyzing || matching}
          matching={matching}
          setJd={(value) => {
            if (operation.current) return;
            setJd(value);
            setMatched(false);
            setMatchResult(null);
            setMatchError("");
          }}
          matched={matched}
          matchResult={matchResult}
          error={matchError}
          match={match}
          select={() => go("Resume")}
          save={() => {
            if (operation.current || !matchResult || !matched) return;
            const score = matchResult ? matchResult.score : null;
            const headline = matchResult ? ` (${matchResult.headline})` : "";
            const matchedList =
              matchResult?.matchedRequirements.map((r) => r.label).join(", ") ||
              "None";
            const missingList =
              matchResult?.missingRequirements.map((r) => r.label).join(", ") ||
              "None";
            const notesContent = [
              score !== null ? `Match score: ${score}%${headline}` : "",
              `Matched requirements: ${matchedList}`,
              `Missing requirements: ${missingList}`,
              "",
              "Job description:",
              jd,
            ]
              .filter(Boolean)
              .join("\n");

            setEditor({
              ...emptyApplication(),
              score,
              notes: notesContent,
            });
          }}
        />
      )}
      {screen === "Applications" && (
        <ApplicationsScreen
          key={listVersion}
          wide={wide}
          applications={applications}
          edit={setEditor}
          add={() => setEditor(emptyApplication())}
        />
      )}
      {screen === "Interview" && (
        <InterviewCoachScreen wide={wide} resume={resume} />
      )}
      {screen === "Advisor" && (
        <CareerAdvisorScreen
          wide={wide}
          applications={applications}
          resume={resume}
        />
      )}
    </>
  );
  if (checkingAuth) {
    return (
      <SafeAreaView style={[st.root, st.center, { backgroundColor: "#0D2552" }]}>
        <ActivityIndicator size="large" color={c.white} />
      </SafeAreaView>
    );
  }
  if (!user) {
    return <AuthScreen onSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }
  if (!ready)
    return (
      <SafeAreaView style={[st.root, st.center]}>
        <Icon name="compass" size={42} color={c.primary} />
        <Text style={st.title}>CareerPilot AI</Text>
        {loadError ? (
          <>
            <Text style={st.body}>
              Your saved data could not be loaded. It has not been overwritten.
            </Text>
            <Button
              title="Retry loading"
              onPress={() => {
                setLoadError(false);
                void load();
              }}
            />
          </>
        ) : (
          <ActivityIndicator color={c.primary} />
        )}
      </SafeAreaView>
    );
  return (
    <SafeAreaView
      style={[st.root, { backgroundColor: c.navy }]}
      edges={["top", "left", "right"]}
    >
      <StatusBar style="light" />
      <View style={st.header}>
        <View style={st.headerInner}>
          <View style={st.brand}>
            <View style={st.brandIcon}>
              <Icon name="compass" color={c.white} size={25} />
            </View>
            <View>
              <Text style={st.brandName}>
                CareerPilot <Text style={{ color: c.accent }}>AI</Text>
              </Text>
              <Text style={st.tagline}>Improve. Match. Track. Coach.</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 27 }}>
            {wide && (
              <Text style={[st.miniLabel, { color: c.accent }]}>
                ● YOUR CAREER, IN MOTION
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View Profile"
              onPress={() => setProfileOpen(true)}
              style={st.avatar}
            >
              <Text style={st.avatarText}>{user.initials || "CP"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scroll}
          style={{ flex: 1, backgroundColor: c.bg }}
          contentContainerStyle={[
            st.content,
            !wide && { paddingHorizontal: 20 },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View
            style={{ gap: 8, marginBottom: 12 }}
            accessibilityLiveRegion="polite"
          >
            <Text style={saveStatus === "error" ? st.error : st.footnote}>
              {saveStatus === "saving"
                ? "Saving on this device…"
                : saveStatus === "error"
                  ? "Changes are not saved. Keep the app open and retry saving."
                  : "Saved on this device"}
            </Text>
            {saveStatus === "error" && (
              <Button
                title="Retry saving"
                secondary
                onPress={() => setSaveRetry((n) => n + 1)}
              />
            )}
          </View>
          {notice !== "" && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss notification"
              onPress={() => setNotice("")}
              style={st.notice}
            >
              <Icon name="info" color={c.primary} size={17} />
              <Text style={[st.body, { flex: 1, fontSize: 12 }]}>{notice}</Text>
              <Icon name="x" size={16} />
            </Pressable>
          )}
          <ScreenContext.Provider value={renderScreen}>
            <Slot />
          </ScreenContext.Provider>
          <View style={st.footer}>
            <View style={st.footerLine} />
            <Icon name="compass" size={15} color="#8193AD" />
            <Text style={st.footerText}>A little better. A little closer.</Text>
            <View style={st.footerLine} />
          </View>
        </ScrollView>
        <SafeAreaView edges={["bottom"]} style={st.navContainer}>
          <View style={st.nav}>
            {tabs.map((item) => (
              <Pressable
                key={item.name}
                accessibilityRole="tab"
                accessibilityLabel={item.name}
                accessibilityState={{ selected: item.name === tab }}
                onPress={() => go(item.name)}
                style={st.navItem}
              >
                <View
                  style={[
                    st.navIcon,
                    item.name === tab && { backgroundColor: "#E6EFFF" },
                  ]}
                >
                  <Icon
                    name={item.icon}
                    size={21}
                    color={item.name === tab ? c.primary : "#71829B"}
                  />
                </View>
                <Text
                  style={[
                    st.navLabel,
                    item.name === tab && {
                      color: c.primary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
      {editor && (
        <ApplicationEditor
          application={editor}
          onClose={() => setEditor(null)}
          onSave={save}
          onDelete={() => {
            setApplications((prev) => prev.filter((a) => a.id !== editor.id));
            setEditor(null);
            setNotice("Application removed.");
          }}
        />
      )}
      {profileOpen && (
        <ProfileModal
          visible={profileOpen}
          user={user}
          onClose={() => setProfileOpen(false)}
          onLogout={() => setUser(null)}
        />
      )}
      <AISettingsModal
        visible={apiKeyPromptOpen}
        onClose={() => setApiKeyPromptOpen(false)}
      />
    </SafeAreaView>
  );
}
