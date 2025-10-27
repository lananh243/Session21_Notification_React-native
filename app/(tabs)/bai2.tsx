// App.js
import React from "react";
import { View, Button } from "react-native";
import * as Notifications from "expo-notifications";

// Cấu hình hiển thị khi app đang mở
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,   
    shouldShowList: true,     
    shouldPlaySound: true,    
    shouldSetBadge: true,     
  }),
});

export default function Bai2() {
  // Hàm gửi thông báo ngay lập tức
  const sendNotificationNow = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "📢 Thông báo cục bộ",
        body: "Nội dung thông báo được gửi ngay lập tức!",
      },
      trigger: null, 
    });
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Gửi ngay" onPress={sendNotificationNow} />
    </View>
  );
}
