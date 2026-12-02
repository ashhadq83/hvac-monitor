import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { fetchTechnicians } from "../api";
import Icon from "../components/Icon";
import TechnicianCard from "../components/TechnicianCard";
import {
  COLORS,
  COLORS_SOFT,
  FONT_SIZES,
  RADII,
  SHADOWS,
  SPACING,
  THEME,
} from "../theme";
import { Technician } from "../types";

const ALL = "All";

export default function ContactsScreen({ baseUrl }: { baseUrl: string }) {
  const [list, setList] = useState<Technician[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<string>(ALL);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchTechnicians(baseUrl)
      .then((data) => {
        if (!cancelled) {
          setList(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Cannot load the contact list. Check the address on the Settings page.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [baseUrl]);

  const specialties = useMemo(() => {
    const seen: string[] = [];
    list.forEach((t) =>
      (t.specialties ?? []).forEach((s) => {
        if (seen.indexOf(s) === -1) {
          seen.push(s);
        }
      }),
    );
    return [ALL, ...seen];
  }, [list]);

  const visible = useMemo(
    () =>
      filter === ALL
        ? list
        : list.filter((t) => (t.specialties ?? []).indexOf(filter) !== -1),
    [list, filter],
  );

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headerBody}>
          <Text style={styles.subtitle}>Local specialists, one tap away</Text>
          <Text style={styles.title}>HVAC technicians</Text>
        </View>
        <View style={styles.locationPill}>
          <Icon name="pin" size={14} color={THEME.accent} />
          <Text style={styles.locationText}>Calgary</Text>
        </View>
      </View>

      {specialties.length > 2 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
          contentContainerStyle={styles.chipContent}
        >
          {specialties.map((s) => {
            const active = s === filter;
            return (
              <TouchableOpacity
                key={s}
                onPress={() => setFilter(s)}
                activeOpacity={0.85}
                style={[
                  styles.filterChip,
                  active ? styles.filterChipActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active ? styles.filterTextActive : null,
                  ]}
                >
                  {s}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : null}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={THEME.accent}
          style={styles.loader}
        />
      ) : null}

      {error ? (
        <View style={styles.errorBox}>
          <View style={styles.errorDot} />
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : null}

      {!loading && !error ? (
        <Text style={styles.count}>
          {visible.length} {visible.length === 1 ? "technician" : "technicians"}
        </Text>
      ) : null}

      {visible.map((t) => (
        <TechnicianCard key={t.id} technician={t} />
      ))}

      {!loading && !error && visible.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No technicians to show</Text>
          <Text style={styles.emptyText}>
            Pick a different specialty, or add contacts to the list on the
            backend.
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: SPACING.sm, paddingBottom: 32 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  headerBody: { flex: 1 },
  subtitle: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
  },
  title: {
    color: THEME.text,
    fontSize: FONT_SIZES.heading + 6,
    fontWeight: "700",
    letterSpacing: -0.8,
    marginTop: 2,
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.panel,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    ...SHADOWS.card,
  },
  locationText: {
    color: THEME.text,
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
    marginLeft: 6,
  },
  chipScroll: { flexGrow: 0, marginBottom: SPACING.md, marginHorizontal: -20 },
  chipContent: { paddingHorizontal: 20, paddingVertical: SPACING.sm },
  filterChip: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  filterChipActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
    ...SHADOWS.glow,
  },
  filterText: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  filterTextActive: { color: THEME.onAccent },
  loader: { marginVertical: 40 },
  count: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
    marginTop: SPACING.xs,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS_SOFT.CRITICAL,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  errorDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.CRITICAL,
    marginTop: 5,
    marginRight: SPACING.md,
  },
  error: {
    flex: 1,
    color: COLORS.CRITICAL,
    fontSize: FONT_SIZES.small,
    lineHeight: 19,
  },
  empty: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    marginTop: SPACING.md,
    ...SHADOWS.card,
  },
  emptyTitle: {
    color: THEME.text,
    fontSize: FONT_SIZES.body + 1,
    fontWeight: "700",
  },
  emptyText: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    lineHeight: 19,
    marginTop: SPACING.xs,
  },
});
