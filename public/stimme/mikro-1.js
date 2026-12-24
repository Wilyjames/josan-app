/* global AudioWorkletProcessor, registerProcessor */
// Josan · 24.12.2026 — das Mikrofon auf dem Tonfaden des Browsers : sammelt je 4096 Werte und reicht sie weiter. Nichts wird gespeichert oder gesendet.
// Ein kurz blockierter Schirm (langsames Telefon) verliert so keinen Ton mehr. Gerufen von src/modules/assistent/stimmeGeraet.js.
class JosanMikro extends AudioWorkletProcessor {
  constructor() { super(); this.puffer = new Float32Array(4096); this.n = 0; }
  process(eingang) {
    const k = eingang[0] && eingang[0][0];
    if (k) for (let i = 0; i < k.length; i++) { this.puffer[this.n++] = k[i]; if (this.n === 4096) { this.port.postMessage(this.puffer, [this.puffer.buffer]); this.puffer = new Float32Array(4096); this.n = 0; } }
    return true;
  }
}
registerProcessor("josan-mikro", JosanMikro);
