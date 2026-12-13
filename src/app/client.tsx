import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    SafeAreaView,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TextInput,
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
    saveClientInfo,
    ThemeMode,
} from "../data/healthStorage";

export default function ClientScreen() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");
  const [records, setRecords] = useState<HealthRecord[]>([]);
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
  const inputBg = isDark ? "#0A0A0D" : "#F9FAFB";
  const border = isDark ? "#2A2A35" : "#D1D5DB";
  const text = isDark ? "#FAFAFA" : "#111827";
  const subtext = isDark ? "#A1A1AA" : "#4B5563";
  const accent = isDark ? "#F59E0B" : "#D97706";

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([loadClientInfo(), loadRecords(), loadThemeMode()]).then(
        ([c, r, t]) => {
          if (!active) return;
          setClient(c);
          setRecords(r);
          setThemeMode(t);
        },
      );
      return () => {
        active = false;
      };
    }, []),
  );

  const handleSave = async () => {
    await saveClientInfo({
      fullName: client.fullName.trim(),
      phone: client.phone.trim(),
      age: client.age.trim(),
      weight: client.weight.trim(),
      hba1c3Month: client.hba1c3Month.trim(),
      eyeStatus: client.eyeStatus.trim(),
      kidneyStatus: client.kidneyStatus.trim(),
      cholesterolInfo: client.cholesterolInfo.trim(),
    });
    Alert.alert("ተቀምጧል", "የደንበኛ መረጃ እና የክትትል ቅፅ በስኬት ተቀምጧል።");
  };

  const handleExportAll = async () => {
    try {
      const report = buildFullCsvReport(client, records);
      await Share.share({
        message: report,
        title: "ET_CARE_v2.0_Full_Report.csv",
      });
    } catch {
      Alert.alert("ማጋራት አልተቻለም", "እባክዎ እንደገና ይሞክሩ።");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/client" />

        <View>
          <Text style={[styles.title, { color: accent }]}>
            የደንበኛ መረጃ ቅፅ ({APP_VERSION})
          </Text>
          <Text style={[styles.subtitle, { color: subtext }]}>
            መሰረታዊ መረጃ፣ የ3-ወር ልኬታ፣ የዓይን/ኩላሊት ሁኔታ እና ኮሌስትሮል
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: cardBg, borderColor: border },
          ]}
        >
          <Text style={[styles.label, { color: subtext }]}>ሙሉ ስም</Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBg, borderColor: border, color: text },
            ]}
            placeholder="የደንበኛ ሙሉ ስም"
            placeholderTextColor={subtext}
            value={client.fullName}
            onChangeText={(v) => setClient((p) => ({ ...p, fullName: v }))}
          />

          <Text style={[styles.label, { color: subtext }]}>ስልክ</Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBg, borderColor: border, color: text },
            ]}
            placeholder="09..."
            placeholderTextColor={subtext}
            keyboardType="phone-pad"
            value={client.phone}
            onChangeText={(v) => setClient((p) => ({ ...p, phone: v }))}
          />

          <View style={styles.row}>
            <View style={styles.flex1}>
              <Text style={[styles.label, { color: subtext }]}>ዕድሜ</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: inputBg,
                    borderColor: border,
                    color: text,
                  },
                ]}
                placeholder="ዓመት"
                placeholderTextColor={subtext}
                keyboardType="numeric"
                value={client.age}
                onChangeText={(v) => setClient((p) => ({ ...p, age: v }))}
              />
            </View>
            <View style={styles.flex1}>
              <Text style={[styles.label, { color: subtext }]}>ክብደት (kg)</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: inputBg,
                    borderColor: border,
                    color: text,
                  },
                ]}
                placeholder="kg"
                placeholderTextColor={subtext}
                keyboardType="numeric"
                value={client.weight}
                onChangeText={(v) => setClient((p) => ({ ...p, weight: v }))}
              />
            </View>
          </View>

          <Text style={[styles.label, { color: subtext }]}>
            የ3 ወር ልኬታ (HbA1c)
          </Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBg, borderColor: border, color: text },
            ]}
            placeholder="ለምሳሌ 6.8% ወይም 145 mg/dL avg"
            placeholderTextColor={subtext}
            value={client.hba1c3Month}
            onChangeText={(v) => setClient((p) => ({ ...p, hba1c3Month: v }))}
          />

          <Text style={[styles.label, { color: subtext }]}>
            ኮሌስትሮል (በልኬታ መሰረት)
          </Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBg, borderColor: border, color: text },
            ]}
            placeholder="Total / LDL / HDL / Triglycerides"
            placeholderTextColor={subtext}
            value={client.cholesterolInfo}
            onChangeText={(v) =>
              setClient((p) => ({ ...p, cholesterolInfo: v }))
            }
          />

          <Text style={[styles.label, { color: subtext }]}>የዓይን ሁኔታ</Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBg, borderColor: border, color: text },
            ]}
            placeholder="ለምሳሌ ጥሩ / ምርመራ ያስፈልጋል"
            placeholderTextColor={subtext}
            value={client.eyeStatus}
            onChangeText={(v) => setClient((p) => ({ ...p, eyeStatus: v }))}
          />

          <Text style={[styles.label, { color: subtext }]}>የኩላሊት ሁኔታ</Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBg, borderColor: border, color: text },
            ]}
            placeholder="ለምሳሌ Creatinine / eGFR / የተረጋጋ"
            placeholderTextColor={subtext}
            value={client.kidneyStatus}
            onChangeText={(v) => setClient((p) => ({ ...p, kidneyStatus: v }))}
          />

          <View style={styles.row}>
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                styles.flex1,
                { backgroundColor: accent },
              ]}
              onPress={handleSave}
            >
              <Text style={styles.primaryBtnText}>ቅፅ አስቀምጥ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.secondaryBtn, { borderColor: border }]}
              onPress={handleExportAll}
            >
              <Text style={[styles.secondaryBtnText, { color: text }]}>
                ቅፅ & ታሪክ አውጣ
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 36 },
  title: { fontSize: 22, fontWeight: "900" },
  subtitle: { fontSize: 13, marginTop: 4 },
  card: { borderRadius: 14, padding: 16, borderWidth: 1 },
  label: { fontSize: 13, marginBottom: 6, marginTop: 10, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  row: { flexDirection: "row", gap: 8, marginTop: 8, alignItems: "center" },
  flex1: { flex: 1 },
  primaryBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 10,
  },
  primaryBtnText: { color: "#09090B", fontWeight: "800", fontSize: 14 },
  secondaryBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 10,
  },
  secondaryBtnText: { fontWeight: "700", fontSize: 13 },
});
