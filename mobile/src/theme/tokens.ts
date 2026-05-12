import { TextStyle, ViewStyle } from "react-native";

export const colors = {
  primary: "#1E74D4",
  primaryLight: "#E8F1FB",
  primaryText: "#1E74D4",

  success: "#00B050",
  successLight: "#E6F5EC",
  danger: "#D9001B",
  dangerLight: "#FDECEA",
  warning: "#F59E0B",

  bgPage: "#F4F6FA",
  bgCard: "#FFFFFF",
  border: "#E0E6EF",

  textPrimary: "#1A1A2E",
  textSecondary: "#6B7280",
  textHeading: "#1E74D4",

  sidebarBg: "#1E3A5F",

  chartBlue: "#1E74D4",
  chartGreen: "#00B050",
};

export const spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
} as const;

export const shadows: Record<string, ViewStyle> = {
  card: {
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHover: {
    shadowColor: "#1E74D4",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
};

export const typography: Record<string, TextStyle> = {
  sectionTitle: { fontSize: 18, fontWeight: "700", lineHeight: 25 },
  labelHeading: { fontSize: 14, fontWeight: "600", lineHeight: 20 },
  body: { fontSize: 13, fontWeight: "400", lineHeight: 21 },
  bodyBold: { fontSize: 13, fontWeight: "600", lineHeight: 21 },
  statLarge: { fontSize: 28, fontWeight: "700", lineHeight: 34 },
  statLabel: { fontSize: 12, fontWeight: "400", lineHeight: 17 },
  link: { fontSize: 13, fontWeight: "400", lineHeight: 18 },
  navIcon: { fontSize: 11, fontWeight: "400", lineHeight: 13 },
};
