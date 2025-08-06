# Capacitor Plugin Demo

This project now includes a comprehensive Capacitor plugin that demonstrates native iOS Swift functionality integrated with a React application.

## What Was Created

### 1. Capacitor Plugin (`react-vite-capacitor-starter-plugin/`)
- **TypeScript Definitions** (`src/definitions.ts`): Complete interface definitions for all plugin methods
- **Swift Implementation** (`ios/Sources/ExamplePlugin/`): Native iOS functionality written in Swift
- **Plugin Bridge** (`ios/Sources/ExamplePlugin/ExamplePlugin.swift`): Capacitor bridge connecting JS to Swift

### 2. React Demo Interface (`src/components/pages/PluginDemoPage.tsx`)
- Beautiful UI showcasing all plugin capabilities
- Interactive demo sections for each feature
- Error handling and loading states
- Dark mode support with Tailwind CSS

## Plugin Features

The plugin demonstrates the following native iOS capabilities:

### 📱 Device Information
- Get device model, iOS version, battery level, and charging status
- Real-time battery monitoring

### 🔄 System Interactions
- Device vibration with customizable duration
- Play system sounds using iOS AudioToolbox

### 📍 Location Services
- Get current GPS coordinates with accuracy
- Proper permission handling for location access

### 🔔 Local Notifications
- Schedule push notifications with custom title, body, and badge
- Automatic permission requests

### 📷 Camera Access
- Open native camera interface
- Capture and save photos to device storage
- Image picker delegate handling

### 🎨 Native UI Components
- Show native iOS alerts
- Display action sheets with multiple options
- iPad-compatible popover presentation

### ⚙️ App Settings
- Direct navigation to iOS Settings app
- Deep linking to app-specific settings

### 🔐 Secure Storage (Keychain)
- Store sensitive data in iOS Keychain
- Retrieve and delete stored values
- Enterprise-grade security

## How to Use

### 1. Navigate to Plugin Demo
Once the app is running, tap on "Plugin Demo" in the navigation bar to access the demo interface.

### 2. Test Features
Each section has interactive buttons to test different plugin capabilities:

- **Echo Test**: Simple string echo to verify plugin communication
- **Device Info**: Get comprehensive device information
- **System Interactions**: Test vibration and system sounds
- **Location**: Get GPS coordinates (requires location permission)
- **Notifications**: Schedule test notifications (requires notification permission)
- **Camera**: Take photos (requires camera permission)
- **Native UI**: Show alerts and action sheets
- **Settings**: Open iOS Settings
- **Secure Storage**: Test keychain operations

### 3. Testing on Device/Simulator

#### iOS Simulator
```bash
npx cap run ios
```

#### Physical Device
1. Open Xcode project: `npx cap open ios`
2. Connect your iOS device
3. Select your device in Xcode
4. Build and run the project

## Technical Implementation

### Swift Code Structure
```swift
// Native implementation class
@objc public class Example: NSObject {
    // Device information methods
    // Location manager with CLLocationManagerDelegate
    // Camera picker with UIImagePickerControllerDelegate
    // Keychain security operations
    // UI operations on main thread
}

// Capacitor plugin bridge
@objc(ExamplePlugin)
public class ExamplePlugin: CAPPlugin, CAPBridgedPlugin {
    // Method registration and bridging
    // Error handling and response formatting
}
```

### TypeScript Integration
```typescript
import { Example } from 'react-vite-capacitor-starter';

// All methods return promises
const result = await Example.echo({ value: "Hello" });
const deviceInfo = await Example.getDeviceInfo();
const location = await Example.getCurrentLocation();
```

## Permissions Required

The plugin will automatically request the following permissions when needed:

- **Location**: `NSLocationWhenInUseUsageDescription`
- **Camera**: `NSCameraUsageDescription`
- **Notifications**: Handled programmatically

Make sure these are configured in `Info.plist` for production apps.

## Key Learning Points

This demo showcases:
1. **Bidirectional Communication**: JavaScript ↔ Swift
2. **Async Operations**: Proper Promise handling across the bridge
3. **Native UI Integration**: Using native iOS components
4. **Permission Management**: iOS permission system integration
5. **Error Handling**: Graceful error propagation
6. **Type Safety**: Full TypeScript support
7. **Modern Swift**: Latest iOS APIs and best practices

## Next Steps

To extend this plugin:
1. Add more native iOS features (Face ID, ARKit, etc.)
2. Implement Android equivalent functionality
3. Add more sophisticated UI interactions
4. Integrate with iOS-specific services (CloudKit, HealthKit, etc.)

This serves as a solid foundation for building production Capacitor plugins with rich native functionality! 