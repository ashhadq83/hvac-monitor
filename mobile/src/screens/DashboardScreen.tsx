import React, { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AdviceCard from "../components/AdviceCard";
import StatusCard from "../components/StatusCard";
import { useStatus } from "../hooks/useStatus";
import {
  COLORS,
  COLORS_SOFT,
  FONT_SIZES,
  RADII,
  SHADOWS,
  SPACING,
  THEME,
} from "../theme";

function LivePill({ state }: { state: "live" | "offline" | "connecting" }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const color =
    state === "live"
      ? COLORS.NORMAL
      : state === "offline"
        ? COLORS.CRITICAL
        : THEME.muted;
  const label =
    state === "live" ? "Live" : state === "offline" ? "Offline" : "Connecting";

  return (
    <View style={styles.live}>
      <View style={styles.liveDotWrap}>
        <Animated.View
          style={[
            styles.liveRing,
            {
              backgroundColor: color,
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.45, 0],
              }),
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 2.6],
                  }),
                },
              ],
            },
          ]}
        />
        <View style={[styles.liveDot, { backgroundColor: color }]} />
      </View>
      <Text style={styles.liveText}>{label}</Text>
    </View>
  );
}

export default function DashboardScreen({ baseUrl }: { baseUrl: string }) {
  const { status, error, loading } = useStatus(baseUrl);
  const showAdvice =
    status !== null &&
    status.overall !== "NORMAL" &&
    status.advice.headline !== "";

  // Healthy = the app's signature blue hero banner; problems use the alert color.
  const bannerColor =
    status && status.overall !== "NORMAL"
      ? COLORS[status.overall]
      : THEME.accent;

  const liveState = error ? "offline" : status ? "live" : "connecting";
  const levelName = status
    ? status.overall.charAt(0) + status.overall.slice(1).toLowerCase()
    : "";

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headerBody}>
          <Text style={styles.subtitle}>HVAC Health Monitor</Text>
          <Text style={styles.title}>System overview</Text>
        </View>
        <LivePill state={liveState} />
      </View>

      {loading && !status ? (
        <ActivityIndicator
          size="large"
          color={THEME.accent}
          style={styles.spinner}
        />
      ) : null}

      {error ? (
        <View style={styles.errorBox}>
          <View style={styles.errorDot} />
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : null}

      {status ? (
        <>
          <View style={[styles.bannerShadow, { backgroundColor: bannerColor }]}>
            <View style={styles.banner}>
              <View style={styles.orbBig} />
              <View style={styles.orbSmall} />
              <View style={styles.bannerIcon}>
                <View
                  style={[styles.bannerDot, { backgroundColor: bannerColor }]}
                />
              </View>
              <View style={styles.bannerBody}>
                <Text style={styles.bannerLabel}>{levelName}</Text>
                <Text style={styles.bannerText}>
                  {status.alerts.length > 0
                    ? status.alerts.join("\n")
                    : "System healthy. No alerts."}
                </Text>
              </View>
              {status.alerts.length > 0 ? (
                <View style={styles.countPill}>
                  <Text style={styles.countText}>
                    {status.alerts.length}{" "}
                    {status.alerts.length === 1 ? "alert" : "alerts"}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <Text style={styles.section}>Live sensors</Text>
          <StatusCard
            label="Airflow"
            icon="wind"
            value={
              status.pressure_pa === null
                ? "--"
                : `${status.pressure_pa.toFixed(0)} Pa`
            }
            level={status.pressure_status}
          />
          <StatusCard
            label="Temperature"
            icon="thermo"
            value={
              status.temp_c === null ? "--" : `${status.temp_c.toFixed(1)} °C`
            }
            level={status.temp_status}
          />
          <StatusCard
            label="Vibration"
            icon="pulse"
            value={`${status.vib_events} pulses`}
            level={status.vib_status}
          />

          {showAdvice ? (
            <>
              <Text style={styles.section}>Recommended next steps</Text>
              <AdviceCard advice={status.advice} />
            </>
          ) : null}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: SPACING.sm, paddingBottom: 32 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.xl,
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
  live: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.panel,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    ...SHADOWS.card,
  },
  liveDotWrap: {
    width: 10,
    height: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.sm,
  },
  liveRing: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: RADII.pill,
  },
  liveDot: { width: 8, height: 8, borderRadius: RADII.pill },
  liveText: {
    color: THEME.text,
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  spinner: { marginVertical: 40 },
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
  bannerShadow: {
    borderRadius: RADII.xl,
    marginBottom: SPACING.xl,
    ...SHADOWS.glow,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADII.xl,
    overflow: "hidden",
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  orbBig: {
    position: "absolute",
    right: -40,
    top: -60,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: THEME.white,
    opacity: 0.12,
  },
  orbSmall: {
    position: "absolute",
    right: 60,
    bottom: -50,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: THEME.white,
    opacity: 0.1,
  },
  bannerIcon: {
    width: 48,
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: THEME.white,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  bannerDot: { width: 16, height: 16, borderRadius: RADII.pill },
  bannerBody: { flex: 1 },
  bannerLabel: {
    color: THEME.onAccent,
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
    opacity: 0.85,
  },
  bannerText: {
    color: THEME.onAccent,
    fontSize: FONT_SIZES.body + 1,
    fontWeight: "600",
    marginTop: 2,
    lineHeight: 21,
  },
  countPill: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    marginLeft: SPACING.sm,
  },
  countText: {
    color: THEME.onAccent,
    fontSize: FONT_SIZES.caption + 1,
    fontWeight: "700",
  },
  section: {
    color: THEME.text,
    fontSize: FONT_SIZES.title,
    fontWeight: "700",
    letterSpacing: -0.3,
    marginBottom: SPACING.md,
    marginTop: SPACING.xs,
  },
});
