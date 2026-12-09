import * as Notifications from "expo-notifications";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Platform,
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
  CareFocus,
  HealthRecord,
  ReminderItem,
  loadProfile,
  loadRecords,
  loadReminders,
  saveRecords,
  saveReminders,
} from "../data/healthStorage";

const HOURS_12 = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
];
const MINUTES = [
  "00",
  "05",
  "10",
  "15",
  "20",
  "25",
  "30",
  "35",
  "40",
  "45",
  "50",
  "55",
];

function to24Hour(hour12Str: string, period: "AM" | "PM"): number {
  const h12 = parseInt(hour12Str, 10);
  if (period === "AM") {
    return h12 === 12 ? 0 : h12;
  }
  return h12 === 12 ? 12 : h12 + 12;
}

function getEthiopianTimeHint(hour24: number): string {
  if (hour24 === 7) return "የኢትዮጵያ ~1:00 ጠዋት";
  if (hour24 === 8) return "የኢትዮጵያ ~2:00 ጠዋት";
  if (hour24 === 12) return "የኢትዮጵያ ~6:00 (ምሳ)";
  if (hour24 === 13) return "የኢትዮጵያ ~7:00 ከሰዓት";
  if (hour24 === 19) return "የኢትዮጵያ ~1:00 ማታ";
  if (hour24 === 20) return "የኢትዮጵያ ~2:00 ማታ";
  return `24-ሰዓት: ${String(hour24).padStart(2, "0")}`;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function IndexScreen() {
  const [careFocus, setCareFocus] = useState<CareFocus>("both");
  const [selectedMeds, setSelectedMeds] = useState<string[]>([]);

  const [sugar, setSugar] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [note, setNote] = useState("");

  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [reminderTitle, setReminderTitle] = useState("");
  const [hour12, setHour12] = useState("08");
  const [minuteStr, setMinuteStr] = useState("00");
  const [period, setPeriod] = useState<"AM" | "PM">("AM");

  const showSugarField = careFocus === "both" || careFocus === "sugar";
  const showBpField = careFocus === "both" || careFocus === "bp";

  const resolvedHour24 = to24Hour(hour12, period);
  const resolvedHHmm = `${String(resolvedHour24).padStart(2, "0")}:${minuteStr}`;

  useEffect(() => {
    const setupNotifications = async () => {
      try {
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("aman-habesha-care", {
            name: "Aman Habesha Health Reminders",
            importance: Notifications.AndroidImportance.HIGH,
            sound: "default",
          });
        }
        await Notifications.requestPermissionsAsync();
      } catch (e) {
        console.log("Notification setup error:", e);
      }
    };
    setupNotifications();
  }, []);

  const refreshAllData = useCallback(async () => {
    const [rec, prof, rem] = await Promise.all([
      loadRecords(),
      loadProfile(),
      loadReminders(),
    ]);
    setRecords(rec);
    setCareFocus(prof.careFocus);
    setSelectedMeds(prof.selectedMeds);
    setReminders(rem);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshAllData();
    }, [refreshAllData]),
  );

  const commitRecord = async (sysVal: string, diaVal: string) => {
    const now = new Date();
    const newRecord: HealthRecord = {
      id: Date.now().toString(),
      sugar: showSugarField ? sugar.trim() : "",
      systolic: showBpField ? sysVal.trim() : "",
      diastolic: showBpField ? diaVal.trim() : "",
      medications: [...selectedMeds],
      note: note.trim(),
      time: now.toLocaleString(),
    };

    const updated = [newRecord, ...records];
    setRecords(updated);
    await saveRecords(updated);

    setSugar("");
    setSystolic("");
    setDiastolic("");
    setNote("");
    Alert.alert("ተቀምጧል", "የጤና መዝገቡ በታሪክ ውስጥ ተቀምጧል።");
  };

  const handleSaveRecord = async () => {
    const hasSugar = showSugarField && sugar.trim().length > 0;
    const sysTrim = systolic.trim();
    const diaTrim = diastolic.trim();
    const hasBp = showBpField && (sysTrim.length > 0 || diaTrim.length > 0);

    if (!hasSugar && !hasBp) {
      Alert.alert(
        "መረጃ ያስገቡ",
        careFocus === "sugar"
          ? "እባክዎ የስኳር መጠን ያስገቡ።"
          : careFocus === "bp"
            ? "እባክዎ የደም ግፊት መጠን ያስገቡ።"
            : "እባክዎ የስኳር መጠን ወይም የደም ግፊት ያስገቡ።",
      );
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

  const ensureNotificationPermission = async (): Promise<boolean> => {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    if (!req.granted) {
      Alert.alert("ፈቃድ ያስፈልጋል", "ማሳሰቢያ እንዲደርስዎ Notification ፈቃድ ይስጡ።");
      return false;
    }
    return true;
  };

  const handleAddReminder = async () => {
    const ok = await ensureNotificationPermission();
    if (!ok) return;

    const title = reminderTitle.trim() || "የጤና እና የመድሃኒት ማሳሰቢያ";
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "አማን ሃበሻ — ማሳሰቢያ",
          body: title,
          sound: "default",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: resolvedHour24,
          minute: parseInt(minuteStr, 10),
          channelId:
            Platform.OS === "android" ? "aman-habesha-care" : undefined,
        },
      });

      const newReminder: ReminderItem = {
        id: Date.now().toString(),
        title,
        timeHHmm: resolvedHHmm,
        notificationId,
      };

      const updated = [newReminder, ...reminders];
      setReminders(updated);
      await saveReminders(updated);
      setReminderTitle("");
      Alert.alert(
        "ማሳሰቢያ ተቀምጧል",
        `በየቀኑ ${resolvedHHmm} ሰዓት "${title}" ያስታውሰዎታል።`,
      );
    } catch {
      Alert.alert("ማሳሰቢያ ማስቀመጥ አልተቻለም", "እባክዎ እንደገና ይሞክሩ።");
    }
  };

  const handleQuickTestReminder = async () => {
    const ok = await ensureNotificationPermission();
    if (!ok) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "አማን ሃበሻ — የማሳሰቢያ ሙከራ",
          body: reminderTitle.trim() || "የመድሃኒት / የጤና ማሳሰቢያ ሙከራ",
          sound: "default",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 10,
          repeats: false,
          channelId:
            Platform.OS === "android" ? "aman-habesha-care" : undefined,
        },
      });
      Alert.alert("ሙከራ ተጀምሯል", "ከ10 ሰከንድ በኋላ ማሳሰቢያ በላይ ይመጣል።");
    } catch {
      Alert.alert("ሙከራ አልተሳካም", "በExpo Go ውስጥ የጊዜ ገደብ ሊኖር ይችላል።");
    }
  };

  const handleDeleteReminder = async (item: ReminderItem) => {
    try {
      if (item.notificationId) {
        await Notifications.cancelScheduledNotificationAsync(
          item.notificationId,
        );
      }
    } catch {}
    const updated = reminders.filter((r) => r.id !== item.id);
    setReminders(updated);
    await saveReminders(updated);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/" />

        <View style={styles.header}>
          <Text style={styles.title}>አማን ሃበሻ</Text>
          <Text style={styles.subtitle}>
            የተመዘገቡ ታሪኮች፦ {records.length}
            {selectedMeds.length > 0
              ? ` • መድሃኒት፦ ${selectedMeds.join(", ")}`
              : ""}
          </Text>
        </View>

        {/* 1. ቀለል ያለ የጤና መዝገብ ማስገቢያ */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>አዲስ የጤና መዝገብ ያስገቡ</Text>

          {showSugarField ? (
            <>
              <Text style={styles.label}>የስኳር መጠን (mg/dL)</Text>
              <TextInput
                style={styles.input}
                placeholder="ለምሳሌ 110"
                placeholderTextColor="#71717A"
                keyboardType="numeric"
                value={sugar}
                onChangeText={setSugar}
              />
            </>
          ) : null}

          {showBpField ? (
            <>
              <Text style={styles.label}>
                የደም ግፊት — Systolic (የላይኛው) / Diastolic (የታችኛው)
                {careFocus === "both" ? " — ማለፍ ይችላሉ" : ""}
              </Text>
              <View style={styles.addRow}>
                <TextInput
                  style={[styles.input, styles.flex1]}
                  placeholder="Systolic (120)"
                  placeholderTextColor="#71717A"
                  keyboardType="numeric"
                  value={systolic}
                  onChangeText={setSystolic}
                />
                <TextInput
                  style={[styles.input, styles.flex1]}
                  placeholder="Diastolic (80)"
                  placeholderTextColor="#71717A"
                  keyboardType="numeric"
                  value={diastolic}
                  onChangeText={setDiastolic}
                />
              </View>
            </>
          ) : null}

          <Text style={styles.label}>ማስታወሻ (አማራጭ)</Text>
          <TextInput
            style={styles.input}
            placeholder="ለምሳሌ ጾም ላይ / ከምግብ በኋላ"
            placeholderTextColor="#71717A"
            value={note}
            onChangeText={setNote}
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleSaveRecord}
          >
            <Text style={styles.primaryBtnText}>መዝገብ አስቀምጥ</Text>
          </TouchableOpacity>
        </View>

        {/* 2. የሰዓት ማሳሰቢያ */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>የሰዓት ማሳሰቢያ</Text>

          <View style={styles.chipRow}>
            <TouchableOpacity
              style={styles.quickChip}
              onPress={() => {
                setHour12("08");
                setMinuteStr("00");
                setPeriod("AM");
              }}
            >
              <Text style={styles.quickChipText}>ጠዋት 8:00 AM (ኢትዮ. ~2:00)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickChip}
              onPress={() => {
                setHour12("12");
                setMinuteStr("00");
                setPeriod("PM");
              }}
            >
              <Text style={styles.quickChipText}>ምሳ 12:00 PM (ኢትዮ. ~6:00)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickChip}
              onPress={() => {
                setHour12("08");
                setMinuteStr("00");
                setPeriod("PM");
              }}
            >
              <Text style={styles.quickChipText}>ማታ 8:00 PM (ኢትዮ. ~2:00)</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pickerRow}>
            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>ሰዓት (1-12)</Text>
              <ScrollView
                style={styles.wheel}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                {HOURS_12.map((h) => (
                  <TouchableOpacity
                    key={h}
                    style={[
                      styles.wheelItem,
                      h === hour12 && styles.wheelSelected,
                    ]}
                    onPress={() => setHour12(h)}
                  >
                    <Text
                      style={[
                        styles.wheelText,
                        h === hour12 && styles.wheelTextSel,
                      ]}
                    >
                      {h}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>ደቂቃ</Text>
              <ScrollView
                style={styles.wheel}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                {MINUTES.map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[
                      styles.wheelItem,
                      m === minuteStr && styles.wheelSelected,
                    ]}
                    onPress={() => setMinuteStr(m)}
                  >
                    <Text
                      style={[
                        styles.wheelText,
                        m === minuteStr && styles.wheelTextSel,
                      ]}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>AM / PM</Text>
              <View style={styles.ampmCol}>
                {(["AM", "PM"] as const).map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.ampmBtn,
                      p === period && styles.wheelSelected,
                    ]}
                    onPress={() => setPeriod(p)}
                  >
                    <Text
                      style={[
                        styles.wheelText,
                        p === period && styles.wheelTextSel,
                      ]}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={styles.highlightText}>
            የተመረጠ፦ {hour12}:{minuteStr} {period} (
            {getEthiopianTimeHint(resolvedHour24)})
          </Text>

          <Text style={styles.label}>የማሳሰቢያ መልዕክት</Text>
          <TextInput
            style={styles.input}
            placeholder="ለምሳሌ መድሃኒት ውሰድ / የስኳር ልኬታ"
            placeholderTextColor="#71717A"
            value={reminderTitle}
            onChangeText={setReminderTitle}
          />

          <View style={styles.addRow}>
            <TouchableOpacity
              style={[styles.primaryBtn, styles.flex1]}
              onPress={handleAddReminder}
            >
              <Text style={styles.primaryBtnText}>ማሳሰቢያ አክል</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={handleQuickTestReminder}
            >
              <Text style={styles.secondaryBtnText}>10s ሙከራ</Text>
            </TouchableOpacity>
          </View>

          {reminders.length > 0 ? (
            <View style={styles.listGap}>
              {reminders.map((rem) => (
                <View key={rem.id} style={styles.rowItem}>
                  <Text style={styles.itemText}>
                    ⏰ {rem.timeHHmm} — {rem.title}
                  </Text>
                  <TouchableOpacity onPress={() => handleDeleteReminder(rem)}>
                    <Text style={styles.deleteText}>ሰርዝ</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#09090B" },
  content: { padding: 16, gap: 14, paddingBottom: 36 },
  header: { paddingVertical: 2 },
  title: { fontSize: 28, fontWeight: "bold", color: "#F59E0B" },
  subtitle: { fontSize: 13, color: "#A1A1AA", marginTop: 2 },
  card: {
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FAFAFA",
    marginBottom: 8,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#27272A",
    borderWidth: 1,
    borderColor: "#3F3F46",
  },
  quickChipText: { color: "#FBBF24", fontSize: 12, fontWeight: "600" },
  pickerRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  pickerCol: { flex: 1, alignItems: "center" },
  pickerLabel: { fontSize: 12, color: "#A1A1AA", marginBottom: 6 },
  wheel: {
    height: 112,
    width: "100%",
    backgroundColor: "#09090B",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#3F3F46",
    paddingVertical: 4,
  },
  wheelItem: {
    paddingVertical: 7,
    alignItems: "center",
    borderRadius: 6,
    marginHorizontal: 4,
  },
  wheelSelected: { backgroundColor: "#F59E0B" },
  wheelText: { fontSize: 15, color: "#D4D4D8", fontWeight: "500" },
  wheelTextSel: { color: "#09090B", fontWeight: "700" },
  ampmCol: { gap: 8, width: "100%" },
  ampmBtn: {
    backgroundColor: "#09090B",
    borderWidth: 1,
    borderColor: "#3F3F46",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  addRow: { flexDirection: "row", gap: 8, marginTop: 10, alignItems: "center" },
  flex1: { flex: 1 },
  label: { fontSize: 13, color: "#D4D4D8", marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: "#09090B",
    color: "#FAFAFA",
    borderWidth: 1,
    borderColor: "#3F3F46",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  secondaryBtn: {
    backgroundColor: "#27272A",
    borderWidth: 1,
    borderColor: "#52525B",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  secondaryBtnText: { color: "#FAFAFA", fontWeight: "600", fontSize: 13 },
  primaryBtn: {
    backgroundColor: "#F59E0B",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 14,
  },
  primaryBtnText: { color: "#09090B", fontWeight: "bold", fontSize: 15 },
  highlightText: {
    marginTop: 10,
    fontSize: 13,
    color: "#FBBF24",
    fontWeight: "600",
  },
  listGap: { marginTop: 12 },
  rowItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#27272A",
    paddingVertical: 10,
    gap: 8,
  },
  itemText: { fontSize: 14, color: "#FAFAFA", flex: 1 },
  deleteText: { fontSize: 13, color: "#F87171", fontWeight: "600" },
});
