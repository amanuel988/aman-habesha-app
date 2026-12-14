import AsyncStorage from "@react-native-async-storage/async-storage";

export type CareFocus = "both" | "sugar" | "bp";
export type ThemeMode = "dark" | "light";

export type MeasurementTiming =
  | "ጠዋት ከምግብ በፊት"
  | "ጠዋት ከመድሃኒት በፊት እና ከምግብ በፊት"
  | "ከምግብ በኋላ 2 ሰዓት ቆይቶ"
  | "ከምግብ በኋላ 4 ሰዓት ቆይቶ"
  | "ከምግብ በኋላ 8 ሰዓት ቆይቶ"
  | "ማታ ከመድሃኒት በፊት"
  | "ማታ ከምግብ እና መድሃኒት በኋላ እስከ 3 ሰዓት ውስጥ";

export type MedCategory = "የስኳር" | "የግፊት" | "ኮሌስትሮል" | "ሁሉም";

export const MEASUREMENT_TIMINGS: MeasurementTiming[] = [
  "ጠዋት ከምግብ በፊት",
  "ጠዋት ከመድሃኒት በፊት እና ከምግብ በፊት",
  "ከምግብ በኋላ 2 ሰዓት ቆይቶ",
  "ከምግብ በኋላ 4 ሰዓት ቆይቶ",
  "ከምግብ በኋላ 8 ሰዓት ቆይቶ",
  "ማታ ከመድሃኒት በፊት",
  "ማታ ከምግብ እና መድሃኒት በኋላ እስከ 3 ሰዓት ውስጥ",
];

export const MED_CATEGORIES: MedCategory[] = ["የስኳር", "የግፊት", "ኮሌስትሮል", "ሁሉም"];

export interface ClientInfo {
  fullName: string;
  phone: string;
  age: string;
  weight: string;
  hba1c3Month: string;
  eyeStatus: string;
  kidneyStatus: string;
  cholesterolInfo: string;
}

export interface HealthRecord {
  id: string;
  sugar: string;
  systolic: string;
  diastolic: string;
  timing: MeasurementTiming;
  medCategory: MedCategory;
  medications: string[];
  note: string;
  ethiopianDate: string;
  time: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  timeHHmm: string;
  alwaysRepeat: boolean;
  notificationId?: string;
}

export interface DoctorInfo {
  hospitalName: string;
  doctorName: string;
  phone: string;
}

export const APP_VERSION = "v2.0.1";

export const STORAGE_KEYS = {
  RECORDS: "@et_care_v2_health_records",
  PROFILE: "@et_care_v2_care_profile",
  REMINDERS: "@et_care_v2_reminders",
  DOCTOR: "@et_care_v2_doctor_info",
  CLIENT: "@et_care_v2_client_info",
  THEME: "@et_care_v2_theme_mode",
};

const ETHIOPIAN_MONTHS = [
  "መስከረም",
  "ጥቅምት",
  "ኅዳር",
  "ታኅሣሥ",
  "ጥር",
  "የካቲት",
  "መጋቢት",
  "ሚያዝያ",
  "ግንቦት",
  "ሰኔ",
  "ሐምሌ",
  "ነሐሴ",
  "ጳጉሜ",
];

export function formatEthiopianDate(date: Date = new Date()): string {
  // Gregorian to Ethiopian conversion (standard civil algorithm)
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const isLeapGregorian =
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const newYearDay = isLeapGregorian ? 12 : 11;

  const currentJdn = Math.floor(
    (1461 * (year + 4800 + Math.floor((month - 14) / 12))) / 4 +
      (367 * (month - 2 - 12 * Math.floor((month - 14) / 12))) / 12 -
      Math.floor(
        (3 * Math.floor((year + 4900 + Math.floor((month - 14) / 12)) / 100)) /
          4,
      ) +
      day -
      32075,
  );

  let ethYear = year - 8;
  let ethNewYearJdn = Math.floor(
    (1461 * (year + 4800 + Math.floor((9 - 14) / 12))) / 4 +
      (367 * (9 - 2 - 12 * Math.floor((9 - 14) / 12))) / 12 -
      Math.floor(
        (3 * Math.floor((year + 4900 + Math.floor((9 - 14) / 12)) / 100)) / 4,
      ) +
      newYearDay -
      32075,
  );

  if (currentJdn < ethNewYearJdn) {
    ethYear = year - 9;
    const prevLeap =
      ((year - 1) % 4 === 0 && (year - 1) % 100 !== 0) ||
      (year - 1) % 400 === 0;
    ethNewYearJdn = Math.floor(
      (1461 * (year - 1 + 4800 + Math.floor((9 - 14) / 12))) / 4 +
        (367 * (9 - 2 - 12 * Math.floor((9 - 14) / 12))) / 12 -
        Math.floor(
          (3 *
            Math.floor((year - 1 + 4900 + Math.floor((9 - 14) / 12)) / 100)) /
            4,
        ) +
        (prevLeap ? 12 : 11) -
        32075,
    );
  }

  const diffDays = currentJdn - ethNewYearJdn;
  const ethMonthIndex = Math.min(12, Math.floor(diffDays / 30));
  const ethDay = (diffDays % 30) + 1;

  return `${ETHIOPIAN_MONTHS[ethMonthIndex]} ${ethDay}, ${ethYear} ዓ.ም`;
}

export async function loadRecords(): Promise<HealthRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.RECORDS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveRecords(records: HealthRecord[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
}

export async function loadProfile(): Promise<{
  careFocus: CareFocus;
  selectedMeds: string[];
}> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return { careFocus: "both", selectedMeds: [] };
    const parsed = JSON.parse(raw);
    return {
      careFocus: parsed.careFocus || "both",
      selectedMeds: Array.isArray(parsed.selectedMeds)
        ? parsed.selectedMeds
        : [],
    };
  } catch {
    return { careFocus: "both", selectedMeds: [] };
  }
}

export async function saveProfile(profile: {
  careFocus: CareFocus;
  selectedMeds: string[];
}): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

export async function loadReminders(): Promise<ReminderItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.REMINDERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveReminders(reminders: ReminderItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
}

export async function loadDoctorInfo(): Promise<DoctorInfo> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.DOCTOR);
    if (!raw) return { hospitalName: "", doctorName: "", phone: "" };
    const parsed = JSON.parse(raw);
    return {
      hospitalName: parsed.hospitalName || "",
      doctorName: parsed.doctorName || "",
      phone: parsed.phone || "",
    };
  } catch {
    return { hospitalName: "", doctorName: "", phone: "" };
  }
}

export async function saveDoctorInfo(info: DoctorInfo): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.DOCTOR, JSON.stringify(info));
}

export async function loadClientInfo(): Promise<ClientInfo> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.CLIENT);
    if (!raw) {
      return {
        fullName: "",
        phone: "",
        age: "",
        weight: "",
        hba1c3Month: "",
        eyeStatus: "",
        kidneyStatus: "",
        cholesterolInfo: "",
      };
    }
    const parsed = JSON.parse(raw);
    return {
      fullName: parsed.fullName || "",
      phone: parsed.phone || "",
      age: parsed.age || "",
      weight: parsed.weight || "",
      hba1c3Month: parsed.hba1c3Month || "",
      eyeStatus: parsed.eyeStatus || "",
      kidneyStatus: parsed.kidneyStatus || "",
      cholesterolInfo: parsed.cholesterolInfo || "",
    };
  } catch {
    return {
      fullName: "",
      phone: "",
      age: "",
      weight: "",
      hba1c3Month: "",
      eyeStatus: "",
      kidneyStatus: "",
      cholesterolInfo: "",
    };
  }
}

export async function saveClientInfo(info: ClientInfo): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.CLIENT, JSON.stringify(info));
}

export async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
    return raw === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.THEME, mode);
}

export function buildFullCsvReport(
  client: ClientInfo,
  records: HealthRecord[],
): string {
  const esc = (val: string | undefined) =>
    `"${String(val || "-").replace(/"/g, '""')}"`;

  const clientBlock = [
    "=== ET_CARE v2.0 CLIENT PROFILE ===",
    `Full Name,${esc(client.fullName)}`,
    `Phone,${esc(client.phone)}`,
    `Age,${esc(client.age)}`,
    `Weight (kg),${esc(client.weight)}`,
    `3-Month HbA1c,${esc(client.hba1c3Month)}`,
    `Eye Status,${esc(client.eyeStatus)}`,
    `Kidney Status,${esc(client.kidneyStatus)}`,
    `Cholesterol,${esc(client.cholesterolInfo)}`,
    "",
    "=== HISTORY RECORDS ===",
    "Ethiopian Date,Local Time,Timing,Med Category,Sugar (mg/dL),Systolic,Diastolic,Medications,Additional Note",
  ].join("\n");

  const recordRows = records.map((r) => {
    const meds = (r.medications || []).join(" | ");
    return [
      esc(r.ethiopianDate),
      esc(r.time),
      esc(r.timing),
      esc(r.medCategory),
      esc(r.sugar),
      esc(r.systolic),
      esc(r.diastolic),
      esc(meds),
      esc(r.note),
    ].join(",");
  });

  return [clientBlock, ...recordRows].join("\n");
}

export function generateEnhancedHealthAiNote(
  client: ClientInfo,
  records: HealthRecord[],
): string {
  const latest = records[0];
  const lines: string[] = [];

  lines.push(
    `ET_CARE (${APP_VERSION}) AI የጤና ምክር${client.fullName ? ` ለ${client.fullName}` : ""}፦`,
  );

  if (
    client.hba1c3Month ||
    client.eyeStatus ||
    client.kidneyStatus ||
    client.cholesterolInfo
  ) {
    const profileNotes: string[] = [];
    if (client.hba1c3Month)
      profileNotes.push(`የ3-ወር HbA1c: ${client.hba1c3Month}`);
    if (client.cholesterolInfo)
      profileNotes.push(`ኮሌስትሮል: ${client.cholesterolInfo}`);
    if (client.eyeStatus) profileNotes.push(`ዓይን: ${client.eyeStatus}`);
    if (client.kidneyStatus) profileNotes.push(`ኩላሊት: ${client.kidneyStatus}`);
    lines.push(`• የቅፅ ማጠቃለያ፦ ${profileNotes.join(" | ")}።`);
  }

  if (!latest) {
    lines.push(
      "• ገና የተመዘገበ የዕለት ልኬታ የለም። የልኬታ ሁኔታን (ከምግብ በፊት/በኋላ ወይም ከመድሃኒት በፊት/በኋላ) መርጠው ልኬታ ሲያስገቡ በዚያው ሁኔታ የተመሰረተ ምክር ይሰጣል።",
    );
  } else {
    lines.push(
      `• የቅርብ ጊዜ ልኬታ (${latest.ethiopianDate}) — ሁኔታ፦ "${latest.timing}" | መድሃኒት፦ "${latest.medCategory}"።`,
    );

    const sugarNum = Number(latest.sugar);
    if (latest.sugar && !Number.isNaN(sugarNum)) {
      const isAfterMeal = latest.timing.includes("በኋላ");
      if (sugarNum < 70) {
        lines.push(
          `• ስኳር (${latest.sugar} mg/dL) ዝቅተኛ ነው። በተለይ "${latest.timing}" ላይ ድካም፣ ማዞር ወይም ማላብ ካለ በፍጥነት ጥንቃቄ ያድርጉና ሐኪም ያማክሩ።`,
        );
      } else if (!isAfterMeal && sugarNum > 130) {
        lines.push(
          `• ከምግብ/መድሃኒት በፊት ስኳር (${latest.sugar} mg/dL) ከመደበኛው የጾም/ቅድመ-ምግብ ክልል ከፍ ብሏል — የአመጋገብና የመድሃኒት መርሃ ግብርን ከሐኪምዎ ጋር ያረጋግጡ።`,
        );
      } else if (isAfterMeal && sugarNum > 180) {
        lines.push(
          `• ከምግብ በኋላ (${latest.timing}) ስኳር (${latest.sugar} mg/dL) ከፍ ያለ ነው — የምግብ መጠንን/ካርቦሃይድሬትን እና የድህረ-ምግብ እንቅስቃሴን ይከታተሉ።`,
        );
      } else {
        lines.push(
          `• ስኳር (${latest.sugar} mg/dL) ለ"${latest.timing}" ሁኔታ በተረጋጋ ክልል አካባቢ ይታያል።`,
        );
      }
    }

    const sysNum = Number(latest.systolic);
    const diaNum = Number(latest.diastolic);
    if (
      (latest.systolic && !Number.isNaN(sysNum) && sysNum >= 140) ||
      (latest.diastolic && !Number.isNaN(diaNum) && diaNum >= 90)
    ) {
      lines.push(
        `• የደም ግፊት (${latest.systolic || "-"}/${latest.diastolic || "-"}) ከፍ ያለ ሊሆን ይችላል — 5 ደቂቃ በእረፍት ደግመው ይለኩና የ"${latest.medCategory}" ክትትልን ለሐኪም ያሳውቁ።`,
      );
    } else if (latest.systolic || latest.diastolic) {
      lines.push(
        `• የደም ግፊት (${latest.systolic || "-"}/${latest.diastolic || "-"}) ተመዝግቧል።`,
      );
    }
  }

  lines.push(
    "• ማሳሰቢያ፦ ይህ AI ምክር ለግንዛቤ እና ለመረጃ ማደራጀት ብቻ ነው፤ የሕክምና ውሳኔዎችን ሁልጊዜ ከሐኪምዎ ጋር ያረጋግጡ።",
  );

  return lines.join("\n");
}
