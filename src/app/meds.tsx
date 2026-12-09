import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import TopNavMenu from "../components/TopNavMenu";
import { CareFocus, loadProfile, saveProfile } from "../data/healthStorage";

const MED_TYPES: { name: string; category: string }[] = [
  { name: "Metformin", category: "የስኳር መድሃኒት (Tablet)" },
  { name: "Insulin", category: "ኢንሱሊን (Injection)" },
  { name: "Glibenclamide / Glimepiride", category: "የስኳር ታብሌት" },
  { name: "Amlodipine", category: "የደም ግፊት መድሃኒት" },
  { name: "Losartan / Enalapril", category: "የደም ግፊት መድሃኒት" },
  { name: "Atorvastatin / Rosuvastatin", category: "የኮሌስትሮል መድሃኒት (Statin)" },
];

export default function MedsScreen() {
  const [careFocus, setCareFocus] = useState<CareFocus>("both");
  const [selectedMeds, setSelectedMeds] = useState<string[]>([]);
  const [customMed, setCustomMed] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadProfile().then((prof) => {
        if (active) {
          setCareFocus(prof.careFocus);
          setSelectedMeds(prof.selectedMeds);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const toggleMed = async (medName: string) => {
    const updated = selectedMeds.includes(medName)
      ? selectedMeds.filter((m) => m !== medName)
      : [...selectedMeds, medName];
    setSelectedMeds(updated);
    await saveProfile({ careFocus, selectedMeds: updated });
  };

  const handleFocusChange = async (focus: CareFocus) => {
    setCareFocus(focus);
    await saveProfile({ careFocus: focus, selectedMeds });
  };

  const handleAddCustomMed = async () => {
    const trimmed = customMed.trim();
    if (!trimmed) return;
    const updated = selectedMeds.includes(trimmed)
      ? selectedMeds
      : [...selectedMeds, trimmed];
    setSelectedMeds(updated);
    setCustomMed("");
    await saveProfile({ careFocus, selectedMeds: updated });
    Alert.alert("ታክሏል", `"${trimmed}" ወደ መድሃኒቶች ዝርዝር ተጨምሯል።`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/meds" />

        <View style={styles.header}>
          <Text style={styles.title}>መድሃኒቶች ዓይነቶች እና የክትትል ዓይነት</Text>
          <Text style={styles.subtitle}>
            የሚወስዷቸውን የስኳር፣ የደም ግፊት ወይም የኮሌስትሮል መድሃኒቶች እዚህ ይምረጡ
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>የክትትል ዓይነት</Text>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[styles.chip, careFocus === "both" && styles.chipActive]}
              onPress={() => handleFocusChange("both")}
            >
              <Text
                style={[
                  styles.chipText,
                  careFocus === "both" && styles.chipTextActive,
                ]}
              >
                ሁለቱም (ስኳር + BP)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.chip, careFocus === "sugar" && styles.chipActive]}
              onPress={() => handleFocusChange("sugar")}
            >
              <Text
                style={[
                  styles.chipText,
                  careFocus === "sugar" && styles.chipTextActive,
                ]}
              >
                ስኳር ብቻ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.chip, careFocus === "bp" && styles.chipActive]}
              onPress={() => handleFocusChange("bp")}
            >
              <Text
                style={[
                  styles.chipText,
                  careFocus === "bp" && styles.chipTextActive,
                ]}
              >
                ደም ግፊት ብቻ
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>የመድሃኒት ዓይነቶች (Types)</Text>
          {MED_TYPES.map((item) => {
            const active = selectedMeds.includes(item.name);
            return (
              <TouchableOpacity
                key={item.name}
                style={[styles.medRow, active && styles.medRowActive]}
                onPress={() => toggleMed(item.name)}
              >
                <View style={styles.flex1}>
                  <Text
                    style={[styles.medName, active && styles.medNameActive]}
                  >
                    {active ? "✓ " : ""}
                    {item.name}
                  </Text>
                  <Text style={styles.medCat}>{item.category}</Text>
                </View>
                <Text style={styles.medBadge}>{active ? "ተመርጧል" : "ምረጥ"}</Text>
              </TouchableOpacity>
            );
          })}

          <View style={styles.addRow}>
            <TextInput
              style={[styles.input, styles.flex1]}
              placeholder="ሌላ የመድሃኒት ስም ያክሉ"
              placeholderTextColor="#71717A"
              value={customMed}
              onChangeText={setCustomMed}
            />
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleAddCustomMed}
            >
              <Text style={styles.primaryBtnText}>አክል</Text>
            </TouchableOpacity>
          </View>

          {selectedMeds.length > 0 ? (
            <Text style={styles.selectedSummary}>
              የተመረጡ መድሃኒቶች፦ {selectedMeds.join(", ")}
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#09090B" },
  content: { padding: 16, gap: 14, paddingBottom: 36 },
  header: { paddingVertical: 4 },
  title: { fontSize: 21, fontWeight: "bold", color: "#F59E0B" },
  subtitle: { fontSize: 13, color: "#A1A1AA", marginTop: 4 },
  card: {
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
    gap: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#FAFAFA" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#09090B",
    borderWidth: 1,
    borderColor: "#3F3F46",
  },
  chipActive: { backgroundColor: "#F59E0B", borderColor: "#F59E0B" },
  chipText: { color: "#D4D4D8", fontSize: 13, fontWeight: "500" },
  chipTextActive: { color: "#09090B", fontWeight: "700" },
  medRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#09090B",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  medRowActive: { borderColor: "#F59E0B", backgroundColor: "#27272A" },
  medName: { fontSize: 14, fontWeight: "700", color: "#FAFAFA" },
  medNameActive: { color: "#FBBF24" },
  medCat: { fontSize: 12, color: "#A1A1AA", marginTop: 2 },
  medBadge: { fontSize: 12, color: "#FBBF24", fontWeight: "600" },
  addRow: { flexDirection: "row", gap: 8, marginTop: 6, alignItems: "center" },
  flex1: { flex: 1 },
  input: {
    backgroundColor: "#09090B",
    color: "#FAFAFA",
    borderWidth: 1,
    borderColor: "#3F3F46",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: "#F59E0B",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  primaryBtnText: { color: "#09090B", fontWeight: "bold", fontSize: 14 },
  selectedSummary: {
    fontSize: 13,
    color: "#FBBF24",
    fontWeight: "600",
    marginTop: 4,
  },
});
