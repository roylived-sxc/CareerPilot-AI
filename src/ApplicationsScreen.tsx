import React, { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Application, statistics, statuses, Status } from "./model";
import { Badge, Button, Card, DemoNote, Icon } from "./components";
import { CompanyMark, PageHeading } from "./shared";
import { st } from "./styles";
import { colors as c } from "./theme";
export function ApplicationsScreen({
  wide,
  applications,
  edit,
  add,
}: {
  wide: boolean;
  applications: Application[];
  edit: (a: Application) => void;
  add: () => void;
}) {
  const [filter, setFilter] = useState<Status | "All">("All");
  const [search, setSearch] = useState("");
  const stats = statistics(applications);
  const visible = applications.filter(
    (a) =>
      (filter === "All" || a.status === filter) &&
      `${a.company} ${a.title}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <View style={st.pageHeading}>
        <PageHeading
          compact
          eyebrow="03 / TRACK"
          title="Applications"
          subtitle="Track and manage your job applications."
        />
        <Button title="Add application" icon="plus" onPress={add} />
      </View>
      <View style={st.pipeline}>
        {[
          { label: "total", value: stats.total },
          { label: "active", value: stats.active },
          { label: "interviews", value: stats.interviews },
          { label: "offers", value: stats.offers },
        ].map((x) => (
          <View key={x.label} style={st.pipelineItem}>
            <Text style={st.pipelineValue}>{x.value}</Text>
            <Text style={st.footnote}>{x.label}</Text>
          </View>
        ))}
      </View>
      <View style={st.searchBar}>
        <Icon name="search" size={18} color={c.muted} />
        <TextInput
          accessibilityLabel="Search applications"
          placeholder="Search by company or role"
          placeholderTextColor={c.muted}
          value={search}
          onChangeText={setSearch}
          style={st.searchInput}
        />
        {search !== "" && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            style={{
              minWidth: 44,
              minHeight: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={() => setSearch("")}
          >
            <Icon name="x" size={18} />
          </Pressable>
        )}
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={st.filters}
      >
        {(["All", ...statuses] as const).map((status) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: filter === status }}
            key={status}
            onPress={() => setFilter(status)}
            style={[st.filter, filter === status && st.activeFilter]}
          >
            <Text
              style={[st.filterText, filter === status && { color: c.white }]}
            >
              {status}{" "}
              <Text style={{ opacity: 0.65 }}>
                {status === "All"
                  ? applications.length
                  : applications.filter((a) => a.status === status).length}
              </Text>
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={st.applicationGrid}>
        {visible.length ? (
          visible.map((app) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit ${app.title} at ${app.company}`}
              key={app.id}
              onPress={() => edit(app)}
              style={{ width: wide ? "48.9%" : "100%" }}
            >
              <Card style={{ gap: 17 }}>
                <View style={st.rowBetween}>
                  <CompanyMark name={app.company} />
                  <Badge status={app.status} />
                </View>
                <View style={{ gap: 6 }}>
                  <Text style={st.applicationTitle}>{app.title}</Text>
                  <Text style={st.body}>
                    {app.company} <Text style={{ color: "#94A3B8" }}> / </Text>{" "}
                    {app.location || "Location not specified"}
                  </Text>
                </View>
                <View style={st.divider} />
                <View style={st.rowBetween}>
                  <View style={st.inline}>
                    <Icon name="calendar" size={13} color={c.muted} />
                    <Text style={st.footnote}>{app.date}</Text>
                  </View>
                  <View style={st.inline}>
                    {app.score !== null && (
                      <Text style={st.matchScore}>{app.score}% match</Text>
                    )}
                    <Icon name="arrow-up-right" size={17} color={c.primary} />
                  </View>
                </View>
              </Card>
            </Pressable>
          ))
        ) : (
          <Card style={{ width: "100%", alignItems: "center", padding: 40 }}>
            <Icon name="inbox" size={34} color={c.muted} />
            <Text style={st.sectionTitle}>No opportunities here yet</Text>
            <Text style={st.body}>
              {search || filter !== "All"
                ? "Try a different search or status filter."
                : "Save a role and take your next step."}
            </Text>
            <Button title="Add an application" onPress={add} />
          </Card>
        )}
      </View>
      <DemoNote text="Starts with sample applications. All additions and edits are saved on this device." />
    </>
  );
}
