import React, { useEffect, useState } from "react";
import { View, Text, Button, Alert, Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ⚙️ Cấu hình hiển thị thông báo khi app đang mở
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function Exercise() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      if (token) setExpoPushToken(token);
    });
  }, []);

  // 🧩 Lắng nghe khi người dùng tap vào thông báo
  useEffect(() => {
    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        console.log("Data trong thông báo:", data);
        Alert.alert(
          "Bạn đã nhấn vào thông báo!",
          `Mã SV: ${data.studentId ?? "?"}\nMôn học: ${data.course ?? "?"}`
        );
      });

    return () => responseListener.remove();
  }, []);

  // Xử lý lỗi
  function handleRegistrationError(message: string) {
    Alert.alert("Lỗi", message);
    throw new Error(message);
  }

  // Đăng ký push token + lưu vào AsyncStorage
  async function registerForPushNotificationsAsync() {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("reminders", {
        name: "Nhắc nhở",
        importance: Notifications.AndroidImportance.HIGH,
      });

      await Notifications.setNotificationChannelAsync("news", {
        name: "Tin tức",
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    if (!Device.isDevice) {
      handleRegistrationError("Phải chạy trên thiết bị thật!");
      return;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      handleRegistrationError("Bạn cần cho phép quyền thông báo!");
      return;
    }

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    if (!projectId) {
      handleRegistrationError("Không tìm thấy Project ID!");
      return;
    }

    try {
      // 🔹 Bước 1: Đọc token cũ từ AsyncStorage
      const storedToken = await AsyncStorage.getItem("expoPushToken");

      // 🔹 Bước 2: Lấy token mới
      const newToken = (
        await Notifications.getExpoPushTokenAsync({ projectId })
      ).data;

      console.log("Token mới:", newToken);
      console.log("Token trong AsyncStorage:", storedToken);

      // 🔹 Bước 3: So sánh
      if (storedToken === newToken) {
        console.log("Token không thay đổi, không cần cập nhật.");
        return storedToken;
      } else {
        console.log("Token mới hoặc khác -> cập nhật vào AsyncStorage.");
        await AsyncStorage.setItem("expoPushToken", newToken);
        // 🔸 Giả lập gửi token mới lên server
        console.log("(Giả lập) Gửi token mới về server:", newToken);
        return newToken;
      }
    } catch (e: any) {
      handleRegistrationError(`Lỗi khi lấy token: ${e}`);
    }
  }

  // Gửi ngay (bài 1)
  const sendNow = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Thông báo ngay",
        body: "Đã gửi ngay khi bạn nhấn nút!",
        channelId: "news",
      },
      trigger: null,
    });
  };

  // Gửi sau 10s (bài 3)
  const sendScheduled = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "⏰ Thông báo hẹn giờ",
        body: "Táp để xem chi tiết!",
        data: { studentId: "SV001", course: "React Native" },
        channelId: "reminders",
      },
      trigger: { seconds: 10 },
    });
    Alert.alert("Đã lên lịch", "Thông báo sẽ hiển thị sau 10 giây.");
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <Button
        title="🔑 Lấy Token"
        onPress={async () => {
          const token = await registerForPushNotificationsAsync();
          if (token) setExpoPushToken(token);
        }}
      />

      {expoPushToken && (
        <View style={{ marginTop: 20 }}>
          <Text style={{ fontWeight: "bold" }}>Expo Push Token:</Text>
          <Text selectable style={{ marginTop: 5, color: "#555" }}>
            {expoPushToken}
          </Text>
        </View>
      )}

      <View style={{ marginTop: 30 }}>
        <Button title="📩 Gửi ngay (Bài 1)" onPress={sendNow} />
      </View>

      <View style={{ marginTop: 20 }}>
        <Button title="🕑 Hẹn thông báo sau 10s (Bài 3)" onPress={sendScheduled} />
      </View>
    </View>
  );
}
