import { useState } from "react";
import {
    Alert,
    Linking,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import TopNavMenu from "../components/TopNavMenu";

type GuideSection =
  | "levels"
  | "timing"
  | "food"
  | "cholesterol"
  | "checks"
  | "meds"
  | "exercise"
  | "manual";

export default function GuideScreen() {
  const [section, setSection] = useState<GuideSection>("levels");

  const openLink = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert("ሊንክ መክፈት አልተቻለም", "ኢንተርኔት ወይም Browser/YouTube መኖሩን ያረጋግጡ።");
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TopNavMenu currentRoute="/guide" />

        <View style={styles.header}>
          <Text style={styles.title}>የጤና ኖት፣ ደረጃዎች እና ምግብ መመሪያ</Text>
          <Text style={styles.subtitle}>
            የ3-ወር & የዕለት ደረጃዎች፣ ምግብ/ኤክሰርሳይስ ሰዓት፣ ምግብ ዓይነቶች እና ኮሌስትሮል
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[styles.chip, section === "levels" && styles.chipActive]}
              onPress={() => setSection("levels")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "levels" && styles.chipTextActive,
                ]}
              >
                ልኬታ ደረጃዎች
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chip, section === "timing" && styles.chipActive]}
              onPress={() => setSection("timing")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "timing" && styles.chipTextActive,
                ]}
              >
                ምግብ & ኤክሰርሳይስ ሰዓት
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chip, section === "food" && styles.chipActive]}
              onPress={() => setSection("food")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "food" && styles.chipTextActive,
                ]}
              >
                የምግብ ዓይነቶች
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.chip,
                section === "cholesterol" && styles.chipActive,
              ]}
              onPress={() => setSection("cholesterol")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "cholesterol" && styles.chipTextActive,
                ]}
              >
                ኮሌስትሮል
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chip, section === "checks" && styles.chipActive]}
              onPress={() => setSection("checks")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "checks" && styles.chipTextActive,
                ]}
              >
                ቼክ & ትሪክ
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chip, section === "meds" && styles.chipActive]}
              onPress={() => setSection("meds")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "meds" && styles.chipTextActive,
                ]}
              >
                መድሃኒት ጊዜ
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chip, section === "exercise" && styles.chipActive]}
              onPress={() => setSection("exercise")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "exercise" && styles.chipTextActive,
                ]}
              >
                ኤክሰርሳይስ
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chip, section === "manual" && styles.chipActive]}
              onPress={() => setSection("manual")}
            >
              <Text
                style={[
                  styles.chipText,
                  section === "manual" && styles.chipTextActive,
                ]}
              >
                አጠቃቀም መመሪያ
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {section === "levels" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>
              አጠቃላይ የልኬታ ደረጃዎች (ዝቅተኛ/ሚኒመም፣ መካከለኛ/ሞደሬት፣ ከፍተኛ/ማክሲመም)
            </Text>
            <Text style={styles.bullet}>
              • ማስታወሻ፦ እነዚህ አጠቃላይ የግንዛቤ ማጣቀሻዎች ናቸው፤ ለእርስዎ ትክክለኛ ኢላማ እና ውጤት ሁልጊዜ
              ከሐኪምዎ ጋር ያረጋግጡ።
            </Text>
            <Text style={styles.subheading}>
              1. የስኳር ልኬታ (ዕለታዊ እና የ3-ወር HbA1c)
            </Text>
            <Text style={styles.bullet}>
              • ዝቅተኛ (Low / ዝቅተኛ)፦ ከምግብ በፊት/ጾም ላይ በጣም ዝቅተኛ ሲሆን (ለምሳሌ ከ ~70 mg/dL
              በታች) የስኳር መውረድ ምልክቶች (ማላብ፣ መንቀጥቀጥ፣ ማዞር) ሊታዩ ይችላሉ — በፍጥነት ጥንቃቄ
              ያስፈልጋል።
            </Text>
            <Text style={styles.bullet}>
              • መካከለኛ / ሚዛናዊ (Moderate / Target Range)፦ በሐኪም የተቀመጠ የተረጋጋ ክልል ነው፤
              የ3-ወር HbA1c በአጠቃላይ በብዙ ታካሚዎች ላይ ~7% አካባቢ ወይም በሐኪም በተወሰነ ደረጃ መሆን
              ይችላል።
            </Text>
            <Text style={styles.bullet}>
              • ከፍተኛ (High / ከፍተኛ)፦ ከተለመደው በላይ ከፍ ያለ ልኬታ ወይም ከፍተኛ የ3-ወር HbA1c
              የረጅም ጊዜ ቁጥጥር ማስተካከል ወይም የሐኪም ግምገማ እንደሚያስፈልግ ያሳያል።
            </Text>

            <Text style={styles.subheading}>
              2. የደም ግፊት (Systolic / Diastolic)
            </Text>
            <Text style={styles.bullet}>
              • ዝቅተኛ (Low BP)፦ ከተለመደው በታች ሲሆን ማዞር ወይም ድካም ሊሰማ ይችላል፤ የመለኪያ ሁኔታን
              እና ምልክቶችን ለሐኪም ያሳውቁ።
            </Text>
            <Text style={styles.bullet}>
              • መካከለኛ / የተረጋጋ (Moderate / Normal-Target)፦ በእረፍት ሁኔታ የተረጋጋ ወይም
              በሐኪም የተወሰነ ኢላማ ውስጥ የሚገኝ ግፊት ነው።
            </Text>
            <Text style={styles.bullet}>
              • ከፍተኛ (High BP)፦ Systolic ወይም Diastolic ከፍ ብሎ ሲገኝ (በተለይ ተደጋግሞ ወይም
              ከራስ ምታት/ደረት ምቾት ማጣት ጋር) የሐኪም ክትትል ያስፈልጋል።
            </Text>

            <Text style={styles.subheading}>
              3. ኮሌስትሮል (Total / LDL / HDL / Triglycerides)
            </Text>
            <Text style={styles.bullet}>
              • የደም ቅባት ምርመራ በአጠቃላይ ዝቅተኛ/ጥሩ፣ መካከለኛ እና ከፍተኛ ተብሎ በላቦራቶሪ ይነጻጸራል —
              በተለይ LDL እና Triglycerides ከፍ ሲሉና HDL ዝቅ ሲል የአመጋገብ እና የህክምና ማስተካከያ
              አስፈላጊ ሊሆን ይችላል።
            </Text>
          </View>
        ) : null}

        {section === "timing" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>
              ከምግብ በፊት/በኋላ እና ከኤክሰርሳይስ በፊት/በኋላ (~20 ደቂቃ)
            </Text>
            <Text style={styles.bullet}>
              • ምግብ ከመመገብ በፊት (Pre-meal / Fasting)፦ የመነሻ የደም ስኳር ሁኔታን ለማየት ይረዳል፤
              የመድሃኒት ወይም የኢንሱሊን መመሪያ ካለ በሐኪም ትዕዛዝ ብቻ ይከተሉ።
            </Text>
            <Text style={styles.bullet}>
              • ምግብ ከተመገቡ በኋላ (Post-meal)፦ ከምግብ በኋላ የደም ስኳር ጊዜያዊ ከፍታ ሊያሳይ ይችላል፤
              በተለምዶ ምግብ ከተበላ ከ1–2 ሰዓት አካባቢ እየተረጋጋና ወደ መነሻ ሁኔታ እየተመለሰ ይሄዳል (የምግብ
              ዓይነት እና መጠን ትልቅ ልዩነት ያመጣሉ)።
            </Text>
            <Text style={styles.bullet}>
              • ኤክሰርሳይስ ከመስራት ከ20 ደቂቃ በፊት፦ ቀለል ያለ የራስ ሁኔታ ቼክ ያድርጉ (ድካም፣ ማዞር ወይም
              ዝቅተኛ ስኳር ስሜት ካለ መጀመርን ይገምግሙ) እና በቂ ውሃ ይጠጡ።
            </Text>
            <Text style={styles.bullet}>
              • ኤክሰርሳይስ ከሰሩ ከ20 ደቂቃ በኋላ፦ ሰውነት እንዲረጋጋ እረፍት ያድርጉ፣ ውሃ ይጠጡ እና
              የስኳር/BP ሁኔታዎን ወይም ማንኛውንም የድካም/ማዞር ምልክት ያስተውሉ።
            </Text>
          </View>
        ) : null}

        {section === "food" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>
              የምግብ ዓይነቶች፦ መመገብ ያለባቸው እና መቀነስ/ማስወገድ ያለባቸው
            </Text>
            <Text style={styles.subheading}>መመገብ / ማበረታታት ያለባቸው ምግቦች</Text>
            <Text style={styles.bullet}>
              • ፋይበር ያላቸው ምግቦች፦ አትክልት (ጎመን፣ ካሮት፣ ሰላጣ...)፣ ጥራጥሬ (ምስር፣ አተር፣
              ባቄላ...) እና ሙሉ እህሎች የደም ስኳር በድንገት ከፍ እንዳይል ለመርዳት ይረዳሉ።
            </Text>
            <Text style={styles.bullet}>
              • ጤናማ ቅባት እና ፕሮቲን፦ በተመጣጣኝ መጠን የምግብ ዘይት፣ ለውዝ/ዘር፣ አሳ ወይም የዶሮ/ስጋ ቆዳ
              የተነሳ ፕሮቲን እና በቂ ውሃ።
            </Text>

            <Text style={styles.subheading}>መቀነስ ወይም ማስወገድ ያለባቸው ምግቦች</Text>
            <Text style={styles.bullet}>
              • ከፍተኛ ስኳር እና የጣፋጭ መጠጦች/ምግቦች፦ ስኳር የበዛባቸው መጠጦች፣ ኬክ፣ ከረሜላ እና ከፍተኛ
              የተጣራ ካርቦሃይድሬት የደም ስኳርን በፍጥነት ሊያነሱ ይችላሉ።
            </Text>
            <Text style={styles.bullet}>
              • ከፍተኛ ቅባት እና የተጠበሱ ምግቦች፦ ጥብስ፣ ከፍተኛ የቅባት/የቅቤ/የመጥበሻ ምግቦች ለኮሌስትሮል እና
              ለልብ ጤና ጫና ሊፈጥሩ ይችላሉ።
            </Text>
            <Text style={styles.bullet}>
              • ከፍተኛ ጨው፦ የደም ግፊትን ሊያሳድግ ስለሚችል የጨው አጠቃቀምን መቀነስ ተገቢ ነው።
            </Text>
          </View>
        ) : null}

        {section === "cholesterol" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>ኮሌስትሮል (Cholesterol) እና ተያያዥነት</Text>
            <Text style={styles.bullet}>
              • የስኳር እና የደም ግፊት ክትትል ያላቸው ሰዎች የደም ቅባት (ኮሌስትሮል) ሁኔታንም አብረው ማየት
              በጣም አስፈላጊ ነው፤ ምክንያቱም ከፍተኛ ስኳር እና ደም ግፊት በደም ስሮች ላይ ተጨማሪ ጫና ሊያስከትሉ
              ይችላሉ።
            </Text>
            <Text style={styles.bullet}>
              • ዋና ዋና ክፍሎች፦ LDL፣ HDL እና Triglycerides ናቸው። የላቦራቶሪ ውጤትን ከሐኪምዎ ጋር
              አብረው ይመልከቱ።
            </Text>
          </View>
        ) : null}

        {section === "checks" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>
              የራስን ሁኔታ ለማስተዋል የሚረዱ ቀላል ቼኮች እና ትሪኮች
            </Text>
            <Text style={styles.bullet}>
              • የመለኪያ እረፍት ትሪክ፦ ደም ግፊት ከመለካትዎ በፊት 5 ደቂቃ በጸጥታ ተቀምጠው ያርፉ።
            </Text>
            <Text style={styles.bullet}>
              • የምልክት ማስተዋል ቼክ፦ ድንገተኛ ማላብ፣ መንቀጥቀጥ፣ ማዞር፣ የራስ ምታት ወይም እብጠት ሲታይ
              ቀኑንና ሰዓቱን ይመዝግቡ እና ለሐኪም ይንገሩ።
            </Text>
          </View>
        ) : null}

        {section === "meds" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>የመድሃኒት አወሳሰድ ጊዜያት</Text>
            <Text style={styles.bullet}>
              • Metformin፣ Insulin፣ የደም ግፊት መድሃኒቶች እና የኮሌስትሮል መድሃኒቶች እንደ ዓይነታቸው
              እና እንደ ሐኪም ትዕዛዝ ብቻ ይወሰዳሉ፤ መጠንን ወይም ሰዓትን በራስዎ አይቀይሩ።
            </Text>
          </View>
        ) : null}

        {section === "exercise" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>ቀላል ኤክሰርሳይሶች እና የዩቲዩብ ሊንኮች</Text>
            <Text style={styles.bullet}>
              • ፈጣን እርምጃ (Walking) እና ቀላል እንቅስቃሴዎች ለስኳር፣ ለደም ግፊት እና ለኮሌስትሮል
              አጠቃላይ ጤና ይረዳሉ።
            </Text>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() =>
                openLink(
                  "https://www.youtube.com/results?search_query=exercise+to+lower+cholesterol+and+blood+sugar",
                )
              }
            >
              <Text style={styles.linkText}>
                ▶ YouTube፦ ለኮሌስትሮል እና ለስኳር ቀላል ኤክሰርሳይሶች
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() =>
                openLink(
                  "https://www.youtube.com/results?search_query=best+exercise+for+high+blood+pressure+hypertension",
                )
              }
            >
              <Text style={styles.linkText}>
                ▶ YouTube፦ ለደም ግፊት ምርጥ ኤክሰርሳይሶች
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {section === "manual" ? (
          <View style={styles.card}>
            <Text style={styles.heading}>የአማን ሃበሻ አጠቃቀም መመሪያ</Text>
            <Text style={styles.bullet}>
              • በ«☰ ሜኑ» በኩል ወደ ዋና ገጽ፣ መድሃኒቶች እና የክትትል ዓይነት፣ ታሪክ፣ ሆስፒታል እና ዶክተር፣
              ኖት እና ስለ አማን ሃበሻ መግባት ይችላሉ።
            </Text>
          </View>
        ) : null}

        <Text style={styles.disclaimer}>
          ማሳሰቢያ፦ ይህ መተግበሪያ ለግል መዝገብ እና የጤና ግንዛቤ የሚረዳ ነው፤ የሕክምና ውሳኔዎችን ከሐኪምዎ ጋር
          ያረጋግጡ።
        </Text>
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
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: "#09090B",
    borderWidth: 1,
    borderColor: "#3F3F46",
  },
  chipActive: { backgroundColor: "#F59E0B", borderColor: "#F59E0B" },
  chipText: { color: "#D4D4D8", fontSize: 12, fontWeight: "500" },
  chipTextActive: { color: "#09090B", fontWeight: "700" },
  heading: { fontSize: 16, fontWeight: "700", color: "#FBBF24" },
  subheading: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FAFAFA",
    marginTop: 4,
  },
  bullet: { fontSize: 13, color: "#E4E4E7", lineHeight: 20 },
  linkBtn: {
    backgroundColor: "#27272A",
    borderWidth: 1,
    borderColor: "#F59E0B",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  linkText: { color: "#FBBF24", fontSize: 13, fontWeight: "600" },
  disclaimer: { fontSize: 12, color: "#A1A1AA", fontStyle: "italic" },
});
