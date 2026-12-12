import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    Linking,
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
    DoctorInfo,
    loadDoctorInfo,
    saveDoctorInfo,
} from "../data/healthStorage";

export default function ClinicScreen() {
  const [doctorInfo, setDoctorInfo] = useState<DoctorInfo>({
    hospitalName: "",
    doctorName: "",
    phone: "",
  });

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadDoctorInfo().then((info) => {
        if (active) setDoctorInfo(info);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const handleSave = async () => {
    await saveDoctorInfo(doctorInfo);
    Alert.alert("ተቀምጧል", "የዶክተር እና የሆስፒታል መረጃ በስልክዎ ተቀምጧል።");
  };

  const handleCall = () => {
    const cleanPhone = doctorInfo.phone.trim();
    if (!cleanPhone) {
      Alert.alert("ስልክ ቁጥር የለም", "እባክዎ መጀመሪያ የስልክ ቁጥር ያስገቡ።");
      return;
    }
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert("መደወል አልተቻለም", `ስልክ ቁጥር፦ ${cleanPhone}`);
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/clinic" />

        <View style={styles.header}>
          <Text style={styles.title}>ሆስፒታል እና የዶክተር መረጃ</Text>
          <Text style={styles.subtitle}>
            ጤናዎን የሚከታተሉበትን ሆስፒታል፣ የዶክተሩን ስም እና ስልክ እዚህ ያስቀምጡ
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>የሆስፒታል / ክሊኒክ ስም</Text>
          <TextInput
            style={styles.input}
            placeholder="ለምሳሌ ሆስፒታል ወይም ክሊኒክ ስም"
            placeholderTextColor="#71717A"
            value={doctorInfo.hospitalName}
            onChangeText={(val) =>
              setDoctorInfo((prev) => ({ ...prev, hospitalName: val }))
            }
          />

          <Text style={styles.label}>የዶክተሩ ስም</Text>
          <TextInput
            style={styles.input}
            placeholder="የዶክተሩ ስም"
            placeholderTextColor="#71717A"
            value={doctorInfo.doctorName}
            onChangeText={(val) =>
              setDoctorInfo((prev) => ({ ...prev, doctorName: val }))
            }
          />

          <Text style={styles.label}>ስልክ ቁጥር</Text>
          <TextInput
            style={styles.input}
            placeholder="+2519..."
            placeholderTextColor="#71717A"
            keyboardType="phone-pad"
            value={doctorInfo.phone}
            onChangeText={(val) =>
              setDoctorInfo((prev) => ({ ...prev, phone: val }))
            }
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSave}>
            <Text style={styles.primaryBtnText}>መረጃ አስቀምጥ</Text>
          </TouchableOpacity>

          {doctorInfo.phone.trim() ? (
            <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
              <Text style={styles.callBtnText}>
                📞 ደውል (
                {doctorInfo.doctorName ||
                  doctorInfo.hospitalName ||
                  doctorInfo.phone}
                )
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#09090B" },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  header: { paddingVertical: 4 },
  title: { fontSize: 22, fontWeight: "bold", color: "#F59E0B" },
  subtitle: { fontSize: 13, color: "#A1A1AA", marginTop: 4 },
  card: {
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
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
  primaryBtn: {
    backgroundColor: "#F59E0B",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 16,
  },
  primaryBtnText: { color: "#09090B", fontWeight: "bold", fontSize: 15 },
  callBtn: {
    backgroundColor: "#15803D",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 12,
  },
  callBtnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
});
