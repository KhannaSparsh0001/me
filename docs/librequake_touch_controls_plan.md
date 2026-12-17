# LibreQuake Mobile Touch Controls — 3-Phase Improvement Plan

Make mobile touch controls feel responsive, predictable, and natural compared to desktop mouse + WASD.

## Phase 1: Core Responsiveness & Dynamic Stick (Immediate)
- **`apps/quake/WebQuake/IN.js`:** Bypass `m_filter` 2-frame mouse smoothing for `TouchHUD` look deltas (`touch_look_pending`) so thumb swipes have zero input lag and zero post-swipe drift, while keeping `m_filter` active for PC mouse.
- **`apps/quake/touchHUD/touchHUD.js`:**
  - **Dynamic Left Stick Origin:** Anchor `leftStickCenter` & `leftBase` to the thumb's `touchstart` coordinates (clamped safely inside the left zone) so movement starts at neutral `(0, 0)` instead of snapping into an unintended direction; restore resting position on `touchend`.
  - **Nonlinear Precision Aim Curve:** Shape `getLookDelta()` with a smooth power curve (`sign * pow(abs, 1.15)`) tuned for touchscreens so micro-aiming is steady while fast flicks turn 180° comfortably.

## Phase 2: Aim Zone Polish & Edge-Turn Assist
- Replace the misleading fixed right joystick ring with a subtle swipe feedback indicator or optional edge-turn assist when holding near the right edge (`> 92%` viewport width).
- Expose **Aim Curve** & **Dynamic Stick** toggles inside `touchHUD/hudCustomizer.js`.

## Phase 3: Combat Ergonomics & Gyro Assist
- Add optional **Gyroscope Aiming** (`DeviceOrientationEvent` delta fused into `IN.Move`) with calibration & deadzone.
- Tune default 2-thumb, 3-finger, and 4-finger claw presets in `touchHUD/hudPresets.js`.
