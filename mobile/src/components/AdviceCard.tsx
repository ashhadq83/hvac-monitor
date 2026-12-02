import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { FONT_SIZES, RADII, SHADOWS, SPACING, THEME } from "../theme";
import { Advice } from "../types";
import Icon from "./Icon";
import TechnicianCard from "./TechnicianCard";

export default function AdviceCard({ advice }: { advice: Advice }) {
  return (
    <View style={styles.box}>
      <View style={styles.header}>
        <View style={styles.headerTile}>
          <Icon name="wind" size={22} color={THEME.accent} />
        </View>
        <View style={styles.headerBody}>
          <Text style={styles.head}>{advice.headline}</Text>
          <Text style={styles.source}>Advice from {advice.source}</Text>
        </View>
      </View>

      <Text style={styles.text}>{advice.explanation}</Text>

      {advice.actions.map((action, index) => (
        <View key={index} style={styles.actionRow}>
          <View style={styles.step}>
            <Text style={styles.stepText}>{index + 1}</Text>
          </View>
          <Text style={styles.actionText}>{action}</Text>
        </View>
      ))}

      {advice.urgency ? (
        <View style={styles.urgencyPill}>
          <View style={styles.urgencyDot} />
          <Text style={styles.urgency}>Urgency: {advice.urgency}</Text>
        </View>
      ) : null}

      {advice.technician ? (
        <>
          <View style={styles.divider} />
          <Text style={styles.contactLabel}>Who to contact</Text>
          <TechnicianCard technician={advice.technician} highlight />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    marginTop: SPACING.sm,
    ...SHADOWS.card,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  headerTile: {
    width: 48,
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: THEME.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBody: { flex: 1, marginLeft: SPACING.md },
  head: {
    color: THEME.text,
    fontSize: FONT_SIZES.title,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  source: { color: THEME.muted, fontSize: FONT_SIZES.small, marginTop: 2 },
  text: {
    color: THEME.text,
    fontSize: FONT_SIZES.body,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: SPACING.md,
  },
  step: {
    width: 24,
    height: 24,
    borderRadius: RADII.pill,
    backgroundColor: THEME.tint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
    marginTop: 1,
  },
  stepText: {
    color: THEME.accentDark,
    fontSize: FONT_SIZES.caption + 1,
    fontWeight: "700",
  },
  actionText: {
    flex: 1,
    color: THEME.text,
    fontSize: FONT_SIZES.body,
    lineHeight: 22,
  },
  urgencyPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: THEME.tint,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.xs,
  },
  urgencyDot: {
    width: 7,
    height: 7,
    borderRadius: RADII.pill,
    backgroundColor: THEME.accent,
    marginRight: SPACING.sm,
  },
  urgency: {
    color: THEME.accentDark,
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: THEME.border,
    marginTop: SPACING.xl,
  },
  contactLabel: {
    color: THEME.text,
    fontSize: FONT_SIZES.body + 1,
    fontWeight: "700",
    marginTop: SPACING.lg,
  },
});
