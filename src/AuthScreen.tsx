import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Icon } from "./components";
import { colors as c } from "./theme";
import { login, loginAsDemo, loginAsGuest, signup } from "./auth/authStorage";
import { UserProfile } from "./auth/types";

export function AuthScreen({
  onSuccess,
}: {
  onSuccess: (user: UserProfile) => void;
}) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  const handleSubmit = async () => {
    if (submitting.current) return;
    setError("");

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match. Please recheck.");
        return;
      }
    }

    submitting.current = true;
    setLoading(true);
    try {
      const res =
        mode === "signup"
          ? await signup(name, email, password)
          : await login(email, password);
      if (res.ok) onSuccess(res.user);
      else setError(res.error);
    } catch {
      setError(
        "We couldn't finish signing you in. Check device storage and try again.",
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  const runQuickLogin = async (action: () => Promise<UserProfile>) => {
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError("");
    try {
      onSuccess(await action());
    } catch {
      setError(
        "We couldn't start your session. Check device storage and try again.",
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safeArea} edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Branding */}
          <View style={s.brandSection}>
            <View style={s.brandIconBox}>
              <Icon name="compass" size={32} color={c.white} />
            </View>
            <Text style={s.brandTitle}>
              CareerPilot <Text style={{ color: "#60A5FA" }}>AI</Text>
            </Text>
            <Text style={s.brandTagline}>
              Evaluate, optimize, and elevate your career journey.
            </Text>
          </View>

          {/* Auth Card */}
          <View style={s.card}>
            {/* Mode Switcher Tabs */}
            <View style={s.tabSwitcher}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  selected: mode === "login",
                  disabled: loading,
                }}
                disabled={loading}
                onPress={() => {
                  setMode("login");
                  setError("");
                }}
                style={[s.tabButton, mode === "login" && s.tabButtonActive]}
              >
                <Text
                  style={[s.tabText, mode === "login" && s.tabTextActive]}
                >
                  Log In
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  selected: mode === "signup",
                  disabled: loading,
                }}
                disabled={loading}
                onPress={() => {
                  setMode("signup");
                  setError("");
                }}
                style={[s.tabButton, mode === "signup" && s.tabButtonActive]}
              >
                <Text
                  style={[s.tabText, mode === "signup" && s.tabTextActive]}
                >
                  Create Account
                </Text>
              </Pressable>
            </View>

            {/* Error Message */}
            {error ? (
              <View style={s.errorBox}>
                <Icon name="alert-circle" size={17} color="#DC2626" />
                <Text style={s.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Form Fields */}
            <View style={{ gap: 14 }}>
              {mode === "signup" && (
                <View style={s.fieldGroup}>
                  <Text style={s.label}>Full Name</Text>
                  <View style={s.inputWrapper}>
                    <Icon name="user" size={18} color="#8293AD" />
                    <TextInput
                      accessibilityLabel="Full name"
                      style={s.input}
                      placeholder="e.g. Alex Morgan"
                      placeholderTextColor="#94A3B8"
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                      autoCorrect={false}
                      editable={!loading}
                      returnKeyType="next"
                    />
                  </View>
                </View>
              )}

              <View style={s.fieldGroup}>
                <Text style={s.label}>Email Address</Text>
                <View style={s.inputWrapper}>
                  <Icon name="mail" size={18} color="#8293AD" />
                  <TextInput
                    accessibilityLabel="Email address"
                    style={s.input}
                    placeholder="you@example.com"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                    returnKeyType="next"
                  />
                </View>
              </View>

              <View style={s.fieldGroup}>
                <Text style={s.label}>Password</Text>
                <View style={s.inputWrapper}>
                  <Icon name="lock" size={18} color="#8293AD" />
                  <TextInput
                    accessibilityLabel="Password"
                    style={s.input}
                    placeholder={
                      mode === "signup"
                        ? "At least 6 characters"
                        : "Enter your password"
                    }
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                    returnKeyType={mode === "signup" ? "next" : "done"}
                    onSubmitEditing={() => {
                      if (mode === "login") void handleSubmit();
                    }}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onPress={() => setShowPassword(!showPassword)}
                    style={s.eyeButton}
                  >
                    <Icon
                      name={showPassword ? "eye-off" : "eye"}
                      size={18}
                      color="#8293AD"
                    />
                  </Pressable>
                </View>
              </View>

              {mode === "signup" && (
                <View style={s.fieldGroup}>
                  <Text style={s.label}>Confirm Password</Text>
                  <View style={s.inputWrapper}>
                    <Icon name="shield" size={18} color="#8293AD" />
                    <TextInput
                      accessibilityLabel="Confirm password"
                      style={s.input}
                      placeholder="Re-enter your password"
                      placeholderTextColor="#94A3B8"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!loading}
                      returnKeyType="done"
                      onSubmitEditing={() => void handleSubmit()}
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Submit Button */}
            <View style={{ marginTop: 8 }}>
              {loading ? (
                <View style={s.loadingBox}>
                  <ActivityIndicator accessibilityLabel="Signing in" color={c.primary} />
                  <Text accessibilityLiveRegion="polite" style={s.loadingText}>Please wait…</Text>
                </View>
              ) : (
                <Button
                  title={
                    mode === "login"
                      ? "Log In to CareerPilot"
                      : "Create My Account"
                  }
                  icon={mode === "login" ? "log-in" : "check"}
                  onPress={() => void handleSubmit()}
                />
              )}
            </View>

            {/* Divider */}
            <View style={s.dividerRow}>
              <View style={s.dividerLine} />
              <Text style={s.dividerText}>OR</Text>
              <View style={s.dividerLine} />
            </View>

            {/* One-Click Demo Login (Teacher / Reviewer) */}
            <Pressable
              accessibilityRole="button"
              onPress={() => void runQuickLogin(loginAsDemo)}
              disabled={loading}
              style={({ pressed }) => [
                s.demoLoginBtn,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Icon name="zap" size={18} color={c.primary} />
              <View style={{ flex: 1 }}>
                <Text style={s.demoLoginTitle}>
                  Quick Demo Login (1-Click)
                </Text>
                <Text style={s.demoLoginSub}>
                  Grade & review immediately as Alex Morgan
                </Text>
              </View>
              <Icon name="arrow-right" size={16} color={c.primary} />
            </Pressable>

            {/* Guest Access Link */}
            <Pressable
              accessibilityRole="button"
              onPress={() => void runQuickLogin(loginAsGuest)}
              disabled={loading}
              style={s.guestLink}
            >
              <Text style={s.guestText}>
                Skip for now — <Text style={s.guestHighlight}>Continue as Guest</Text>
              </Text>
            </Pressable>

            {/* Security Guarantee Note */}
            <View style={s.securityNote}>
              <Icon name="lock" size={14} color="#64748B" />
              <Text style={s.securityText}>
                Local & Private: Your profile and applications stay on this device.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0D2552",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 36,
  },
  brandSection: {
    alignItems: "center",
    marginBottom: 28,
  },
  brandIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: c.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: c.white,
    letterSpacing: -0.6,
  },
  brandTagline: {
    fontSize: 13,
    color: "#C5D9FC",
    marginTop: 6,
    textAlign: "center",
    maxWidth: 320,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: c.white,
    borderRadius: 24,
    padding: 28,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  tabSwitcher: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    padding: 4,
    marginBottom: 6,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: c.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  tabTextActive: {
    color: c.ink,
    fontWeight: "700",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#FEE2E2",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  errorText: {
    fontSize: 12,
    color: "#B91C1C",
    flex: 1,
    fontWeight: "500",
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: c.ink,
    letterSpacing: 0.2,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: c.ink,
    height: "100%",
  },
  eyeButton: {
    padding: 6,
  },
  loadingBox: {
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  loadingText: { color: c.muted, fontSize: 12 },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dividerText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    letterSpacing: 0.8,
  },
  demoLoginBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#BFDBFE",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  demoLoginTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: c.primary,
  },
  demoLoginSub: {
    fontSize: 11,
    color: "#475569",
    marginTop: 2,
  },
  guestLink: {
    alignItems: "center",
    paddingVertical: 6,
  },
  guestText: {
    fontSize: 12,
    color: "#64748B",
  },
  guestHighlight: {
    color: c.primary,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  securityText: {
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
  },
});
