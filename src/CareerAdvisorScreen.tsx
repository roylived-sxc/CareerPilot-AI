/**
 * Career Advisor Screen
 *
 * Shows AI-generated career advice based on the user's application history
 * and resume. Renders skills to learn, role advice, application tips and
 * a market insight card.
 */

import React, { useState } from "react";
import {
  ActivityIndicator,
  Text,
  View,
} from "react-native";
import { Application, Resume } from "./model";
import { Button, Card, DemoBanner, DemoNote, Icon } from "./components";
import { PageHeading } from "./shared";
import { st } from "./styles";
import { colors as c } from "./theme";
import { getCareerAdvice, CareerAdvice } from "./ai/careerAdvisor";
import { isDemoMode } from "./ai/gemini";

function AdviceCard({
  icon,
  title,
  children,
  color,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
  color: string;
}) {
  return (
    <Card>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 11,
            backgroundColor: color,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={icon as any} size={18} color={c.primary} />
        </View>
        <Text style={st.quickTitle}>{title}</Text>
      </View>
      {children}
    </Card>
  );
}

export function CareerAdvisorScreen({
  wide,
  applications,
  resume,
}: {
  wide: boolean;
  applications: Application[];
  resume: Resume | null;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [advice, setAdvice] = useState<CareerAdvice | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  const generate = async () => {
    setError("");
    setLoading(true);
    setAdvice(null);
    const demo = await isDemoMode();
    setIsDemo(demo);
    const result = await getCareerAdvice(applications, resume?.text);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
    } else {
      setAdvice(result.advice);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="05 / ADVISE"
        title="Career Advisor"
        subtitle="AI-powered insights based on your unique journey."
      />

      <View style={[st.columns, !wide && { flexDirection: "column" }]}>
        <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
          <Card>
            <Icon name="trending-up" color={c.primary} size={28} />
            <Text style={st.sectionTitle}>Get personalized advice</Text>
            <Text style={st.body}>
              Based on your {applications.length} saved application
              {applications.length !== 1 ? "s" : ""}, AI will suggest what to
              learn next, how to improve your strategy and market insights.
            </Text>
            {!!error && (
              <Text accessibilityRole="alert" style={st.error}>
                {error}
              </Text>
            )}
            <Button
              title={loading ? "Analysing…" : advice ? "Refresh advice" : "Get Career Advice"}
              icon="zap"
              disabled={loading || applications.length === 0}
              onPress={() => void generate()}
            />
            <DemoNote text="Your application data and resume excerpt are sent to the Gemini API to generate advice. No data is stored by us." />
          </Card>

          {applications.length === 0 && (
            <Card style={{ backgroundColor: "#FFF8EC" }}>
              <Icon name="info" color={c.orange} />
              <Text style={[st.body, { color: c.orange }]}>
                Save at least one application to unlock career advice.
              </Text>
            </Card>
          )}
        </View>

        <View style={{ flex: wide ? 1.4 : undefined, gap: 18 }}>
          {loading && (
            <Card style={{ alignItems: "center", padding: 40, gap: 16 }}>
              <ActivityIndicator size="large" color={c.primary} />
              <Text style={st.body}>Analysing your career journey…</Text>
            </Card>
          )}

          {advice && !loading && (
            <>
              {isDemo && <DemoBanner />}
              <AdviceCard icon="book-open" title="Skills to Learn Next" color="#EAF1FF">
                {advice.skillsToLearn.map((skill, i) => (
                  <View
                    key={i}
                    style={{ flexDirection: "row", gap: 10, alignItems: "center" }}
                  >
                    <Icon name="arrow-right" size={14} color={c.primary} />
                    <Text style={[st.body, { flex: 1, fontSize: 14 }]}>
                      {skill}
                    </Text>
                  </View>
                ))}
              </AdviceCard>

              <AdviceCard icon="compass" title="Role Advice" color="#E7EFFF">
                <Text style={st.body}>{advice.roleAdvice}</Text>
              </AdviceCard>

              <AdviceCard icon="target" title="Application Strategy Tips" color="#E5F5ED">
                {advice.applicationTips.map((tip, i) => (
                  <View
                    key={i}
                    style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: c.success,
                        backgroundColor: "#E5F5ED",
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                        borderRadius: 5,
                        marginTop: 2,
                      }}
                    >
                      {i + 1}
                    </Text>
                    <Text style={[st.body, { flex: 1, fontSize: 13 }]}>
                      {tip}
                    </Text>
                  </View>
                ))}
              </AdviceCard>

              <AdviceCard icon="bar-chart-2" title="Market Insight" color="#FFF3DE">
                <Text style={st.body}>{advice.marketInsight}</Text>
              </AdviceCard>
            </>
          )}

          {!advice && !loading && (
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
                <Icon name="compass" size={53} color={c.primary} />
              </View>
              <Text
                style={[st.sectionTitle, { fontSize: 20, textAlign: "center" }]}
              >
                Your career, clearly.
              </Text>
              <Text style={[st.body, { textAlign: "center", maxWidth: 280 }]}>
                Get AI insights tailored to your actual job applications and
                resume.
              </Text>
            </Card>
          )}
        </View>
      </View>
    </>
  );
}
