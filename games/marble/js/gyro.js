/*
 * Tilt control: on a phone or tablet the marble rolls the way the device is tilted.
 * How it works: the browser's "deviceorientation" event gives the device angles; they are turned into
 * the direction of "up" seen from the screen, compared with the position saved by "Centra"
 * (the neutral position), and scaled to a stick value from -1 to 1 on each axis.
 * The sensor data stays on the device: nothing is stored or sent.
 * Usage: const tilt = new TiltSensor(); await tilt.enable() (inside a tap, needed on iPhone);
 *        tilt.calibrate(); const { x, y } = tilt.read();
 */
class TiltSensor {
  constructor() {
    this.active = false;
    this.up = null;      // last "up" direction in device axes (x right, y top of device)
    this.neutral = null; // "up" direction saved as the rest position
    this.fullTilt = Math.sin(18 * Math.PI / 180); // tilting this much from rest = full speed
    this.deadZone = 0.06;
    this.extraAngle = 0; // 90 when the page turns the game sideways on a phone held upright
    this.onOrientation = (e) => {
      if (e.beta == null || e.gamma == null) return;
      const b = e.beta * Math.PI / 180;
      const g = e.gamma * Math.PI / 180;
      this.up = { x: -Math.sin(g) * Math.cos(b), y: Math.sin(b) };
      if (!this.neutral) this.neutral = { ...this.up };
    };
  }

  static isSupported() {
    return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
  }

  // Must run inside a tap: iPhone asks the player for permission here.
  async enable() {
    if (!TiltSensor.isSupported()) return false;
    const Request = window.DeviceOrientationEvent.requestPermission;
    if (typeof Request === 'function') {
      try {
        if (await Request.call(window.DeviceOrientationEvent) !== 'granted') return false;
      } catch {
        return false;
      }
    }
    this.neutral = null;
    window.addEventListener('deviceorientation', this.onOrientation);
    this.active = true;
    return true;
  }

  disable() {
    window.removeEventListener('deviceorientation', this.onOrientation);
    this.active = false;
    this.up = this.neutral = null;
  }

  // The way the player holds the device now becomes the rest position.
  calibrate() {
    if (this.up) this.neutral = { ...this.up };
  }

  // True once the device has sent at least one reading.
  hasReading() {
    return !!this.up;
  }

  // Screen rotation in degrees (0 portrait, 90 or 270 landscape).
  static screenAngle() {
    const angle = window.screen?.orientation?.angle ?? window.orientation ?? 0;
    return ((angle % 360) + 360) % 360;
  }

  // Stick value: x > 0 = right, y > 0 = towards the bottom of the screen (as the "down" arrow).
  read() {
    if (!this.active || !this.up || !this.neutral) return { x: 0, y: 0 };
    const a = (TiltSensor.screenAngle() + this.extraAngle) * Math.PI / 180;
    const toScreen = (v) => ({
      x: v.x * Math.cos(a) - v.y * Math.sin(a),
      y: v.x * Math.sin(a) + v.y * Math.cos(a)
    });
    const now = toScreen(this.up);
    const rest = toScreen(this.neutral);
    // The marble rolls downhill: opposite to "up", and the screen's y axis points down
    let x = -(now.x - rest.x) / this.fullTilt;
    let y = (now.y - rest.y) / this.fullTilt;
    const len = Math.hypot(x, y);
    if (len < this.deadZone) return { x: 0, y: 0 };
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  }
}
