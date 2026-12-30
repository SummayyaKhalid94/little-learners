import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});
export async function notifyNewHomework(count: number): Promise<void> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("homework", {
      name: "New homework",
      importance: Notifications.AndroidImportance.DEFAULT
    });
  }
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "New homework is ready!",
      body: count ? `${count} video link(s) found in the PDF.` : "A new homework PDF was imported.",
      sound: false
    },
    trigger: null
  });
}
