import { StyleSheet } from "react-native";
import { colors, spacing, radii, shadows, typography } from "./tokens";

export const baseStyles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bgPage,
  },

  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.lg,
    padding: spacing.s5,
    ...shadows.card,
  },

  cardSmall: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.md,
    padding: spacing.s4,
    ...shadows.card,
  },

  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textHeading,
    marginBottom: spacing.s3,
  },

  labelHeading: {
    ...typography.labelHeading,
    color: colors.textPrimary,
  },

  bodyText: {
    ...typography.body,
    color: colors.textPrimary,
  },

  bodyBold: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },

  secondaryText: {
    ...typography.body,
    color: colors.textSecondary,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.s3,
  },

  header: {
    paddingHorizontal: spacing.s4,
    paddingTop: 56,
    paddingBottom: spacing.s3,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  headerTitle: {
    ...typography.sectionTitle,
    color: colors.textHeading,
  },

  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    paddingVertical: spacing.s3,
    paddingHorizontal: spacing.s5,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600" as const,
  },

  outlineButton: {
    backgroundColor: "transparent",
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.s3,
    paddingHorizontal: spacing.s5,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },

  outlineButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "600" as const,
  },

  input: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s3,
    fontSize: 15,
    color: colors.textPrimary,
  },
});
