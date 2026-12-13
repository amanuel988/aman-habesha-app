import * as Notifications from "expo-notifications";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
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
    APP_VERSION,
    loadReminders,
    loadThemeMode,
    ReminderItem,
    saveReminders,
    ThemeMode,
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
  if (period === "AM") return h12 === 12 ? 0 : h12;
  return h12 === 12 ? 12 : h12 + 12;
}

export default function AlarmScreen() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [reminderTitle, setReminderTitle] = useState("");
  const [hour12, setHour12] = useState("08");
  const [minuteStr, setMinuteStr] = useState("00");
  const [period, setPeriod] = useState<"AM" | "PM">("AM");
  const [alwaysRepeat, setAlwaysRepeat] = useState(true);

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
      Promise.all([loadReminders(), loadThemeMode()]).then(([r, t]) => {
        if (!active) return;
        setReminders(r);
        setThemeMode(t);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const resolvedHour24 = to24Hour(hour12, period);
  const resolvedHHmm = `${String(resolvedHour24).padStart(2, "0")}:${minuteStr}`;

  const ensurePermission = async (): Promise<boolean> => {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    if (!req.granted) {
      Alert.alert(
        "ፈቃድ ያስፈልጋል",
        "እባክዎ Notification Allow ያድርጉ እና የስልኩን ድምፅ ከፍ ያድርጉ።",
      );
      return false;
    }
    return true;
  };

  const handleAddAlarm = async () => {
    const ok = await ensurePermission();
    if (!ok) return;

    const title = reminderTitle.trim() || "የET_CARE የጤና / መድሃኒት አላርም";
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `ET_CARE (${APP_VERSION}) — አላርም`,
          body: title,
          sound: "default",
        },
        trigger: alwaysRepeat
          ? {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              hour: resolvedHour24,
              minute: parseInt(minuteStr, 10),
              channelId:
                Platform.OS === "android" ? "et-care-reminders" : undefined,
            }
          : {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: 60,
              repeats: false,
              channelId:
                Platform.OS === "android" ? "et-care-reminders" : undefined,
            },
      });

      const item: ReminderItem = {
        id: Date.now().toString(),
        title,
        timeHHmm: resolvedHHmm,
        alwaysRepeat,
        notificationId,
      };

      const updated = [item, ...reminders];
      setReminders(updated);
      await saveReminders(updated);
      setReminderTitle("");
      Alert.alert(
        "አላርም ተቀምጧል",
        `${resolvedHHmm} (${alwaysRepeat ? "ለሁልጊዜ / በየቀኑ" : "አንድ ጊዜ"}) — Notification Allow ማድረግና ድምፅ ከፍ ማድረግዎን ያረጋግጡ።`,
      );
    } catch {
      Alert.alert("አላርም ማስቀመጥ አልተቻለም", "እባክዎ እንደገና ይሞክሩ።");
    }
  };

  const handleDelete = async (item: ReminderItem) => {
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
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/alarm" />

        <View>
          <Text style={[styles.title, { color: accent }]}>
            አላርም መሙያ ({APP_VERSION})
          </Text>
          <Text style={[styles.notice, { color: accent }]}>
            🔔 እባክዎ Notification Allow ያድርጉ እና የስልኩን ድምፅ ከፍ ያድርጉ።
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: cardBg, borderColor: border },
          ]}
        >
          <Text style={[styles.label, { color: subtext }]}>ለሁልጊዜ?</Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={[
                styles.choiceBtn,
                { borderColor: border },
                alwaysRepeat && {
                  backgroundColor: accent,
                  borderColor: accent,
                },
              ]}
              onPress={() => setAlwaysRepeat(true)}
            >
              <Text
                style={[
                  styles.choiceText,
                  { color: alwaysRepeat ? "#09090B" : text },
                ]}
              >
                አዎ — ለሁልጊዜ (Daily)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.choiceBtn,
                { borderColor: border },
                !alwaysRepeat && {
                  backgroundColor: accent,
                  borderColor: accent,
                },
              ]}
              onPress={() => setAlwaysRepeat(false)}
            >
              <Text
                style={[
                  styles.choiceText,
                  { color: !alwaysRepeat ? "#09090B" : text },
                ]}
              >
                አንድ ጊዜ ብቻ
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pickerRow}>
            <View style={styles.flex1}>
              <Text style={[styles.label, { color: subtext }]}>ሰዓት</Text>
              <ScrollView
                style={[
                  styles.wheel,
                  { backgroundColor: inputBg, borderColor: border },
                ]}
                nestedScrollEnabled
              >
                {HOURS_12.map((h) => (
                  <TouchableOpacity
                    key={h}
                    style={[
                      styles.wheelItem,
                      h === hour12 && { backgroundColor: accent },
                    ]}
                    onPress={() => setHour12(h)}
                  >
                    <Text
                      style={{
                        color: h === hour12 ? "#09090B" : text,
                        fontWeight: "700",
                      }}
                    >
                      {h}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.flex1}>
              <Text style={[styles.label, { color: subtext }]}>ደቂቃ</Text>
              <ScrollView
                style={[
                  styles.wheel,
                  { backgroundColor: inputBg, borderColor: border },
                ]}
                nestedScrollEnabled
              >
                {MINUTES.map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[
                      styles.wheelItem,
                      m === minuteStr && { backgroundColor: accent },
                    ]}
                    onPress={() => setMinuteStr(m)}
                  >
                    <Text
                      style={{
                        color: m === minuteStr ? "#09090B" : text,
                        fontWeight: "700",
                      }}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.flex1}>
              <Text style={[styles.label, { color: subtext }]}>AM / PM</Text>
              <View style={styles.ampmCol}>
                {(["AM", "PM"] as const).map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.ampmBtn,
                      { backgroundColor: inputBg, borderColor: border },
                      p === period && { backgroundColor: accent },
                    ]}
                    onPress={() => setPeriod(p)}
                  >
                    <Text
                      style={{
                        color: p === period ? "#09090B" : text,
                        fontWeight: "700",
                      }}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={[styles.label, { color: subtext }]}>የአላርም መልዕክት</Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBg, borderColor: border, color: text },
            ]}
            placeholder="ለምሳሌ የስኳር ልኬታ ወይም መድሃኒት"
            placeholderTextColor={subtext}
            value={reminderTitle}
            onChangeText={setReminderTitle}
          />

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: accent }]}
            onPress={handleAddAlarm}
          >
            <Text style={styles.primaryBtnText}>
              አላርም አስቀምጥ ({resolvedHHmm})
            </Text>
          </TouchableOpacity>

          {reminders.map((rem) => (
            <View
              key={rem.id}
              style={[styles.rowItem, { borderTopColor: border }]}
            >
              <Text style={[styles.flex1, { color: text }]}>
                ⏰ {rem.timeHHmm} — {rem.title} (
                {rem.alwaysRepeat ? "ለሁልጊዜ" : "አንድ ጊዜ"})
              </Text>
              <TouchableOpacity onPress={() => handleDelete(rem)}>
                <Text style={styles.deleteText}>ሰርዝ</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 36 },
  title: { fontSize: 22, fontWeight: "900" },
  notice: { fontSize: 13, fontWeight: "700", marginTop: 4 },
  card: { borderRadius: 14, padding: 16, borderWidth: 1 },
  row: { flexDirection: "row", gap: 8 },
  flex1: { flex: 1 },
  choiceBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  choiceText: { fontWeight: "700", fontSize: 12 },
  pickerRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  label: { fontSize: 13, marginBottom: 6, marginTop: 8, fontWeight: "600" },
  wheel: { height: 108, borderRadius: 10, borderWidth: 1, paddingVertical: 4 },
  wheelItem: {
    paddingVertical: 7,
    alignItems: "center",
    borderRadius: 6,
    marginHorizontal: 4,
  },
  ampmCol: { gap: 8 },
  ampmBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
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
  primaryBtnText: { color: "#09090B", fontWeight: "800", fontSize: 14 },
  rowItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingVertical: 10,
    marginTop: 10,
    gap: 8,
  },
  deleteText: { color: "#F87171", fontWeight: "700", fontSize: 13 },
});
