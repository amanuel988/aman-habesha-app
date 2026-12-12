import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import TopNavMenu from "../components/TopNavMenu";
import { HealthRecord, loadRecords, saveRecords } from "../data/healthStorage";

export default function HistoryScreen() {
  const [records, setRecords] = useState<HealthRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadRecords().then((data) => {
        if (active) setRecords(data);
      });
      return () => {
        active = false;
      };
    }, []),
  );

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
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/history" />

        <View style={styles.header}>
          <Text style={styles.title}>የተመዘገቡ ታሪኮች ({records.length})</Text>
          <Text style={styles.subtitle}>
            የስኳር፣ የደም ግፊት (Systolic & Diastolic) እና የመድሃኒት ታሪክ
          </Text>
        </View>

        <View style={styles.card}>
          {records.length === 0 ? (
            <Text style={styles.emptyText}>
              እስካሁን የተመዘገበ የጤና መረጃ የለም። በዋና ገጽ ላይ ያስገቡ።
            </Text>
          ) : (
            records.map((item) => (
              <View key={item.id} style={styles.recordItem}>
                <View style={styles.recordHeader}>
                  <Text style={styles.recordTime}>{item.time}</Text>
                  <TouchableOpacity onPress={() => handleDeleteRecord(item.id)}>
                    <Text style={styles.deleteText}>ሰርዝ</Text>
                  </TouchableOpacity>
                </View>

                {item.sugar ? (
                  <Text style={styles.recordText}>ስኳር፦ {item.sugar} mg/dL</Text>
                ) : null}

                {item.systolic || item.diastolic ? (
                  <View style={styles.bpBox}>
                    <Text style={styles.bpLabel}>
                      ደም ግፊት፦ {item.systolic || "-"}/{item.diastolic || "-"}{" "}
                      mmHg
                    </Text>
                    <Text style={styles.bpDetail}>
                      • Systolic (የላይኛው ግፊት)፦ {item.systolic || "-"} mmHg
                    </Text>
                    <Text style={styles.bpDetail}>
                      • Diastolic (የታችኛው ግፊት)፦ {item.diastolic || "-"} mmHg
                    </Text>
                  </View>
                ) : null}

                {item.medications && item.medications.length > 0 ? (
                  <Text style={styles.recordMeta}>
                    መድሃኒቶች፦ {item.medications.join(", ")}
                  </Text>
                ) : null}

                {item.note ? (
                  <Text style={styles.recordNote}>ማስታወሻ፦ {item.note}</Text>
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
  container: { flex: 1, backgroundColor: "#09090B" },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  header: { paddingVertical: 4 },
  title: { fontSize: 24, fontWeight: "bold", color: "#F59E0B" },
  subtitle: { fontSize: 13, color: "#A1A1AA", marginTop: 4 },
  card: {
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  emptyText: { color: "#71717A", fontSize: 14 },
  recordItem: {
    borderTopWidth: 1,
    borderTopColor: "#27272A",
    paddingVertical: 12,
    gap: 5,
  },
  recordHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  recordTime: { fontSize: 12, color: "#A1A1AA" },
  deleteText: { fontSize: 13, color: "#F87171", fontWeight: "600" },
  recordText: { fontSize: 15, color: "#FAFAFA", fontWeight: "600" },
  bpBox: {
    backgroundColor: "#09090B",
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: "#27272A",
    gap: 2,
  },
  bpLabel: { fontSize: 14, color: "#FAFAFA", fontWeight: "600" },
  bpDetail: { fontSize: 13, color: "#D4D4D8" },
  recordMeta: { fontSize: 13, color: "#FBBF24" },
  recordNote: { fontSize: 13, color: "#D4D4D8" },
});
