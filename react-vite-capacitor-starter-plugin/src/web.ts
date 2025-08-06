import { WebPlugin } from '@capacitor/core';

import type { 
  ExamplePlugin, 
  DeviceInfo, 
  LocationCoordinates, 
  NotificationOptions 
} from './definitions';

export class ExampleWeb extends WebPlugin implements ExamplePlugin {
  async echo(options: { value: string }): Promise<{ value: string }> {
    console.log('ECHO', options);
    return options;
  }

  async getDeviceInfo(): Promise<DeviceInfo> {
    const userAgent = navigator.userAgent;
    return {
      model: 'Web Browser',
      systemVersion: userAgent,
      batteryLevel: 1.0, // Web doesn't have battery API access typically
      isCharging: false
    };
  }

  async vibrate(options: { duration?: number }): Promise<void> {
    if ('vibrate' in navigator) {
      navigator.vibrate(options.duration || 500);
    } else {
      console.log('Vibration not supported on web');
    }
  }

  async playSystemSound(options: { soundId: number }): Promise<void> {
    console.log('System sound not available on web, soundId:', options.soundId);
    // Could potentially play a web audio file here
  }

  async getCurrentLocation(): Promise<LocationCoordinates> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  async scheduleNotification(options: NotificationOptions): Promise<{ success: boolean }> {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(options.title, {
          body: options.body,
          badge: options.badge?.toString()
        });
        return { success: true };
      } else if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          new Notification(options.title, {
            body: options.body,
            badge: options.badge?.toString()
          });
          return { success: true };
        }
      }
    }
    return { success: false };
  }

  async openCamera(): Promise<{ imagePath: string }> {
    throw new Error('Camera not available on web - use file input instead');
  }

  async showAlert(options: { title: string; message: string }): Promise<void> {
    window.alert(`${options.title}\n\n${options.message}`);
  }

  async showActionSheet(options: { title: string; options: string[] }): Promise<{ selectedIndex: number }> {
    const choice = window.prompt(
      `${options.title}\n\nOptions:\n${options.options.map((opt, i) => `${i + 1}. ${opt}`).join('\n')}\n\nEnter option number:`
    );
    
    if (choice === null) {
      return { selectedIndex: -1 }; // Cancelled
    }
    
    const index = parseInt(choice) - 1;
    if (index >= 0 && index < options.options.length) {
      return { selectedIndex: index };
    }
    
    return { selectedIndex: -1 };
  }

  async openAppSettings(): Promise<void> {
    console.log('App settings not available on web');
    // Could open browser settings or app preferences page
  }

  async setSecureValue(options: { key: string; value: string }): Promise<{ success: boolean }> {
    try {
      // Use localStorage as fallback (not truly secure on web)
      localStorage.setItem(`secure_${options.key}`, options.value);
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  }

  async getSecureValue(options: { key: string }): Promise<{ value: string | null }> {
    try {
      const value = localStorage.getItem(`secure_${options.key}`);
      return { value };
    } catch (error) {
      return { value: null };
    }
  }

  async removeSecureValue(options: { key: string }): Promise<{ success: boolean }> {
    try {
      localStorage.removeItem(`secure_${options.key}`);
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  }
}
