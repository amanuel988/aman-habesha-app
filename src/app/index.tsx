import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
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
import {
  APP_VERSION,
  buildEthiopianDateString,
  CareFocus,
  ClientInfo,
  ETHIOPIAN_MONTHS,
  formatEthiopianDate,
  generateEnhancedHealthAiNote,
  HealthRecord,
  loadClientInfo,
  loadProfile,
  loadRecords,
  loadThemeMode,
  MEASUREMENT_TIMINGS,
  MeasurementTiming,
  MED_CATEGORIES,
  MedCategory,
  saveRecords,
  saveThemeMode,
  ThemeMode,
} from "../data/healthStorage";

export default function IndexScreen() {
  const [showIntro, setShowIntro] = useState(true);
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");
  const [careFocus, setCareFocus] = useState<CareFocus>("both");
  const [selectedMeds, setSelectedMeds] = useState<string[]>([]);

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

  const [isPastEntry, setIsPastEntry] = useState(false);
  const [pastMonthIndex, setPastMonthIndex] = useState(3); // ታኅሣሥ
  const [pastDay, setPastDay] = useState("6");
  const [pastYear, setPastYear] = useState("2019");

  const [timing, setTiming] = useState<MeasurementTiming>("ጠዋት ከምግብ በፊት");
  const [medCategory, setMedCategory] = useState<MedCategory>("የስኳር");
  const [sugar, setSugar] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [note, setNote] = useState("");
  const [records, setRecords] = useState<HealthRecord[]>([]);

  const isDark = themeMode === "dark";
  const palette = isDark
    ? {
        bg: "#09090B",
        card: "#141418",
        inputBg: "#0A0A0D",
        border: "#2A2A35",
        accent: "#F59E0B",
        accentGlow: "#FBBF24",
        text: "#FAFAFA",
        subtext: "#A1A1AA",
        chipBg: "#1F1F29",
        btnDarkText: "#09090B",
      }
    : {
        bg: "#F4F6FA",
        card: "#FFFFFF",
        inputBg: "#F9FAFB",
        border: "#D1D5DB",
        accent: "#D97706",
        accentGlow: "#B45309",
        text: "#111827",
        subtext: "#4B5563",
        chipBg: "#FEF3C7",
        btnDarkText: "#FFFFFF",
      };

  const showSugarField = careFocus === "both" || careFocus === "sugar";
  const showBpField = careFocus === "both" || careFocus === "bp";

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  const refreshAllData = useCallback(async () => {
    const [rec, prof, cli, thm] = await Promise.all([
      loadRecords(),
      loadProfile(),
      loadClientInfo(),
      loadThemeMode(),
    ]);
    setRecords(rec);
    setCareFocus(prof.careFocus);
    setSelectedMeds(prof.selectedMeds);
    setClient(cli);
    setThemeMode(thm);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshAllData();
    }, [refreshAllData]),
  );

  const toggleTheme = async () => {
    const next: ThemeMode = isDark ? "light" : "dark";
    setThemeMode(next);
    await saveThemeMode(next);
  };

  const commitRecord = async (sysVal: string, diaVal: string) => {
    const now = new Date();
    const ethDate = isPastEntry
      ? buildEthiopianDateString(
          pastMonthIndex,
          parseInt(pastDay, 10) || 1,
          parseInt(pastYear, 10) || 2019,
        )
      : formatEthiopianDate(now);

    const trimmedNote = note.trim();
    const finalNote =
      isPastEntry && !trimmedNote.includes("ያለፈ መረጃ")
        ? trimmedNote
          ? `ያለፈ መረጃ — ${trimmedNote}`
          : "ያለፈ መረጃ"
        : trimmedNote;

    const newRecord: HealthRecord = {
      id: Date.now().toString(),
      sugar: showSugarField ? sugar.trim() : "",
      systolic: showBpField ? sysVal.trim() : "",
      diastolic: showBpField ? diaVal.trim() : "",
      timing,
      medCategory,
      medications: [...selectedMeds],
      note: finalNote,
      ethiopianDate: ethDate,
      time: isPastEntry ? `${ethDate} (ያለፈ መረጃ)` : now.toLocaleString(),
      isPastEntry,
    };

    const updated = [newRecord, ...records];
    setRecords(updated);
    await saveRecords(updated);

    setSugar("");
    setSystolic("");
    setDiastolic("");
    setNote("");
    Alert.alert("ተቀምጧል", `በ${ethDate} የጤና መዝገቡ ተቀምጧል።`);
  };

  const handleSaveRecord = async () => {
    const hasSugar = showSugarField && sugar.trim().length > 0;
    const sysTrim = systolic.trim();
    const diaTrim = diastolic.trim();
    const hasBp = showBpField && (sysTrim.length > 0 || diaTrim.length > 0);

    if (!hasSugar && !hasBp) {
      Alert.alert("መረጃ ያስገቡ", "እባክዎ የስኳር መጠን ወይም የደም ግፊት ያስገቡ።");
      return;
    }

    const sysNum = Number(sysTrim);
    const diaNum = Number(diaTrim);

    if (
      showBpField &&
      sysTrim.length > 0 &&
      diaTrim.length > 0 &&
      !Number.isNaN(sysNum) &&
      !Number.isNaN(diaNum) &&
      sysNum < diaNum
    ) {
      Alert.alert(
        "Systolic እና Diastolic ተቀያይረዋል?",
        `Systolic (${sysTrim}) ከ Diastolic (${diaTrim}) ያነሰ ሆኗል። ቦታቸውን ልቀይር ወይስ እንዳለ ልያዘው?`,
        [
          { text: "ተወው", style: "cancel" },
          {
            text: "ቦታ ቀይርና አስቀምጥ",
            onPress: () => {
              setSystolic(diaTrim);
              setDiastolic(sysTrim);
              commitRecord(diaTrim, sysTrim);
            },
          },
          {
            text: "እንዳለ አስቀምጥ",
            onPress: () => commitRecord(sysTrim, diaTrim),
          },
        ],
      );
      return;
    }

    await commitRecord(sysTrim, diaTrim);
  };

  if (showIntro) {
    return (
      <SafeAreaView style={styles.introContainer}>
        <View style={styles.introGlowOrb} />
        <View style={styles.introCenterBox}>
          <Text style={styles.introBrandTitle}>ET_CARE</Text>
          <Text style={styles.introVersionBadge}>{APP_VERSION}</Text>
          <View style={styles.introDivider} />
          <Text style={styles.introProducedBy}>produced by Aman Habesha</Text>
        </View>
        <TouchableOpacity
          style={styles.introEnterBtn}
          onPress={() => setShowIntro(false)}
        >
          <Text style={styles.introEnterBtnText}>ወደ ET_CARE ግባ</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const aiAdvice = generateEnhancedHealthAiNote(client, records);
  const todayEth = formatEthiopianDate(new Date());

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/" />

        <View style={styles.topHeaderRow}>
          <View style={styles.flex1}>
            <Text style={[styles.title, { color: palette.accent }]}>
              ET_CARE {APP_VERSION}
            </Text>
            <Text style={[styles.subtitle, { color: palette.subtext }]}>
              produced by Aman Habesha • ዛሬ፦ {todayEth}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.themeBtn,
              { backgroundColor: palette.card, borderColor: palette.accent },
            ]}
            onPress={toggleTheme}
          >
            <Text style={[styles.themeBtnText, { color: palette.accentGlow }]}>
              {isDark ? "☀️ Light" : "🌙 Dark"}
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <View style={styles.topHeaderRow}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              {isPastEntry ? "ያለፈ መረጃ ማስገቢያ" : "ዕለታዊ ልኬታ መመዝገቢያ"}
            </Text>
            <TouchableOpacity
              style={[
                styles.pastToggleBtn,
                {
                  backgroundColor: isPastEntry
                    ? palette.accent
                    : palette.chipBg,
                  borderColor: palette.accent,
                },
              ]}
              onPress={() => setIsPastEntry((prev) => !prev)}
            >
              <Text
                style={[
                  styles.pastToggleText,
                  {
                    color: isPastEntry
                      ? palette.btnDarkText
                      : palette.accentGlow,
                  },
                ]}
              >
                {isPastEntry ? "← የዛሬ ልኬታ" : "📅 ያለፈ መረጃ አስገባ"}
              </Text>
            </TouchableOpacity>
          </View>

          {isPastEntry ? (
            <View
              style={[
                styles.pastBox,
                {
                  backgroundColor: palette.inputBg,
                  borderColor: palette.border,
                },
              ]}
            >
              <Text style={[styles.label, { color: palette.accentGlow }]}>
                የኢትዮጵያ ወር ይምረጡ
              </Text>
              <View style={styles.chipRow}>
                {ETHIOPIAN_MONTHS.map((m, idx) => {
                  const active = pastMonthIndex === idx;
                  return (
                    <TouchableOpacity
                      key={m}
                      style={[
                        styles.choiceChip,
                        {
                          backgroundColor: active
                            ? palette.accent
                            : palette.chipBg,
                          borderColor: active ? palette.accent : palette.border,
                        },
                      ]}
                      onPress={() => setPastMonthIndex(idx)}
                    >
                      <Text
                        style={[
                          styles.choiceChipText,
                          {
                            color: active ? palette.btnDarkText : palette.text,
                          },
                        ]}
                      >
                        {m}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.row}>
                <View style={styles.flex1}>
                  <Text style={[styles.label, { color: palette.subtext }]}>
                    ቀን (1-30)
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.card,
                        color: palette.text,
                        borderColor: palette.border,
                      },
                    ]}
                    placeholder="ለምሳሌ 6"
                    placeholderTextColor={palette.subtext}
                    keyboardType="numeric"
                    value={pastDay}
                    onChangeText={setPastDay}
                  />
                </View>
                <View style={styles.flex1}>
                  <Text style={[styles.label, { color: palette.subtext }]}>
                    ዓመተ ምሕረት (ዓ.ም)
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.card,
                        color: palette.text,
                        borderColor: palette.border,
                      },
                    ]}
                    placeholder="ለምሳሌ 2019"
                    placeholderTextColor={palette.subtext}
                    keyboardType="numeric"
                    value={pastYear}
                    onChangeText={setPastYear}
                  />
                </View>
              </View>
            </View>
          ) : null}

          <Text style={[styles.label, { color: palette.subtext }]}>
            የልኬታ ሁኔታ / ሰዓት ምርጫ
          </Text>
          <View style={styles.chipRow}>
            {MEASUREMENT_TIMINGS.map((t) => {
              const active = timing === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? palette.accent : palette.chipBg,
                      borderColor: active ? palette.accent : palette.border,
                    },
                  ]}
                  onPress={() => setTiming(t)}
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      { color: active ? palette.btnDarkText : palette.text },
                    ]}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: palette.subtext }]}>
            የመድሃኒት ዓይነት ምርጫ
          </Text>
          <View style={styles.chipRow}>
            {MED_CATEGORIES.map((cat) => {
              const active = medCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? palette.accent : palette.chipBg,
                      borderColor: active ? palette.accent : palette.border,
                    },
                  ]}
                  onPress={() => setMedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      { color: active ? palette.btnDarkText : palette.text },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {showSugarField ? (
            <>
              <Text style={[styles.label, { color: palette.subtext }]}>
                የስኳር መጠን (mg/dL)
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.inputBg,
                    color: palette.text,
                    borderColor: palette.border,
                  },
                ]}
                placeholder="ለምሳሌ 110"
                placeholderTextColor={palette.subtext}
                keyboardType="numeric"
                value={sugar}
                onChangeText={setSugar}
              />
            </>
          ) : null}

          {showBpField ? (
            <>
              <Text style={[styles.label, { color: palette.subtext }]}>
                የደም ግፊት — Systolic / Diastolic
              </Text>
              <View style={styles.row}>
                <TextInput
                  style={[
                    styles.input,
                    styles.flex1,
                    {
                      backgroundColor: palette.inputBg,
                      color: palette.text,
                      borderColor: palette.border,
                    },
                  ]}
                  placeholder="Systolic (120)"
                  placeholderTextColor={palette.subtext}
                  keyboardType="numeric"
                  value={systolic}
                  onChangeText={setSystolic}
                />
                <TextInput
                  style={[
                    styles.input,
                    styles.flex1,
                    {
                      backgroundColor: palette.inputBg,
                      color: palette.text,
                      borderColor: palette.border,
                    },
                  ]}
                  placeholder="Diastolic (80)"
                  placeholderTextColor={palette.subtext}
                  keyboardType="numeric"
                  value={diastolic}
                  onChangeText={setDiastolic}
                />
              </View>
            </>
          ) : null}

          <Text style={[styles.label, { color: palette.subtext }]}>
            ተጨማሪ ማስታወሻ (Additional Note)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: palette.inputBg,
                color: palette.text,
                borderColor: palette.border,
              },
            ]}
            placeholder="ተጨማሪ ማስታወሻ ካለ ይጻፉ..."
            placeholderTextColor={palette.subtext}
            value={note}
            onChangeText={setNote}
          />

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: palette.accent }]}
            onPress={handleSaveRecord}
          >
            <Text
              style={[styles.primaryBtnText, { color: palette.btnDarkText }]}
            >
              {isPastEntry ? "ያለፈ መረጃ አስቀምጥ" : "መዝገብ አስቀምጥ"}
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.accentGlow }]}>
            ✨ የተጠናከረ AI የጤና አማካሪ ({APP_VERSION})
          </Text>
          <Text style={[styles.aiText, { color: palette.text }]}>
            {aiAdvice}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  topHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
  },
  flex1: { flex: 1 },
  title: { fontSize: 24, fontWeight: "900" },
  subtitle: { fontSize: 12, marginTop: 2 },
  themeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  themeBtnText: { fontSize: 12, fontWeight: "700" },
  pastToggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  pastToggleText: { fontSize: 12, fontWeight: "700" },
  pastBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  },
  card: { borderRadius: 14, padding: 16, borderWidth: 1 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  label: { fontSize: 13, marginBottom: 6, marginTop: 10, fontWeight: "600" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  choiceChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  choiceChipText: { fontSize: 12, fontWeight: "600" },
  row: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  primaryBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 14,
  },
  primaryBtnText: { fontWeight: "800", fontSize: 15 },
  aiText: { fontSize: 13.5, lineHeight: 21 },

  introContainer: {
    flex: 1,
    backgroundColor: "#060608",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  introGlowOrb: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(245, 158, 11, 0.14)",
  },
  introCenterBox: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 28,
    paddingHorizontal: 32,
    borderRadius: 20,
    backgroundColor: "rgba(18, 18, 24, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.45)",
  },
  introBrandTitle: {
    fontSize: 38,
    fontWeight: "900",
    color: "#FBBF24",
    letterSpacing: 3,
    textShadowColor: "rgba(245, 158, 11, 0.85)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  introVersionBadge: {
    color: "#F59E0B",
    fontWeight: "800",
    fontSize: 13,
  },
  introDivider: {
    width: 72,
    height: 2,
    backgroundColor: "#F59E0B",
    borderRadius: 2,
    opacity: 0.8,
  },
  introProducedBy: {
    fontSize: 14,
    fontWeight: "600",
    color: "#E5E7EB",
  },
  introEnterBtn: {
    marginTop: 28,
    backgroundColor: "#F59E0B",
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },
  introEnterBtnText: { color: "#09090B", fontWeight: "800", fontSize: 14 },
});
