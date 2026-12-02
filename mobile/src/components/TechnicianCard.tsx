import React from "react";
import {
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
import Icon from "./Icon";

interface Props {
  technician: Technician;
  highlight?: boolean;
}

// Optional fields that a cloud lookup can provide; the card shows them when present.
type Extra = {
  rating?: number;
  reviews?: number;
  address?: string;
  distance_km?: number;
  open_now?: boolean;
};

export function callNumber(phone: string): void {
  Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, "")}`);
}

// Added helper for website
export function openWebsite(url: string): void {
  const formattedUrl = url.startsWith("http") ? url : `https://${url}`;
  Linking.openURL(formattedUrl);
}

// Added helper for email
export function sendEmail(email: string): void {
  Linking.openURL(`mailto:${email}`);
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

export default function TechnicianCard({ technician, highlight }: Props) {
  const t = technician as Technician & Extra;
  const specialties = t.specialties ?? [];
  const hasPhone = t.phone && t.phone !== "Phone not listed";

  return (
    <View style={[styles.box, highlight ? styles.highlight : null]}>
      <View style={styles.head}>
        <View style={[styles.avatar, highlight ? styles.avatarOnTint : null]}>
          <Text style={styles.avatarText}>{initials(t.name)}</Text>
        </View>
        <View style={styles.headBody}>
          <Text style={styles.name} numberOfLines={2}>
            {t.name}
          </Text>
          {t.address ? (
            <View style={styles.addressRow}>
              <Icon name="pin" size={13} color={THEME.muted} />
              <Text style={styles.address} numberOfLines={1}>
                {t.address}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {specialties.length > 0 ? (
        <View style={styles.chipRow}>
          {specialties.map((s) => (
            <View
              key={s}
              style={[styles.chip, highlight ? styles.chipOnTint : null]}
            >
              <Text style={styles.chipText}>{s}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {t.rating !== undefined ||
      t.distance_km !== undefined ||
      t.open_now !== undefined ? (
        <View style={styles.metaRow}>
          {t.rating !== undefined ? (
            <Text style={styles.meta}>
              <Text style={styles.star}>★</Text> {t.rating.toFixed(1)}
              {t.reviews ? ` (${t.reviews})` : ""}
            </Text>
          ) : null}
          {t.distance_km !== undefined ? (
            <Text style={styles.meta}>{t.distance_km.toFixed(1)} km away</Text>
          ) : null}
          {t.open_now !== undefined ? (
            <View
              style={[
                styles.openPill,
                {
                  backgroundColor: t.open_now
                    ? COLORS_SOFT.NORMAL
                    : COLORS_SOFT.CRITICAL,
                },
              ]}
            >
              <Text
                style={[
                  styles.openText,
                  { color: t.open_now ? COLORS.NORMAL : COLORS.CRITICAL },
                ]}
              >
                {t.open_now ? "Open now" : "Closed"}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {t.note ? <Text style={styles.note}>{t.note}</Text> : null}

      {/* BUTTON ROW */}
      <View style={styles.buttonRow}>
        {/* CALL BUTTON (Only shows if a real number exists) */}
        {hasPhone && (
          <TouchableOpacity
            style={[styles.button, styles.buttonHalf]}
            onPress={() => callNumber(t.phone)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`Call ${t.name}`}
          >
            <Icon name="phone" size={16} color={THEME.onAccent} />
            <Text style={styles.buttonText}>Call</Text>
          </TouchableOpacity>
        )}

        {/* WEBSITE BUTTON */}
        {t.website && (
          <TouchableOpacity
            style={[
              styles.button,
              styles.buttonHalf,
              hasPhone ? styles.buttonSecondary : null,
            ]}
            onPress={() => openWebsite(t.website!)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`Visit ${t.name} website`}
          >
            <Icon
              name="grid"
              size={16}
              color={hasPhone ? THEME.accent : THEME.onAccent}
            />
            <Text
              style={[
                styles.buttonText,
                hasPhone ? styles.buttonTextSecondary : null,
              ]}
            >
              Website
            </Text>
          </TouchableOpacity>
        )}

        {/* EMAIL BUTTON */}
        {t.email && (
          <TouchableOpacity
            style={[styles.button, styles.buttonFull]}
            onPress={() => sendEmail(t.email!)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`Email ${t.name}`}
          >
            <Icon name="user" size={16} color={THEME.onAccent} />
            <Text style={styles.buttonText}>Email</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginTop: SPACING.md,
    ...SHADOWS.card,
  },
  highlight: { backgroundColor: THEME.tint, shadowOpacity: 0, elevation: 0 },
  head: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: RADII.pill,
    backgroundColor: THEME.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarOnTint: { backgroundColor: THEME.white },
  avatarText: {
    color: THEME.accentDark,
    fontSize: FONT_SIZES.body + 1,
    fontWeight: "700",
  },
  headBody: { flex: 1, marginLeft: SPACING.md },
  name: { color: THEME.text, fontSize: FONT_SIZES.title, fontWeight: "700" },
  addressRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  address: {
    flex: 1,
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    marginLeft: 6,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", marginTop: SPACING.md },
  chip: {
    backgroundColor: THEME.tint,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    marginRight: 6,
    marginBottom: 6,
  },
  chipOnTint: { backgroundColor: THEME.white },
  chipText: {
    color: THEME.accentDark,
    fontSize: FONT_SIZES.caption + 1,
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: SPACING.xs,
  },
  meta: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
    marginRight: SPACING.md,
  },
  star: { color: COLORS.WARNING },
  openPill: {
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 3,
  },
  openText: { fontSize: FONT_SIZES.caption + 1, fontWeight: "600" },
  note: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.sm,
    lineHeight: 19,
  },

  // UPDATED STYLES FOR BUTTONS
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: THEME.accent,
    borderRadius: RADII.pill,
    paddingVertical: SPACING.md, // Slightly smaller than before to fit side-by-side
    ...SHADOWS.glow,
  },
  buttonHalf: {
    flex: 1, // Takes up 50% minus gap
  },
  buttonFull: {
    width: "100%",
    marginTop: SPACING.xs,
  },
  buttonSecondary: {
    backgroundColor: THEME.panel,
    borderWidth: 1,
    borderColor: THEME.accent,
    shadowOpacity: 0, // Remove glow for secondary button
    elevation: 0,
  },
  buttonText: {
    color: THEME.onAccent,
    fontSize: FONT_SIZES.body,
    fontWeight: "600",
    marginLeft: SPACING.sm,
  },
  buttonTextSecondary: {
    color: THEME.accent,
  },
});
