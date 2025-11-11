import { convertBase64ToUint8Array } from "./index";
import { VAPID_PUBLIC_KEY } from '../config';
import { subscribePushNotification, unsubscribePushNotification } from "../data/api";

export function isNotificationAvailable() {
  return 'Notification' in window;
}

export function isNotificationGranted() {
  return Notification.permission === 'granted';
}

export async function requestNotificationPermission() {
  if (!isNotificationAvailable()) {
    console.error('Notification API unsupported.');
    return false;
  }

  if (isNotificationGranted()) {
    return true;
  }

  const status = await Notification.requestPermission();

  if (status === 'denied') {
    alert('Izin notifikasi ditolak.');
    return false;
  }

  if (status === 'default') {
    alert('Izin notifikasi ditutup atau diabaikan.');
    return false;
  }

  return true;
}

// ✅ FIX: Fungsi helper untuk memastikan service worker ready
async function waitForServiceWorkerReady() {
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service Worker not supported');
  }

  // Tunggu sampai service worker ready
  const registration = await navigator.serviceWorker.ready;
  
  if (!registration) {
    throw new Error('Service Worker registration not found');
  }

  console.log('✅ Service Worker is ready:', registration);
  return registration;
}

// ✅ FIX: Get push subscription dengan pengecekan yang lebih robust
export async function getPushSubscription() {
  try {
    const registration = await waitForServiceWorkerReady();
    
    // Pastikan pushManager tersedia
    if (!registration.pushManager) {
      console.error('Push Manager not available');
      return null;
    }
    
    const subscription = await registration.pushManager.getSubscription();
    console.log('Current push subscription:', subscription);
    
    return subscription;
  } catch (error) {
    console.error('Error getting push subscription:', error);
    return null;
  }
}

export async function isCurrentPushSubscriptionAvailable() {
  const subscription = await getPushSubscription();
  return !!subscription;
}

export function generateSubscribeOptions() {
  return {
    userVisibleOnly: true,
    applicationServerKey: convertBase64ToUint8Array(VAPID_PUBLIC_KEY),
  };
}

// ✅ FIX: Subscribe dengan error handling yang lebih baik
export async function subscribe() {
  console.log('🔔 Starting push notification subscription...');

  // 1. Cek apakah notifikasi tersedia
  if (!isNotificationAvailable()) {
    alert('Browser Anda tidak mendukung notifikasi.');
    return;
  }

  // 2. Request permission
  if (!(await requestNotificationPermission())) {
    return;
  }

  // 3. Cek apakah sudah subscribe
  if (await isCurrentPushSubscriptionAvailable()) {
    alert('Sudah berlangganan push notification.');
    return;
  }

  const failureSubscribeMessage = 'Langganan push notification gagal diaktifkan.';
  const successSubscribeMessage = 'Langganan push notification berhasil diaktifkan';

  let pushSubscription = null;

  try {
    // 4. Tunggu service worker ready
    console.log('⏳ Waiting for service worker...');
    const registration = await waitForServiceWorkerReady();

    // 5. Pastikan pushManager tersedia
    if (!registration.pushManager) {
      throw new Error('Push Manager not available in this browser');
    }

    // 6. Subscribe ke push notification
    console.log('📝 Subscribing to push notification...');
    pushSubscription = await registration.pushManager.subscribe(generateSubscribeOptions());
    console.log('✅ Push subscription created:', pushSubscription);

    // 7. Kirim subscription ke server
    const { endpoint, keys } = pushSubscription.toJSON();
    console.log('📤 Sending subscription to server...');
    
    const response = await subscribePushNotification({ endpoint, keys });

    if (!response.ok) {
      console.error('❌ Server response not OK:', response);
      alert(failureSubscribeMessage);

      // Undo subscribe to push notification
      await pushSubscription.unsubscribe();
      return;
    }

    console.log('✅ Subscription sent to server successfully');
    alert(successSubscribeMessage);

  } catch (error) {
    console.error('❌ Subscribe error:', error);
    alert(`${failureSubscribeMessage}\nDetail: ${error.message}`);

    // Undo subscribe to push notification jika ada
    if (pushSubscription) {
      try {
        await pushSubscription.unsubscribe();
        console.log('♻️ Subscription rolled back');
      } catch (unsubError) {
        console.error('Error during rollback:', unsubError);
      }
    }
  }
}

// ✅ FIX: Unsubscribe dengan error handling yang lebih baik
export async function unsubscribe() {
  console.log('🔕 Starting push notification unsubscription...');

  const failureUnsubscribeMessage = 'Langganan push notification gagal dinonaktifkan.';
  const successUnsubscribeMessage = 'Langganan push notification berhasil dinonaktifkan.';

  try {
    // 1. Get current subscription
    const pushSubscription = await getPushSubscription();

    if (!pushSubscription) {
      alert('Tidak bisa memutus langganan push notification karena belum berlangganan sebelumnya.');
      return;
    }

    console.log('📋 Current subscription found:', pushSubscription);

    // 2. Get subscription details
    const { endpoint, keys } = pushSubscription.toJSON();

    // 3. Unsubscribe dari server dulu
    console.log('📤 Removing subscription from server...');
    const response = await unsubscribePushNotification({ endpoint });

    if (!response.ok) {
      console.error('❌ Server response not OK:', response);
      alert(failureUnsubscribeMessage);
      return;
    }

    // 4. Unsubscribe dari browser
    console.log('📴 Unsubscribing from browser...');
    const unsubscribed = await pushSubscription.unsubscribe();

    if (!unsubscribed) {
      console.error('❌ Failed to unsubscribe from browser');
      alert(failureUnsubscribeMessage);

      // Rollback: subscribe kembali ke server
      await subscribePushNotification({ endpoint, keys });
      return;
    }

    console.log('✅ Successfully unsubscribed');
    alert(successUnsubscribeMessage);

  } catch (error) {
    console.error('❌ Unsubscribe error:', error);
    alert(`${failureUnsubscribeMessage}\nDetail: ${error.message}`);
  }
}