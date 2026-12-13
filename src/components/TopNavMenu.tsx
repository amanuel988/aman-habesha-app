import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type AppRoute =
  | "/"
  | "/client"
  | "/alarm"
  | "/history"
  | "/meds"
  | "/clinic"
  | "/guide"
  | "/about";

interface TopNavMenuProps {
  currentRoute: AppRoute;
}

const MENU_ITEMS: { label: string; route: AppRoute }[] = [
  { label: "🏠 ዋና ገጽ (ልኬታ & AI)", route: "/" },
  { label: "👤 የደንበኛ መረጃ ቅፅ", route: "/client" },
  { label: "⏰ አላርም & ማሳሰቢያ", route: "/alarm" },
  { label: "📋 ታሪክ (History & Export)", route: "/history" },
  { label: "💊 መድሃኒቶች እና ክትትል", route: "/meds" },
  { label: "🏥 ሆስፒታል እና ዶክተር", route: "/clinic" },
  { label: "📘 ኖት እና መመሪያ", route: "/guide" },
  { label: "ℹ️ ስለ ET_CARE / አማን ሐበሻ", route: "/about" },
];

export default function TopNavMenu({ currentRoute }: TopNavMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSelect = (route: AppRoute) => {
    setOpen(false);
    if (route !== currentRoute) {
      router.navigate(route);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.bar}>
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => setOpen((prev) => !prev)}
        >
          <Text style={styles.menuBtnText}>{open ? "✕ ዝጋ" : "☰ ሜኑ"}</Text>
        </TouchableOpacity>

        <View style={styles.quickTabs}>
          <TouchableOpacity
            style={[
              styles.miniTab,
              currentRoute === "/" && styles.miniTabActive,
            ]}
            onPress={() => handleSelect("/")}
          >
            <Text
              style={[
                styles.miniTabText,
                currentRoute === "/" && styles.miniTabTextActive,
              ]}
            >
              ዋና ገጽ
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.miniTab,
              currentRoute === "/client" && styles.miniTabActive,
            ]}
            onPress={() => handleSelect("/client")}
          >
            <Text
              style={[
                styles.miniTabText,
                currentRoute === "/client" && styles.miniTabTextActive,
              ]}
            >
              ደንበኛ ቅፅ
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.miniTab,
              currentRoute === "/alarm" && styles.miniTabActive,
            ]}
            onPress={() => handleSelect("/alarm")}
          >
            <Text
              style={[
                styles.miniTabText,
                currentRoute === "/alarm" && styles.miniTabTextActive,
              ]}
            >
              አላርም
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.miniTab,
              currentRoute === "/history" && styles.miniTabActive,
            ]}
            onPress={() => handleSelect("/history")}
          >
            <Text
              style={[
                styles.miniTabText,
                currentRoute === "/history" && styles.miniTabTextActive,
              ]}
            >
              ታሪክ
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {open ? (
        <View style={styles.dropdown}>
          {MENU_ITEMS.map((item) => {
            const active = item.route === currentRoute;
            return (
              <TouchableOpacity
                key={item.route}
                style={[
                  styles.dropdownItem,
                  active && styles.dropdownItemActive,
                ]}
                onPress={() => handleSelect(item.route)}
              >
                <Text
                  style={[
                    styles.dropdownText,
                    active && styles.dropdownTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 12,
    gap: 8,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    flexWrap: "wrap",
  },
  menuBtn: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
  },
  menuBtnText: { color: "#09090B", fontWeight: "800", fontSize: 13 },
  quickTabs: { flexDirection: "row", gap: 5, flexWrap: "wrap", flex: 1 },
  miniTab: {
    backgroundColor: "#18181B",
    borderWidth: 1,
    borderColor: "#3F3F46",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
  },
  miniTabActive: { backgroundColor: "#27272A", borderColor: "#F59E0B" },
  miniTabText: { color: "#D4D4D8", fontSize: 12, fontWeight: "600" },
  miniTabTextActive: { color: "#FBBF24", fontWeight: "700" },
  dropdown: {
    backgroundColor: "#18181B",
    borderWidth: 1,
    borderColor: "#F59E0B",
    borderRadius: 10,
    padding: 6,
    gap: 4,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  dropdownItemActive: { backgroundColor: "#27272A" },
  dropdownText: { color: "#FAFAFA", fontSize: 14, fontWeight: "500" },
  dropdownTextActive: { color: "#FBBF24", fontWeight: "700" },
});
