import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_SIZES, RADII, SHADOWS, SPACING, THEME } from "../theme";
import Icon, { IconName } from "./Icon";

export type Tab = "dashboard" | "contacts" | "settings";

const TABS: { key: Tab; label: string; icon: IconName }[] = [
  { key: "dashboard", label: "Dashboard", icon: "grid" },
  { key: "contacts", label: "Contacts", icon: "user" },
  { key: "settings", label: "Settings", icon: "sliders" },
];

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export default function TabBar({ active, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive = active === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.item, isActive ? styles.itemActive : null]}
              onPress={() => onChange(tab.key)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <View
                style={[styles.circle, isActive ? styles.circleActive : null]}
              >
                <Icon
                  name={tab.icon}
                  size={20}
                  color={isActive ? THEME.onAccent : THEME.muted}
                />
              </View>
              {isActive ? <Text style={styles.label}>{tab.label}</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: THEME.panel,
    borderRadius: RADII.pill,
    padding: 8,
    ...SHADOWS.floating,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADII.pill,
  },
  itemActive: {
    backgroundColor: THEME.tint,
    paddingRight: SPACING.xl,
  },
  circle: {
    width: 48,
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: "#F3F6FB",
    alignItems: "center",
    justifyContent: "center",
  },
  circleActive: {
    backgroundColor: THEME.accent,
    ...SHADOWS.glow,
  },
  label: {
    color: THEME.accentDark,
    fontSize: FONT_SIZES.small + 1,
    fontWeight: "700",
    marginLeft: SPACING.md,
  },
});
