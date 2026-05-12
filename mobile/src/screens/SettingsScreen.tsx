import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Wifi, Save, TestTube, BookOpen, Info } from "lucide-react-native";
import { setApiBase } from "../lib/api";
import Card from "../components/Card";
import { colors, spacing, radii, shadows, typography } from "../theme/tokens";

const API_URL_KEY = "@scandoc_api_url";

export default function SettingsScreen() {
  const [apiUrl, setApiUrl] = useState("http://172.16.1.80:8000");
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(API_URL_KEY).then((val) => {
      if (val) {
        setApiUrl(val);
        setApiBase(val);
      }
    });
  }, []);

  async function handleSave() {
    const trimmed = apiUrl.replace(/\/+$/, "");
    await AsyncStorage.setItem(API_URL_KEY, trimmed);
    setApiBase(trimmed);
    Alert.alert("Đã lưu", `API URL: ${trimmed}`);
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const url = `${apiUrl.replace(/\/+$/, "")}/health`;
      setTestResult(`Đang kết nối ${url}...`);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (res.ok) {
        const body = await res.text();
        setTestResult(`Kết nối thành công! (${res.status}) ${body}`);
      } else {
        setTestResult(`Server trả về lỗi ${res.status}`);
      }
    } catch (err: any) {
      const msg =
        err?.name === "AbortError"
          ? "Hết thời gian (10s). Điện thoại không kết nối được server.\n\n→ Kiểm tra: cùng WiFi? Firewall? IP đúng chưa?"
          : `Lỗi: ${err?.message ?? "Không thể kết nối"}`;
      setTestResult(msg);
    } finally {
      setTesting(false);
    }
  }

  const isSuccess = testResult?.includes("thành công");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Cài đặt</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Card title="Server API">
          <View style={styles.serverIcon}>
            <Wifi size={20} color={colors.primary} strokeWidth={2} />
            <Text style={styles.sectionDesc}>
              Nhập địa chỉ IP của server backend. Đảm bảo điện thoại và máy tính
              cùng mạng WiFi.
            </Text>
          </View>

          <TextInput
            style={styles.input}
            value={apiUrl}
            onChangeText={setApiUrl}
            placeholder="http://192.168.1.100:8000"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.testBtn}
              onPress={handleTest}
              disabled={testing}
            >
              {testing ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <TestTube size={16} color={colors.primary} strokeWidth={2} />
              )}
              <Text style={styles.testBtnText}>
                {testing ? "Đang test..." : "Test kết nối"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Save size={16} color="#fff" strokeWidth={2} />
              <Text style={styles.saveBtnText}>Lưu</Text>
            </TouchableOpacity>
          </View>

          {testResult && (
            <View style={[styles.testResultBox, {
              backgroundColor: isSuccess ? colors.successLight : colors.dangerLight,
            }]}>
              <Text style={[styles.testResult, {
                color: isSuccess ? colors.success : colors.danger,
              }]}>
                {testResult}
              </Text>
            </View>
          )}
        </Card>

        <Card title="Hướng dẫn" style={{ marginTop: spacing.s4 }}>
          <View style={styles.helpRow}>
            <BookOpen size={16} color={colors.primary} strokeWidth={2} />
            <Text style={styles.helpText}>
              1. Chạy backend trên máy tính:{"\n"}
              {"   "}uvicorn scandocument_api.main:app --host 0.0.0.0{"\n\n"}
              2. Kiểm tra IP máy tính:{"\n"}
              {"   "}Windows: ipconfig → IPv4 Address{"\n"}
              {"   "}Mac: ifconfig → en0 → inet{"\n\n"}
              3. Nhập IP vào ô trên, ví dụ:{"\n"}
              {"   "}http://192.168.1.100:8000{"\n\n"}
              4. Nhấn "Test kết nối" để kiểm tra
            </Text>
          </View>
        </Card>

        <Card title="Thông tin" style={{ marginTop: spacing.s4 }}>
          <View style={styles.infoRow}>
            <Info size={16} color={colors.primary} strokeWidth={2} />
            <Text style={styles.infoText}>
              ScanDocument Mobile v1.0.0{"\n"}
              Expo SDK 54 · React Native
            </Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPage,
  },
  header: {
    paddingHorizontal: spacing.s4,
    paddingTop: 56,
    paddingBottom: spacing.s3,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.textHeading,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.s4,
    paddingBottom: 100,
  },
  serverIcon: {
    flexDirection: "row",
    gap: spacing.s2,
    marginBottom: spacing.s3,
    alignItems: "flex-start",
  },
  sectionDesc: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  input: {
    backgroundColor: colors.bgPage,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s3,
    color: colors.textPrimary,
    fontSize: 15,
    fontFamily: "monospace",
  },
  btnRow: {
    flexDirection: "row",
    gap: spacing.s3,
    marginTop: spacing.s3,
  },
  testBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: radii.sm,
    paddingVertical: spacing.s3,
  },
  testBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  saveBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    paddingVertical: spacing.s3,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  testResultBox: {
    marginTop: spacing.s3,
    padding: spacing.s3,
    borderRadius: radii.sm,
  },
  testResult: {
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 20,
  },
  helpRow: {
    flexDirection: "row",
    gap: spacing.s2,
    alignItems: "flex-start",
  },
  helpText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 20,
    fontFamily: "monospace",
    fontSize: 12,
  },
  infoRow: {
    flexDirection: "row",
    gap: spacing.s2,
    alignItems: "flex-start",
  },
  infoText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
});
