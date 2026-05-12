import React, { useEffect, useCallback } from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts, BeVietnamPro_400Regular, BeVietnamPro_600SemiBold, BeVietnamPro_700Bold } from "@expo-google-fonts/be-vietnam-pro";
import { Camera, ListTodo, History, Settings } from "lucide-react-native";

import ScanScreen from "./src/screens/ScanScreen";
import BatchScreen from "./src/screens/BatchScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import { setApiBase } from "./src/lib/api";
import { colors } from "./src/theme/tokens";

const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, typeof Camera> = {
  Scan: Camera,
  Batch: ListTodo,
  History: History,
  Settings: Settings,
};

export default function App() {
  const [fontsLoaded] = useFonts({
    BeVietnamPro_400Regular,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
  });

  useEffect(() => {
    AsyncStorage.getItem("@scandoc_api_url").then((val) => {
      if (val) setApiBase(val);
    });
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color }) => {
            const Icon = TAB_ICONS[route.name] ?? Camera;
            return <Icon size={22} color={color} strokeWidth={focused ? 2.2 : 1.8} />;
          },
          tabBarStyle: {
            backgroundColor: colors.bgCard,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 80,
            paddingBottom: 20,
            paddingTop: 8,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "600",
            fontFamily: "BeVietnamPro_600SemiBold",
          },
        })}
      >
        <Tab.Screen
          name="Scan"
          component={ScanScreen}
          options={{ tabBarLabel: "Chụp" }}
        />
        <Tab.Screen
          name="Batch"
          component={BatchScreen}
          options={{ tabBarLabel: "Hàng đợi" }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{ tabBarLabel: "Lịch sử" }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ tabBarLabel: "Cài đặt" }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bgPage,
    alignItems: "center",
    justifyContent: "center",
  },
});
