import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { fetchStatus } from "../api";
import Icon from "../components/Icon";
import { DEFAULT_BACKEND_URL } from "../config";
import {
  COLORS,
  COLORS_SOFT,
  FONT_SIZES,
  RADII,
  SHADOWS,
  SPACING,
  THEME,
} from "../theme";

interface Props {
  baseUrl: string;
  onChange: (url: string) => void;
}

type Result = "idle" | "testing" | "ok" | "error";

export default function SettingsScreen({ baseUrl, onChange }: Props) {
  const [draft, setDraft] = useState<string>(baseUrl);
  const [message, setMessage] = useState<string>("");
  const [result, setResult] = useState<Result>("idle");
  const [focused, setFocused] = useState<boolean>(false);

  const clean = (value: string) => value.trim().replace(/\/$/, "");

  const save = async () => {
    const url = clean(draft);
    setResult("testing");
    setMessage("Testing...");
    try {
      await fetchStatus(url);
      onChange(url);
      setResult("ok");
      setMessage("Connected. Address saved for this session.");
    } catch (e) {
      setResult("error");
      setMessage(
        "Could not connect to that address. Check the Pi IP, the port (5000) and the Wi-Fi.",
      );
    }
  };

  const boxColor =
    result === "ok"
      ? COLORS_SOFT.NORMAL
      : result === "error"
        ? COLORS_SOFT.CRITICAL
        : THEME.tint;
  const textColor =
    result === "ok"
      ? COLORS.NORMAL
      : result === "error"
        ? COLORS.CRITICAL
        : THEME.accentDark;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.subtitle}>
          Connect the app to your Raspberry Pi
        </Text>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <View style={styles.tile}>
            <Icon name="sliders" size={22} color={THEME.accent} />
          </View>
          <View style={styles.cardHeadBody}>
            <Text style={styles.cardTitle}>Backend connection</Text>
            <Text style={styles.cardSub} numberOfLines={1}>
              Now using {baseUrl}
            </Text>
          </View>
        </View>

        <Text style={styles.label}>Backend address (Raspberry Pi)</Text>
        <TextInput
          style={[styles.input, focused ? styles.inputFocused : null]}
          value={draft}
          onChangeText={setDraft}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholder="http://192.168.1.50:5000"
          placeholderTextColor={THEME.muted}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={save}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>Test and save</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondary}
          onPress={() => setDraft(DEFAULT_BACKEND_URL)}
        >
          <Text style={styles.secondaryText}>
            Use automatic address ({DEFAULT_BACKEND_URL})
          </Text>
        </TouchableOpacity>

        {message ? (
          <View style={[styles.messageBox, { backgroundColor: boxColor }]}>
            <Text style={[styles.message, { color: textColor }]}>
              {message}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.tip}>
        <View style={styles.tipTile}>
          <Icon name="wind" size={18} color={THEME.accentDark} />
        </View>
        <Text style={styles.tipText}>
          Find the Pi address by running "hostname -I" in the Pi terminal. The
          phone and the Pi must be on the same Wi-Fi.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: SPACING.sm, paddingBottom: 32 },
  header: { marginBottom: SPACING.xl },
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
  card: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    ...SHADOWS.card,
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  tile: {
    width: 48,
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: THEME.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeadBody: { flex: 1, marginLeft: SPACING.md },
  cardTitle: {
    color: THEME.text,
    fontSize: FONT_SIZES.title,
    fontWeight: "700",
  },
  cardSub: { color: THEME.muted, fontSize: FONT_SIZES.small, marginTop: 2 },
  label: {
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: THEME.tint,
    color: THEME.text,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: "transparent",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    fontSize: FONT_SIZES.body + 1,
  },
  inputFocused: { borderColor: THEME.accent, backgroundColor: THEME.white },
  button: {
    backgroundColor: THEME.accent,
    borderRadius: RADII.pill,
    paddingVertical: SPACING.lg,
    marginTop: SPACING.lg,
    alignItems: "center",
    ...SHADOWS.glow,
  },
  buttonText: {
    color: THEME.onAccent,
    fontSize: FONT_SIZES.body + 2,
    fontWeight: "600",
  },
  secondary: {
    padding: SPACING.md,
    marginTop: SPACING.xs,
    alignItems: "center",
  },
  secondaryText: {
    color: THEME.accent,
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  messageBox: {
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  message: {
    textAlign: "center",
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
    lineHeight: 19,
  },
  tip: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xs,
  },
  tipTile: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    backgroundColor: THEME.tint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  tipText: {
    flex: 1,
    color: THEME.muted,
    fontSize: FONT_SIZES.small,
    lineHeight: 20,
    marginTop: 2,
  },
});
