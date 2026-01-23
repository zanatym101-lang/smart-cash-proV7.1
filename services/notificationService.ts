import { LocalNotifications } from '@capacitor/local-notifications';
import { Wallet } from '../types';

export const requestNotificationPermission = async () => {
  try {
    const result = await LocalNotifications.requestPermissions();
    return result.display === 'granted';
  } catch (e) {
    console.error("Notification permission error", e);
    return false;
  }
};

export const sendLocalNotification = async (title: string, body: string, id: number = Math.floor(Math.random() * 100000)) => {
  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          title,
          body,
          id,
          schedule: { at: new Date(Date.now() + 100) }, // Now
          sound: 'beep.wav',
          attachments: [],
          actionTypeId: '',
          extra: null
        }
      ]
    });
  } catch (e) {
    console.error("Error scheduling notification", e);
  }
};

export const checkWalletThresholds = (wallet: Wallet, amountAdded: number) => {
  const newDaily = wallet.dailySpent + amountAdded;
  const newMonthly = wallet.monthlySpent + amountAdded;
  
  const dailyPercent = (newDaily / wallet.dailyLimit) * 100;
  const monthlyPercent = (newMonthly / wallet.monthlyLimit) * 100;

  // فحص الحدود وإرسال إشعارات
  if (dailyPercent >= 100) {
    sendLocalNotification(
      "⛔ توقف فوراً!", 
      `محفظة [${wallet.name}] تجاوزت الحد اليومي بالكامل (${newDaily.toLocaleString()}).`
    );
  } else if (dailyPercent >= 90) {
    sendLocalNotification(
      "⚠️ تحذير الحد اليومي", 
      `انتبه! محفظة [${wallet.name}] استهلكت 90% من الحد اليومي.`
    );
  }

  if (monthlyPercent >= 100) {
    sendLocalNotification(
      "⛔ إغلاق شهري", 
      `محفظة [${wallet.name}] أغلقت الحد الشهري (${newMonthly.toLocaleString()}).`
    );
  } else if (monthlyPercent >= 90) {
    sendLocalNotification(
      "⚠️ تحذير الحد الشهري", 
      `محفظة [${wallet.name}] وصلت 90% من حدها الشهري.`
    );
  }
};

// إشعار تذكير بالعمليات المعلقة
export const schedulePendingReminder = async (count: number) => {
  if (count > 0) {
    await LocalNotifications.schedule({
      notifications: [{
        title: "⏰ عمليات معلقة",
        body: `لديك ${count} عملية معلقة تحتاج لتأكيد استلام الكاش. لا تنساها!`,
        id: 9999,
        schedule: { at: new Date(Date.now() + 1000 * 60 * 30) } // تذكير بعد 30 دقيقة
      }]
    });
  }
};