/**
 * ViewFrame - Orientamento della vista rispetto alla pista.
 * yaw = rotazione della telecamera attorno alla biglia (Shift + ←/→).
 * Coordinate pista (x, y): "su" sullo schermo corrisponde sempre a forward.
 * Unica fonte per telecamera, controlli classici, trascinamento e inclinazione del telefono.
 */
const ViewFrame = {
  // Direzioni orizzontali della telecamera in coordinate pista
  basis(yaw) {
    const s = Math.sin(yaw), c = Math.cos(yaw);
    return { fx: -s, fy: -c, rx: c, ry: -s };
  },

  // Yaw con cui "avanti" punta lungo (dx, dy) (inversa di basis)
  yawFor(dx, dy) {
    return Math.atan2(-dx, -dy);
  },

  // Input schermo (x verso destra, y verso il basso) → vettore in coordinate pista.
  // mirror = vista capovolta (telecamera sotto la pista): destra e sinistra si scambiano.
  screenToTrack(sx, sy, yaw, mirror = false) {
    if (mirror) sx = -sx;
    const s = Math.sin(yaw), c = Math.cos(yaw);
    return { x: sx * c + sy * s, y: -sx * s + sy * c };
  },

  // Mezzo giro della vista attorno all'asse orizzontale (ax, ay), come un labirinto girato sul bordo:
  // "avanti" si riflette rispetto all'asse (il capovolgimento lo fa la telecamera). Variazione di yaw.
  wrapTurn(yaw, ax, ay) {
    const b = this.basis(yaw);
    const d = 2 * (Math.atan2(b.fy, b.fx) - Math.atan2(ay, ax));
    return Math.atan2(Math.sin(d), Math.cos(d));
  }
};

if (typeof module !== 'undefined') {
  module.exports = ViewFrame;
}
