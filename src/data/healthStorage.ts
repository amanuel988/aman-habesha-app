import AsyncStorage from "@react-native-async-storage/async-storage";

export type CareFocus = "both" | "sugar" | "bp";

export interface HealthRecord {
  id: string;
  sugar: string;
  systolic: string;
  diastolic: string;
  medications: string[];
  note: string;
  time: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  timeHHmm: string;
  notificationId?: string;
}

export interface DoctorInfo {
  hospitalName: string;
  doctorName: string;
  phone: string;
}

export const STORAGE_KEYS = {
  RECORDS: "@aman_habesha_health_records_v1",
  PROFILE: "@aman_habesha_care_profile_v1",
  REMINDERS: "@aman_habesha_reminders_v1",
  DOCTOR: "@aman_habesha_doctor_info_v1",
};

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
