import Foundation
import UIKit
import CoreLocation
import UserNotifications
import AVFoundation
import AudioToolbox
import Security

@objc public class Example: NSObject {
    private var locationManager: CLLocationManager?
    private var locationCompletion: ((CLLocation?, Error?) -> Void)?
    
    @objc public func echo(_ value: String) -> String {
        print(value)
        return value
    }
    
    // MARK: - Device Information
    @objc public func getDeviceInfo() -> [String: Any] {
        let device = UIDevice.current
        device.isBatteryMonitoringEnabled = true
        
        return [
            "model": device.model,
            "systemVersion": device.systemVersion,
            "batteryLevel": device.batteryLevel,
            "isCharging": device.batteryState == .charging || device.batteryState == .full
        ]
    }
    
    // MARK: - System Interactions
    @objc public func vibrate(duration: Int = 500) {
        let impactFeedback = UIImpactFeedbackGenerator(style: .medium)
        impactFeedback.impactOccurred()
        
        // For longer vibrations, we can use a timer
        if duration > 100 {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                let impactFeedback = UIImpactFeedbackGenerator(style: .light)
                impactFeedback.impactOccurred()
            }
        }
    }
    
    @objc public func playSystemSound(soundId: Int) {
        AudioServicesPlaySystemSound(UInt32(soundId))
    }
    
    // MARK: - Location Services
    @objc public func getCurrentLocation(completion: @escaping (CLLocation?, Error?) -> Void) {
        locationCompletion = completion
        
        if locationManager == nil {
            locationManager = CLLocationManager()
            locationManager?.delegate = self
            locationManager?.desiredAccuracy = kCLLocationAccuracyBest
        }
        
        guard let locationManager = locationManager else {
            completion(nil, NSError(domain: "LocationManager", code: -1, userInfo: [NSLocalizedDescriptionKey: "Failed to create location manager"]))
            return
        }
        
        switch locationManager.authorizationStatus {
        case .notDetermined:
            locationManager.requestWhenInUseAuthorization()
        case .denied, .restricted:
            completion(nil, NSError(domain: "LocationManager", code: -2, userInfo: [NSLocalizedDescriptionKey: "Location permission denied"]))
        case .authorizedWhenInUse, .authorizedAlways:
            locationManager.requestLocation()
        @unknown default:
            completion(nil, NSError(domain: "LocationManager", code: -3, userInfo: [NSLocalizedDescriptionKey: "Unknown authorization status"]))
        }
    }
    
    // MARK: - Local Notifications
    @objc public func scheduleNotification(title: String, body: String, badge: NSNumber? = nil, completion: @escaping (Bool, Error?) -> Void) {
        let center = UNUserNotificationCenter.current()
        
        center.requestAuthorization(options: [.alert, .badge, .sound]) { granted, error in
            if let error = error {
                completion(false, error)
                return
            }
            
            guard granted else {
                completion(false, NSError(domain: "Notifications", code: -1, userInfo: [NSLocalizedDescriptionKey: "Notification permission denied"]))
                return
            }
            
            let content = UNMutableNotificationContent()
            content.title = title
            content.body = body
            content.sound = .default
            
            if let badge = badge {
                content.badge = badge
            }
            
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false)
            let request = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: trigger)
            
            center.add(request) { error in
                completion(error == nil, error)
            }
        }
    }
    
    // MARK: - Camera & Photos
    @objc public func openCamera(completion: @escaping (String?, Error?) -> Void) {
        DispatchQueue.main.async {
            guard let topViewController = self.topViewController() else {
                completion(nil, NSError(domain: "Camera", code: -1, userInfo: [NSLocalizedDescriptionKey: "No view controller available"]))
                return
            }
            
            let imagePicker = UIImagePickerController()
            imagePicker.sourceType = .camera
            imagePicker.delegate = self
            
            // Store completion for delegate callback
            self.cameraCompletion = completion
            
            topViewController.present(imagePicker, animated: true)
        }
    }
    
    private var cameraCompletion: ((String?, Error?) -> Void)?
    
    private func topViewController() -> UIViewController? {
        if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
           let window = windowScene.windows.first {
            return window.rootViewController?.topMostViewController()
        }
        return nil
    }
    
    // MARK: - Native UI
    @objc public func showAlert(title: String, message: String, completion: @escaping () -> Void) {
        DispatchQueue.main.async {
            guard let topViewController = self.topViewController() else {
                completion()
                return
            }
            
            let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in
                completion()
            })
            
            topViewController.present(alert, animated: true)
        }
    }
    
    @objc public func showActionSheet(title: String, options: [String], completion: @escaping (Int, Error?) -> Void) {
        DispatchQueue.main.async {
            guard let topViewController = self.topViewController() else {
                completion(-1, NSError(domain: "ActionSheet", code: -1, userInfo: [NSLocalizedDescriptionKey: "No view controller available"]))
                return
            }
            
            let actionSheet = UIAlertController(title: title, message: nil, preferredStyle: .actionSheet)
            
            for (index, option) in options.enumerated() {
                actionSheet.addAction(UIAlertAction(title: option, style: .default) { _ in
                    completion(index, nil)
                })
            }
            
            actionSheet.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in
                completion(-1, nil)
            })
            
            // For iPad compatibility
            if let popover = actionSheet.popoverPresentationController {
                popover.sourceView = topViewController.view
                popover.sourceRect = CGRect(x: topViewController.view.bounds.midX, y: topViewController.view.bounds.midY, width: 0, height: 0)
            }
            
            topViewController.present(actionSheet, animated: true)
        }
    }
    
    // MARK: - App Settings
    @objc public func openAppSettings() {
        DispatchQueue.main.async {
            if let settingsUrl = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(settingsUrl)
            }
        }
    }
    
    // MARK: - Keychain/Secure Storage
    @objc public func setSecureValue(key: String, value: String) -> Bool {
        let data = value.data(using: .utf8)!
        
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: key,
            kSecValueData as String: data
        ]
        
        // Delete existing item
        SecItemDelete(query as CFDictionary)
        
        // Add new item
        let status = SecItemAdd(query as CFDictionary, nil)
        return status == errSecSuccess
    }
    
    @objc public func getSecureValue(key: String) -> String? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: key,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne
        ]
        
        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        
        guard status == errSecSuccess,
              let data = result as? Data,
              let string = String(data: data, encoding: .utf8) else {
            return nil
        }
        
        return string
    }
    
    @objc public func removeSecureValue(key: String) -> Bool {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: key
        ]
        
        let status = SecItemDelete(query as CFDictionary)
        return status == errSecSuccess
    }
}

// MARK: - CLLocationManagerDelegate
extension Example: CLLocationManagerDelegate {
    public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }
        locationCompletion?(location, nil)
        locationCompletion = nil
    }
    
    public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        locationCompletion?(nil, error)
        locationCompletion = nil
    }
    
    public func locationManager(_ manager: CLLocationManager, didChangeAuthorization status: CLAuthorizationStatus) {
        if status == .authorizedWhenInUse || status == .authorizedAlways {
            manager.requestLocation()
        }
    }
}

// MARK: - UIImagePickerControllerDelegate
extension Example: UIImagePickerControllerDelegate, UINavigationControllerDelegate {
    public func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey : Any]) {
        picker.dismiss(animated: true)
        
        guard let image = info[.originalImage] as? UIImage else {
            cameraCompletion?(nil, NSError(domain: "Camera", code: -2, userInfo: [NSLocalizedDescriptionKey: "Failed to get image"]))
            return
        }
        
        // Save image to documents directory
        let documentsPath = NSSearchPathForDirectoriesInDomains(.documentDirectory, .userDomainMask, true)[0]
        let imagePath = "\(documentsPath)/captured_image_\(Date().timeIntervalSince1970).jpg"
        
        if let imageData = image.jpegData(compressionQuality: 0.8) {
            do {
                try imageData.write(to: URL(fileURLWithPath: imagePath))
                cameraCompletion?(imagePath, nil)
            } catch {
                cameraCompletion?(nil, error)
            }
        } else {
            cameraCompletion?(nil, NSError(domain: "Camera", code: -3, userInfo: [NSLocalizedDescriptionKey: "Failed to convert image to data"]))
        }
        
        cameraCompletion = nil
    }
    
    public func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
        picker.dismiss(animated: true)
        cameraCompletion?(nil, NSError(domain: "Camera", code: -4, userInfo: [NSLocalizedDescriptionKey: "User cancelled"]))
        cameraCompletion = nil
    }
}

// MARK: - UIViewController Extension
extension UIViewController {
    func topMostViewController() -> UIViewController {
        if let presentedViewController = presentedViewController {
            return presentedViewController.topMostViewController()
        }
        if let navigationController = self as? UINavigationController {
            return navigationController.visibleViewController?.topMostViewController() ?? self
        }
        if let tabBarController = self as? UITabBarController {
            return tabBarController.selectedViewController?.topMostViewController() ?? self
        }
        return self
    }
}
