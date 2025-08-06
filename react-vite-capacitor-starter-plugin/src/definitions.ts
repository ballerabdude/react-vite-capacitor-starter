export interface DeviceInfo {
  model: string;
  systemVersion: string;
  batteryLevel: number;
  isCharging: boolean;
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface NotificationOptions {
  title: string;
  body: string;
  badge?: number;
}

export interface ExamplePlugin {
  echo(options: { value: string }): Promise<{ value: string }>;
  
  // Device Information
  getDeviceInfo(): Promise<DeviceInfo>;
  
  // System Interactions
  vibrate(options: { duration?: number }): Promise<void>;
  playSystemSound(options: { soundId: number }): Promise<void>;
  
  // Location Services
  getCurrentLocation(): Promise<LocationCoordinates>;
  
  // Local Notifications
  scheduleNotification(options: NotificationOptions): Promise<{ success: boolean }>;
  
  // Camera & Photos
  openCamera(): Promise<{ imagePath: string }>;
  
  // Native UI
  showAlert(options: { title: string; message: string }): Promise<void>;
  showActionSheet(options: { title: string; options: string[] }): Promise<{ selectedIndex: number }>;
  
  // App Settings
  openAppSettings(): Promise<void>;
  
  // Keychain/Secure Storage
  setSecureValue(options: { key: string; value: string }): Promise<{ success: boolean }>;
  getSecureValue(options: { key: string }): Promise<{ value: string | null }>;
  removeSecureValue(options: { key: string }): Promise<{ success: boolean }>;
}
