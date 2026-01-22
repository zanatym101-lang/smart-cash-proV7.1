
export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) return false;
  
  if (Notification.permission === "granted") return true;
  
  const permission = await Notification.requestPermission();
  return permission === "granted";
};

export const sendLocalNotification = (title: string, body: string) => {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  const options = {
    body: body,
    icon: '/favicon.ico', // يمكنك تغييرها لاحقاً
    badge: '/favicon.ico',
    vibrate: [200, 100, 200],
    dir: 'rtl' as NotificationDirection,
  };

  new Notification(title, options);
};

export const checkWalletThresholds = (walletName: string, current: number, limit: number) => {
  const percentage = (current / limit) * 100;
  
  if (percentage >= 100) {
    sendLocalNotification("🚨 تنبيه: وصلتم للحد الأقصى!", `المحفظة [${walletName}] استهلكت 100% من حدها المسموح.`);
  } else if (percentage >= 90) {
    sendLocalNotification("⚠️ تحذير: اقتربتم من الحد", `المحفظة [${walletName}] استهلكت 90% من حدها.`);
  } else if (percentage >= 80) {
    sendLocalNotification("ℹ️ إشعار بالاستهلاك", `المحفظة [${walletName}] استهلكت 80% من حدها.`);
  }
};
