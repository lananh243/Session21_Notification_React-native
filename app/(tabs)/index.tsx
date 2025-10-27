import React from "react";
import { View, Button, Alert } from "react-native";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function HomeScreen() {
  const sendNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🔔 Xem chi tiết Item",
        body: "Nhấn để xem chi tiết sản phẩm!",
        data: { screen: "Details", itemId: 123 },
      },
      trigger: null, // gửi ngay
    });

    Alert.alert("Đã gửi thông báo", "Tap vào thông báo để mở màn hình chi tiết.");
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Gửi thông báo có điều hướng" onPress={sendNotification} />
    </View>
  );
}
