# react-vite-capacitor-starter

demo

## Install

```bash
npm install react-vite-capacitor-starter
npx cap sync
```

## API

<docgen-index>

* [`echo(...)`](#echo)
* [`getDeviceInfo()`](#getdeviceinfo)
* [`vibrate(...)`](#vibrate)
* [`playSystemSound(...)`](#playsystemsound)
* [`getCurrentLocation()`](#getcurrentlocation)
* [`scheduleNotification(...)`](#schedulenotification)
* [`openCamera()`](#opencamera)
* [`showAlert(...)`](#showalert)
* [`showActionSheet(...)`](#showactionsheet)
* [`openAppSettings()`](#openappsettings)
* [`setSecureValue(...)`](#setsecurevalue)
* [`getSecureValue(...)`](#getsecurevalue)
* [`removeSecureValue(...)`](#removesecurevalue)
* [Interfaces](#interfaces)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

### echo(...)

```typescript
echo(options: { value: string; }) => Promise<{ value: string; }>
```

| Param         | Type                            |
| ------------- | ------------------------------- |
| **`options`** | <code>{ value: string; }</code> |

**Returns:** <code>Promise&lt;{ value: string; }&gt;</code>

--------------------


### getDeviceInfo()

```typescript
getDeviceInfo() => Promise<DeviceInfo>
```

**Returns:** <code>Promise&lt;<a href="#deviceinfo">DeviceInfo</a>&gt;</code>

--------------------


### vibrate(...)

```typescript
vibrate(options: { duration?: number; }) => Promise<void>
```

| Param         | Type                                |
| ------------- | ----------------------------------- |
| **`options`** | <code>{ duration?: number; }</code> |

--------------------


### playSystemSound(...)

```typescript
playSystemSound(options: { soundId: number; }) => Promise<void>
```

| Param         | Type                              |
| ------------- | --------------------------------- |
| **`options`** | <code>{ soundId: number; }</code> |

--------------------


### getCurrentLocation()

```typescript
getCurrentLocation() => Promise<LocationCoordinates>
```

**Returns:** <code>Promise&lt;<a href="#locationcoordinates">LocationCoordinates</a>&gt;</code>

--------------------


### scheduleNotification(...)

```typescript
scheduleNotification(options: NotificationOptions) => Promise<{ success: boolean; }>
```

| Param         | Type                                                                |
| ------------- | ------------------------------------------------------------------- |
| **`options`** | <code><a href="#notificationoptions">NotificationOptions</a></code> |

**Returns:** <code>Promise&lt;{ success: boolean; }&gt;</code>

--------------------


### openCamera()

```typescript
openCamera() => Promise<{ imagePath: string; }>
```

**Returns:** <code>Promise&lt;{ imagePath: string; }&gt;</code>

--------------------


### showAlert(...)

```typescript
showAlert(options: { title: string; message: string; }) => Promise<void>
```

| Param         | Type                                             |
| ------------- | ------------------------------------------------ |
| **`options`** | <code>{ title: string; message: string; }</code> |

--------------------


### showActionSheet(...)

```typescript
showActionSheet(options: { title: string; options: string[]; }) => Promise<{ selectedIndex: number; }>
```

| Param         | Type                                               |
| ------------- | -------------------------------------------------- |
| **`options`** | <code>{ title: string; options: string[]; }</code> |

**Returns:** <code>Promise&lt;{ selectedIndex: number; }&gt;</code>

--------------------


### openAppSettings()

```typescript
openAppSettings() => Promise<void>
```

--------------------


### setSecureValue(...)

```typescript
setSecureValue(options: { key: string; value: string; }) => Promise<{ success: boolean; }>
```

| Param         | Type                                         |
| ------------- | -------------------------------------------- |
| **`options`** | <code>{ key: string; value: string; }</code> |

**Returns:** <code>Promise&lt;{ success: boolean; }&gt;</code>

--------------------


### getSecureValue(...)

```typescript
getSecureValue(options: { key: string; }) => Promise<{ value: string | null; }>
```

| Param         | Type                          |
| ------------- | ----------------------------- |
| **`options`** | <code>{ key: string; }</code> |

**Returns:** <code>Promise&lt;{ value: string | null; }&gt;</code>

--------------------


### removeSecureValue(...)

```typescript
removeSecureValue(options: { key: string; }) => Promise<{ success: boolean; }>
```

| Param         | Type                          |
| ------------- | ----------------------------- |
| **`options`** | <code>{ key: string; }</code> |

**Returns:** <code>Promise&lt;{ success: boolean; }&gt;</code>

--------------------


### Interfaces


#### DeviceInfo

| Prop                | Type                 |
| ------------------- | -------------------- |
| **`model`**         | <code>string</code>  |
| **`systemVersion`** | <code>string</code>  |
| **`batteryLevel`**  | <code>number</code>  |
| **`isCharging`**    | <code>boolean</code> |


#### LocationCoordinates

| Prop            | Type                |
| --------------- | ------------------- |
| **`latitude`**  | <code>number</code> |
| **`longitude`** | <code>number</code> |
| **`accuracy`**  | <code>number</code> |


#### NotificationOptions

| Prop        | Type                |
| ----------- | ------------------- |
| **`title`** | <code>string</code> |
| **`body`**  | <code>string</code> |
| **`badge`** | <code>number</code> |

</docgen-api>
