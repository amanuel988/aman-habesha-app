import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import TopNavMenu from "../components/TopNavMenu";
import {
  APP_VERSION,
  buildFullCsvReport,
  ClientInfo,
  HealthRecord,
  loadClientInfo,
  loadRecords,
  loadThemeMode,
  saveRecords,
  ThemeMode,
} from "../data/healthStorage";

export default function HistoryScreen() {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");
  const [client, setClient] = useState<ClientInfo>({
    fullName: "",
    phone: "",
    age: "",
    weight: "",
    hba1c3Month: "",
    eyeStatus: "",
    kidneyStatus: "",
    cholesterolInfo: "",
  });

  const isDark = themeMode === "dark";
  const bg = isDark ? "#09090B" : "#F4F6FA";
  const cardBg = isDark ? "#141418" : "#FFFFFF";
  const innerBg = isDark ? "#09090B" : "#F9FAFB";
  const border = isDark ? "#2A2A35" : "#D1D5DB";
  const text = isDark ? "#FAFAFA" : "#111827";
  const subtext = isDark ? "#A1A1AA" : "#4B5563";
  const accent = isDark ? "#F59E0B" : "#D97706";

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([loadRecords(), loadClientInfo(), loadThemeMode()]).then(
        ([data, c, t]) => {
          if (!active) return;
          setRecords(data);
          setClient(c);
          setThemeMode(t);
        },
      );
      return () => {
        active = false;
      };
    }, []),
  );

  const handleExportCsv = async () => {
    try {
      const csv = buildFullCsvReport(client, records);
      await Share.share({
        message: csv,
        title: `ET_CARE_${APP_VERSION}_Client_And_History.csv`,
      });
    } catch {
      Alert.alert("ማጋራት አልተቻለም", "እባክዎ እንደገና ይሞክሩ።");
    }
  };

  const handleDeleteRecord = (id: string) => {
    Alert.alert("መዝገብ ሰርዝ", "ይህንን የጤና መዝገብ ማጥፋት ይፈልጋሉ?", [
      { text: "አይ", style: "cancel" },
      {
        text: "አዎ፣ ሰርዝ",
        style: "destructive",
        onPress: async () => {
          const updated = records.filter((item) => item.id !== id);
          setRecords(updated);
          await saveRecords(updated);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/history" />

        <View style={styles.headerRow}>
          <View style={styles.flex1}>
            <Text style={[styles.title, { color: accent }]}>
              ታሪክ ({APP_VERSION}) — ({records.length})
            </Text>
            <Text style={[styles.subtitle, { color: subtext }]}>
              የኢትዮጵያ ቀን፣ የልኬታ ሁኔታ፣ የመድሃኒት ዓይነት እና ስኳር/BP መዝገብ
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.exportBtn, { backgroundColor: accent }]}
            onPress={handleExportCsv}
          >
            <Text style={styles.exportBtnText}>CSV አውጣ</Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: cardBg, borderColor: border },
          ]}
        >
          {records.length === 0 ? (
            <Text style={[styles.emptyText, { color: subtext }]}>
              እስካሁን የተመዘገበ የጤና መረጃ የለም። በዋና ገጽ ላይ ያስገቡ።
            </Text>
          ) : (
            records.map((item) => (
              <View
                key={item.id}
                style={[styles.recordItem, { borderTopColor: border }]}
              >
                <View style={styles.recordHeader}>
                  <View style={styles.flex1}>
                    <Text style={[styles.ethDateText, { color: accent }]}>
                      📅 {item.ethiopianDate || "የኢትዮጵያ ቀን አልተመዘገበም"}
                      {item.isPastEntry ? " (ያለፈ መረጃ)" : ""}
                    </Text>
                    <Text style={[styles.recordTime, { color: subtext }]}>
                      {item.time}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDeleteRecord(item.id)}>
                    <Text style={styles.deleteText}>ሰርዝ</Text>
                  </TouchableOpacity>
                </View>

                <Text style={[styles.timingMeta, { color: text }]}>
                  🕒 ሁኔታ፦ {item.timing || "-"} | 💊 መድሃኒት፦{" "}
                  {item.medCategory || "-"}
                </Text>

                {item.sugar ? (
                  <Text style={[styles.recordText, { color: text }]}>
                    ስኳር፦ {item.sugar} mg/dL
                  </Text>
                ) : null}

                {item.systolic || item.diastolic ? (
                  <View
                    style={[
                      styles.bpBox,
                      { backgroundColor: innerBg, borderColor: border },
                    ]}
                  >
                    <Text style={[styles.bpLabel, { color: text }]}>
                      ደም ግፊት፦ {item.systolic || "-"}/{item.diastolic || "-"}{" "}
                      mmHg
                    </Text>
                    <Text style={[styles.bpDetail, { color: subtext }]}>
                      - Systolic (የላይኛው ግፊት)፦ {item.systolic || "-"} mmHg
                    </Text>
                    <Text style={[styles.bpDetail, { color: subtext }]}>
                      - Diastolic (የታችኛው ግፊት)፦ {item.diastolic || "-"} mmHg
                    </Text>
                  </View>
                ) : null}

                {item.medications && item.medications.length > 0 ? (
                  <Text style={[styles.recordMeta, { color: accent }]}>
                    የተመረጡ መድሃኒቶች፦ {item.medications.join(", ")}
                  </Text>
                ) : null}

                {item.note ? (
                  <Text style={[styles.recordNote, { color: text }]}>
                    ተጨማሪ ማስታወሻ፦ {item.note}
                  </Text>
                ) : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 36 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  flex1: { flex: 1 },
  title: { fontSize: 22, fontWeight: "900" },
  subtitle: { fontSize: 12.5, marginTop: 4 },
  exportBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  exportBtnText: { color: "#09090B", fontWeight: "800", fontSize: 13 },
  card: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  emptyText: { fontSize: 14 },
  recordItem: {
    borderTopWidth: 1,
    paddingVertical: 12,
    gap: 6,
  },
  recordHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  ethDateText: { fontSize: 13.5, fontWeight: "800" },
  recordTime: { fontSize: 12, marginTop: 1 },
  deleteText: { fontSize: 13, color: "#F87171", fontWeight: "700" },
  timingMeta: { fontSize: 13, fontWeight: "600" },
  recordText: { fontSize: 15, fontWeight: "700" },
  bpBox: {
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    gap: 2,
  },
  bpLabel: { fontSize: 14, fontWeight: "600" },
  bpDetail: { fontSize: 13 },
  recordMeta: { fontSize: 13, fontWeight: "600" },
  recordNote: { fontSize: 13 },
});
