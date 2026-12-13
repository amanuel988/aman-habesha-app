import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import TopNavMenu from "../components/TopNavMenu";

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/about" />

        <View style={styles.header}>
          <Text style={styles.title}>ስለ አማን ሃበሻ (Aman Habesha)</Text>
          <Text style={styles.subtitle}>የስኳር፣ የደም ግፊት እና የጤና ክትትል መተግበሪያ</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.motto}>ጤናችንን በሀገራችን ምርት እንጠበቅ</Text>
          <Text style={styles.body}>
            አማን ሃበሻ ተጠቃሚዎች የዕለት የስኳር ልኬታቸውን፣ የደም ግፊታቸውን (Systolic እና Diastolic)፣
            የሚወስዷቸውን መድሃኒቶች እና የማሳሰቢያ ሰዓቶችን በቀላሉ በስልካቸው እንዲይዙ የተዘጋጀ መተግበሪያ ነው።
          </Text>
          <Text style={styles.body}>
            በመተግበሪያው ወይም በአፕሊኬሽኑ ጋር ማንኛውም ዓይነት ኢረሮች ወይም ስህተቶች ካጋጠሙዎ ከታች በተጠቀሱት
            ኮንታክቶች ዲቨሎፐሩን ወይም የመተግበሪያውን አበልጻጊ መገናኘት ትችላላችሁ።
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>የዲቨሎፐሩ / የአበልጻጊው ኮንታክት</Text>
          <Text style={styles.contactItem}>• Telegram፦ @amexiy</Text>
          <Text style={styles.contactItem}>
            • ስልክ፦ 0907539309 // 0944440747
          </Text>
          <Text style={styles.contactItem}>• Email፦ amanwube963@gmail.com</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#09090B" },
  content: { padding: 16, gap: 14, paddingBottom: 36 },
  header: { paddingVertical: 4 },
  title: { fontSize: 22, fontWeight: "bold", color: "#F59E0B" },
  subtitle: { fontSize: 13, color: "#A1A1AA", marginTop: 4 },
  card: {
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
    gap: 10,
  },
  motto: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FBBF24",
  },
  heading: { fontSize: 16, fontWeight: "700", color: "#FBBF24" },
  body: { fontSize: 14, color: "#E4E4E7", lineHeight: 21 },
  contactItem: { fontSize: 14, color: "#FAFAFA", fontWeight: "600" },
});
