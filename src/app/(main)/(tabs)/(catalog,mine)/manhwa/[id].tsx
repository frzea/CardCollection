import { useManhwa } from "@/api/queries/queries";
import { CollectionsList } from "@/components/collections/collections";
import { createStyles } from "@/design-system/styles/collections";
import { useTheme } from "@/hooks/useTheme";
import { Stack, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";
import { View } from "react-native";

export { ErrorScreen as ErrorBoundary } from "@/components/error-screen/error-screen";

export default function ManhwaDetailScreen() {
  const { id: manhwaId } = useLocalSearchParams<{ id: string }>();
  const { theme, colorScheme } = useTheme();
  const style = useMemo(() => createStyles(theme), [theme]);
  const { data } = useManhwa(manhwaId);

  return (
    <>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack.Screen
        options={{
          title: data?.title.romaji ?? "Manhwa.420",
          headerTitleAlign: "center",
          headerStyle: {
            backgroundColor: theme.searchInput.background,
          },
          headerTintColor: theme.text,
        }}
      />
      <View style={style.content}>
        <CollectionsList manhwaId={manhwaId} />
      </View>
    </>
  );
}
