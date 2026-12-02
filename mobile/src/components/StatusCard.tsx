import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  COLORS,
  COLORS_SOFT,
  FONT_SIZES,
  RADII,
  SHADOWS,
  SPACING,
  THEME,
} from "../theme";
import { Level } from "../types";
import Icon, { IconName } from "./Icon";

interface Props {
  label: string;
  value: string;
  level: Level;
  icon?: IconName;
}

const FILLED: Record<Level, number> = { NORMAL: 1, WARNING: 2, CRITICAL: 3 };
const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export default function StatusCard({
  label,
  value,
  level,
  icon = "pulse",
}: Props) {
  const [number, ...rest] = value.split(" ");
  const unit = rest.join(" ");

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.tile, { backgroundColor: COLORS_SOFT[level] }]}>
          <Icon name={icon} size={22} color={COLORS[level]} />
        </View>

        <View style={styles.mid}>
          <Text style={styles.label}>{label}</Text>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: COLORS[level] }]} />
            <Text style={[styles.status, { color: COLORS[level] }]}>
              {titleCase(level)}
            </Text>
          </View>
        </View>

        <Text style={styles.value}>
          {number}
          {unit ? <Text style={styles.unit}> {unit}</Text> : null}
        </Text>
      </View>

      {/* Severity meter: one, two or three segments lit */}
      <View style={styles.meter}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[
              styles.segment,
              {
                backgroundColor: i < FILLED[level] ? COLORS[level] : THEME.tint,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  row: { flexDirection: "row", alignItems: "center" },
  tile: {
    width: 52,
    height: 52,
    borderRadius: RADII.md,
    alignItems: "center",
    justifyContent: "center",
  },
  mid: { flex: 1, marginLeft: SPACING.md },
  label: {
    color: THEME.text,
    fontSize: FONT_SIZES.body + 1,
    fontWeight: "600",
  },
  statusRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  dot: { width: 6, height: 6, borderRadius: RADII.pill, marginRight: 6 },
  status: { fontSize: FONT_SIZES.small, fontWeight: "600" },
  value: {
    color: THEME.text,
    fontSize: FONT_SIZES.heading,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  unit: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
    letterSpacing: 0,
  },
  meter: { flexDirection: "row", marginTop: SPACING.lg },
  segment: { flex: 1, height: 5, borderRadius: RADII.pill, marginRight: 6 },
});
