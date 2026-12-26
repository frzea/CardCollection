import { colors, gaps, spacing } from "@/design-system/index";
import type { Theme } from "@/design-system/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      flex: 1,
      paddingHorizontal: spacing.md,
      gap: gaps.xm,
      backgroundColor: /*theme.background*/ "blue",
    },
    modalBgContainer: {
      flex: 1,
      justifyContent: "flex-end",
      alignItems: "center",
      backgroundColor: "rgba(0,0,0,0.7)",
    },
    modal: {
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      height: "30%",
      backgroundColor: "#ffff",
      bottom: 0,
    },
    adminAria: {
      flex: 1,
      flexDirection: "row",
      padding: spacing.sm,
      gap: gaps.xm,
    },
    button: {
      justifyContent: "center",
      alignItems: "center",
      height: spacing.xxl,
      width: spacing.xl * 6,
      backgroundColor: theme.iconColor,
      alignSelf: "flex-end",
    },
    errorText: {
      color: colors.warning,
      marginBottom: spacing.md,
    },
  });
