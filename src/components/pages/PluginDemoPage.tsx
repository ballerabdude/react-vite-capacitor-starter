import React, { useState } from 'react';
import { Button } from '../ui/Button';

// Import the plugin
// import { ReactViteCapacitorStarter } from 'react-vite-capacitor-starter';

import { registerPlugin } from '@capacitor/core';

interface ReactViteCapacitorStarterPlugin {
  echo(options: { value: string }): Promise<{ value: string }>;
  getDeviceInfo(): Promise<{ model: string; systemVersion: string; batteryLevel: number; isCharging: boolean }>;
  vibrate(options: { duration: number }): Promise<void>;
  playSystemSound(options: { soundId: number }): Promise<void>;
  getCurrentLocation(): Promise<{ latitude: number; longitude: number; accuracy: number }>;
  scheduleNotification(options: { title: string; body: string; badge: number }): Promise<void>;
  openCamera(): Promise<{ imagePath: string }>;
  showAlert(options: { title: string; message: string }): Promise<void>;
  showActionSheet(options: { title: string; options: string[] }): Promise<{ selectedIndex: number }>;
  openAppSettings(): Promise<void>;
  setSecureValue(options: { key: string; value: string }): Promise<void>;
  getSecureValue(options: { key: string }): Promise<{ value: string }>;
  removeSecureValue(options: { key: string }): Promise<void>;
}

const ReactViteCapacitorStarter = registerPlugin<ReactViteCapacitorStarterPlugin>('Example');

interface DeviceInfo {
  model: string;
  systemVersion: string;
  batteryLevel: number;
  isCharging: boolean;
}

interface LocationCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
}

const PluginDemoPage: React.FC = () => {
  const [echo, setEcho] = useState('');
  const [echoResult, setEchoResult] = useState('');
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [location, setLocation] = useState<LocationCoordinates | null>(null);
  const [imagePath, setImagePath] = useState('');
  const [secureKey, setSecureKey] = useState('');
  const [secureValue, setSecureValue] = useState('');
  const [secureResult, setSecureResult] = useState('');
  const [loading, setLoading] = useState<string | null>(null);

  const handleEcho = async () => {
    setLoading('echo');
    try {
      const result = await ReactViteCapacitorStarter.echo({ value: echo });
      setEchoResult(result.value);
    } catch (error) {
      console.error('Echo error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleGetDeviceInfo = async () => {
    setLoading('deviceInfo');
    try {
      const info = await ReactViteCapacitorStarter.getDeviceInfo();
      setDeviceInfo(info);
    } catch (error) {
      console.error('Device info error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleVibrate = async () => {
    setLoading('vibrate');
    try {
      await ReactViteCapacitorStarter.vibrate({ duration: 500 });
    } catch (error) {
      console.error('Vibrate error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handlePlaySound = async () => {
    setLoading('sound');
    try {
      await ReactViteCapacitorStarter.playSystemSound({ soundId: 1016 }); // System sound for mail sent
    } catch (error) {
      console.error('Sound error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleGetLocation = async () => {
    setLoading('location');
    try {
      const loc = await ReactViteCapacitorStarter.getCurrentLocation();
      setLocation(loc);
    } catch (error) {
      console.error('Location error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleScheduleNotification = async () => {
    setLoading('notification');
    try {
      await ReactViteCapacitorStarter.scheduleNotification({
        title: 'Plugin Demo',
        body: 'This notification was triggered from the Capacitor plugin!',
        badge: 1
      });
    } catch (error) {
      console.error('Notification error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleOpenCamera = async () => {
    setLoading('camera');
    try {
      const result = await ReactViteCapacitorStarter.openCamera();
      setImagePath(result.imagePath);
    } catch (error) {
      console.error('Camera error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleShowAlert = async () => {
    setLoading('alert');
    try {
      await ReactViteCapacitorStarter.showAlert({
        title: 'Native Alert',
        message: 'This is a native iOS alert shown from the plugin!'
      });
    } catch (error) {
      console.error('Alert error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleShowActionSheet = async () => {
    setLoading('actionSheet');
    try {
      const result = await ReactViteCapacitorStarter.showActionSheet({
        title: 'Choose an option',
        options: ['Option 1', 'Option 2', 'Option 3']
      });
      alert(`You selected option ${result.selectedIndex + 1}`);
    } catch (error) {
      console.error('Action sheet error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleOpenSettings = async () => {
    setLoading('settings');
    try {
      await ReactViteCapacitorStarter.openAppSettings();
    } catch (error) {
      console.error('Settings error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleSetSecureValue = async () => {
    setLoading('setSecure');
    try {
      await ReactViteCapacitorStarter.setSecureValue({ key: secureKey, value: secureValue });
      setSecureResult('Value stored securely!');
    } catch (error) {
      console.error('Set secure value error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleGetSecureValue = async () => {
    setLoading('getSecure');
    try {
      const result = await ReactViteCapacitorStarter.getSecureValue({ key: secureKey });
      setSecureResult(result.value || 'No value found');
    } catch (error) {
      console.error('Get secure value error:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleRemoveSecureValue = async () => {
    setLoading('removeSecure');
    try {
      await ReactViteCapacitorStarter.removeSecureValue({ key: secureKey });
      setSecureResult('Value removed from keychain');
    } catch (error) {
      console.error('Remove secure value error:', error);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">
          Capacitor Plugin Demo
        </h1>
        
        <div className="grid gap-8 md:grid-cols-2">
          {/* Echo Test */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Echo Test</h2>
            <div className="space-y-4">
              <input
                type="text"
                value={echo}
                onChange={(e) => setEcho(e.target.value)}
                placeholder="Enter text to echo"
                className="w-full p-3 rounded border dark:bg-gray-700 dark:border-gray-600"
              />
              <Button 
                onClick={handleEcho}
                disabled={loading === 'echo'}
                className="w-full"
              >
                {loading === 'echo' ? 'Echoing...' : 'Echo'}
              </Button>
              {echoResult && (
                <p className="text-green-600 dark:text-green-400">
                  Result: {echoResult}
                </p>
              )}
            </div>
          </div>

          {/* Device Information */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Device Information</h2>
            <Button 
              onClick={handleGetDeviceInfo}
              disabled={loading === 'deviceInfo'}
              className="w-full mb-4"
            >
              {loading === 'deviceInfo' ? 'Getting Info...' : 'Get Device Info'}
            </Button>
            {deviceInfo && (
              <div className="space-y-2 text-sm">
                <p><strong>Model:</strong> {deviceInfo.model}</p>
                <p><strong>iOS Version:</strong> {deviceInfo.systemVersion}</p>
                <p><strong>Battery:</strong> {Math.round(deviceInfo.batteryLevel * 100)}%</p>
                <p><strong>Charging:</strong> {deviceInfo.isCharging ? 'Yes' : 'No'}</p>
              </div>
            )}
          </div>

          {/* System Interactions */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">System Interactions</h2>
            <div className="space-y-3">
              <Button 
                onClick={handleVibrate}
                disabled={loading === 'vibrate'}
                className="w-full"
              >
                {loading === 'vibrate' ? 'Vibrating...' : 'Vibrate Device'}
              </Button>
              <Button 
                onClick={handlePlaySound}
                disabled={loading === 'sound'}
                className="w-full"
              >
                {loading === 'sound' ? 'Playing...' : 'Play System Sound'}
              </Button>
            </div>
          </div>

          {/* Location Services */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Location Services</h2>
            <Button 
              onClick={handleGetLocation}
              disabled={loading === 'location'}
              className="w-full mb-4"
            >
              {loading === 'location' ? 'Getting Location...' : 'Get Current Location'}
            </Button>
            {location && (
              <div className="space-y-2 text-sm">
                <p><strong>Latitude:</strong> {location.latitude.toFixed(6)}</p>
                <p><strong>Longitude:</strong> {location.longitude.toFixed(6)}</p>
                <p><strong>Accuracy:</strong> {location.accuracy.toFixed(2)}m</p>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Local Notifications</h2>
            <Button 
              onClick={handleScheduleNotification}
              disabled={loading === 'notification'}
              className="w-full"
            >
              {loading === 'notification' ? 'Scheduling...' : 'Schedule Notification'}
            </Button>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              Notification will appear in 1 second
            </p>
          </div>

          {/* Camera */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Camera</h2>
            <Button 
              onClick={handleOpenCamera}
              disabled={loading === 'camera'}
              className="w-full mb-4"
            >
              {loading === 'camera' ? 'Opening Camera...' : 'Take Photo'}
            </Button>
            {imagePath && (
              <p className="text-xs text-green-600 dark:text-green-400">
                Image saved: {imagePath}
              </p>
            )}
          </div>

          {/* Native UI */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Native UI</h2>
            <div className="space-y-3">
              <Button 
                onClick={handleShowAlert}
                disabled={loading === 'alert'}
                className="w-full"
              >
                {loading === 'alert' ? 'Showing...' : 'Show Native Alert'}
              </Button>
              <Button 
                onClick={handleShowActionSheet}
                disabled={loading === 'actionSheet'}
                className="w-full"
              >
                {loading === 'actionSheet' ? 'Showing...' : 'Show Action Sheet'}
              </Button>
            </div>
          </div>

          {/* App Settings */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">App Settings</h2>
            <Button 
              onClick={handleOpenSettings}
              disabled={loading === 'settings'}
              className="w-full"
            >
              {loading === 'settings' ? 'Opening...' : 'Open App Settings'}
            </Button>
          </div>

          {/* Secure Storage */}
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg md:col-span-2">
            <h2 className="text-xl font-semibold mb-4">Secure Storage (Keychain)</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <input
                  type="text"
                  value={secureKey}
                  onChange={(e) => setSecureKey(e.target.value)}
                  placeholder="Enter key"
                  className="w-full p-3 rounded border dark:bg-gray-700 dark:border-gray-600"
                />
                <input
                  type="text"
                  value={secureValue}
                  onChange={(e) => setSecureValue(e.target.value)}
                  placeholder="Enter value"
                  className="w-full p-3 rounded border dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-3">
                <Button 
                  onClick={handleSetSecureValue}
                  disabled={loading === 'setSecure' || !secureKey || !secureValue}
                  className="w-full"
                >
                  {loading === 'setSecure' ? 'Storing...' : 'Store Value'}
                </Button>
                <Button 
                  onClick={handleGetSecureValue}
                  disabled={loading === 'getSecure' || !secureKey}
                  className="w-full"
                >
                  {loading === 'getSecure' ? 'Retrieving...' : 'Get Value'}
                </Button>
                <Button 
                  onClick={handleRemoveSecureValue}
                  disabled={loading === 'removeSecure' || !secureKey}
                  className="w-full"
                  variant="destructive"
                >
                  {loading === 'removeSecure' ? 'Removing...' : 'Remove Value'}
                </Button>
              </div>
            </div>
            {secureResult && (
              <p className="text-green-600 dark:text-green-400 mt-4">
                {secureResult}
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">About This Demo</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            This demo showcases a comprehensive Capacitor plugin with native iOS Swift functionality. 
            Features include device information, system interactions, location services, notifications, 
            camera access, native UI components, app settings, and secure keychain storage.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PluginDemoPage; 