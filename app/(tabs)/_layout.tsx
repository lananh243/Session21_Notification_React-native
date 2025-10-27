import { Tabs, useRouter } from "expo-router";
import { useEffect } from "react";
import { Alert } from "react-native";
import * as Notifications from "expo-notifications";

export default function TabsLayout() {
    const router = useRouter();

    useEffect(() => {
        // 🔔 Lắng nghe khi user nhấn vào thông báo
        const subscription = Notifications.addNotificationResponseReceivedListener(
        (response) => {
            const data = response.notification.request.content.data as any;
            console.log("📩 Data từ thông báo:", data);

            if (data?.screen === "Details") {
            // 👉 Điều hướng đến màn hình chi tiết và truyền tham số
            router.push({
                pathname: "/[id]",
                params: { id: data.itemId },
            });
            } else {
            Alert.alert("Thông báo khác", JSON.stringify(data));
            }
        }
        );

        return () => subscription.remove();
    }, []);
  return (
    <Tabs>
      <Tabs.Screen name="bai2" options={{ title: "Bài 2" }} />
      <Tabs.Screen name="exercise" options={{ title: "Bài 1,3,4,5,6,8" }} />
      <Tabs.Screen name="index" options={{ title: "Trang chủ" }} />
    </Tabs>
  );
}
