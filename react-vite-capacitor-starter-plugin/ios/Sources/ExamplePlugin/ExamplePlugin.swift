import Foundation
import Capacitor

/**
 * Please read the Capacitor iOS Plugin Development Guide
 * here: https://capacitorjs.com/docs/plugins/ios
 */
@objc(ExamplePlugin)
public class ExamplePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ExamplePlugin"
    public let jsName = "Example"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "echo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getDeviceInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "vibrate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "playSystemSound", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCurrentLocation", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scheduleNotification", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openCamera", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showAlert", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showActionSheet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openAppSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSecureValue", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getSecureValue", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "removeSecureValue", returnType: CAPPluginReturnPromise)
    ]
    private let implementation = Example()

    @objc func echo(_ call: CAPPluginCall) {
        let value = call.getString("value") ?? ""
        call.resolve([
            "value": implementation.echo(value)
        ])
    }
    
    @objc func getDeviceInfo(_ call: CAPPluginCall) {
        let deviceInfo = implementation.getDeviceInfo()
        call.resolve(deviceInfo)
    }
    
    @objc func vibrate(_ call: CAPPluginCall) {
        let duration = call.getInt("duration") ?? 500
        implementation.vibrate(duration: duration)
        call.resolve()
    }
    
    @objc func playSystemSound(_ call: CAPPluginCall) {
        let soundId = call.getInt("soundId") ?? 1000
        implementation.playSystemSound(soundId: soundId)
        call.resolve()
    }
    
    @objc func getCurrentLocation(_ call: CAPPluginCall) {
        implementation.getCurrentLocation { location, error in
            if let error = error {
                call.reject("Location error: \(error.localizedDescription)")
                return
            }
            
            guard let location = location else {
                call.reject("Failed to get location")
                return
            }
            
            call.resolve([
                "latitude": location.coordinate.latitude,
                "longitude": location.coordinate.longitude,
                "accuracy": location.horizontalAccuracy
            ])
        }
    }
    
    @objc func scheduleNotification(_ call: CAPPluginCall) {
        guard let title = call.getString("title"),
              let body = call.getString("body") else {
            call.reject("Missing required parameters: title and body")
            return
        }
        
        let badge = call.getInt("badge") as NSNumber?
        
        implementation.scheduleNotification(title: title, body: body, badge: badge) { success, error in
            if let error = error {
                call.reject("Notification error: \(error.localizedDescription)")
                return
            }
            
            call.resolve(["success": success])
        }
    }
    
    @objc func openCamera(_ call: CAPPluginCall) {
        implementation.openCamera { imagePath, error in
            if let error = error {
                call.reject("Camera error: \(error.localizedDescription)")
                return
            }
            
            guard let imagePath = imagePath else {
                call.reject("Failed to get image path")
                return
            }
            
            call.resolve(["imagePath": imagePath])
        }
    }
    
    @objc func showAlert(_ call: CAPPluginCall) {
        guard let title = call.getString("title"),
              let message = call.getString("message") else {
            call.reject("Missing required parameters: title and message")
            return
        }
        
        implementation.showAlert(title: title, message: message) {
            call.resolve()
        }
    }
    
    @objc func showActionSheet(_ call: CAPPluginCall) {
        guard let title = call.getString("title"),
              let options = call.getArray("options", String.self) else {
            call.reject("Missing required parameters: title and options")
            return
        }
        
        implementation.showActionSheet(title: title, options: options) { selectedIndex, error in
            if let error = error {
                call.reject("ActionSheet error: \(error.localizedDescription)")
                return
            }
            
            call.resolve(["selectedIndex": selectedIndex])
        }
    }
    
    @objc func openAppSettings(_ call: CAPPluginCall) {
        implementation.openAppSettings()
        call.resolve()
    }
    
    @objc func setSecureValue(_ call: CAPPluginCall) {
        guard let key = call.getString("key"),
              let value = call.getString("value") else {
            call.reject("Missing required parameters: key and value")
            return
        }
        
        let success = implementation.setSecureValue(key: key, value: value)
        call.resolve(["success": success])
    }
    
    @objc func getSecureValue(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else {
            call.reject("Missing required parameter: key")
            return
        }
        
        let value = implementation.getSecureValue(key: key)
        call.resolve(["value": value])
    }
    
    @objc func removeSecureValue(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else {
            call.reject("Missing required parameter: key")
            return
        }
        
        let success = implementation.removeSecureValue(key: key)
        call.resolve(["success": success])
    }
}
