import React, { useState } from "react";
import { Platform, StatusBar, StyleSheet, View } from "react-native";
import TabBar, { Tab } from "./src/components/TabBar";
import { DEFAULT_BACKEND_URL } from "./src/config";
import ContactsScreen from "./src/screens/ContactsScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import { THEME } from "./src/theme";

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [baseUrl, setBaseUrl] = useState<string>(DEFAULT_BACKEND_URL);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />

      {/* Soft ambient colour behind everything, for depth */}
      <View pointerEvents="none" style={styles.blobTop} />
      <View pointerEvents="none" style={styles.blobBottom} />

      <View style={styles.body}>
        {tab === "dashboard" ? <DashboardScreen baseUrl={baseUrl} /> : null}
        {tab === "contacts" ? <ContactsScreen baseUrl={baseUrl} /> : null}
        {tab === "settings" ? (
          <SettingsScreen baseUrl={baseUrl} onChange={setBaseUrl} />
        ) : null}
      </View>
      <TabBar active={tab} onChange={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: THEME.background,
    paddingTop:
      Platform.OS === "ios" ? 56 : (StatusBar.currentHeight ?? 24) + 12,
  },
  body: { flex: 1, paddingHorizontal: 20 },
  blobTop: {
    position: "absolute",
    top: -110,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: THEME.accentLight,
    opacity: 0.16,
  },
  blobBottom: {
    position: "absolute",
    bottom: 90,
    left: -140,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: THEME.accent,
    opacity: 0.07,
  },
});
