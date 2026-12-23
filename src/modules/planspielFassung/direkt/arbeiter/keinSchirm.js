// Im Bundle von motor.worker.js steht diese Datei anstelle eines Bildschirms (.jsx), den ein anderer Bildschirm nachlädt : ein Worker zeichnet nichts
// (scripts/lib/worker-ohne-netz.mjs). Wird sie doch gebraucht, sagt es die Konsole.
console.warn('[planspiel-fassung] Worker: ein Bildschirm wurde verlangt, den es hier nicht gibt')
throw new Error('Kein Bildschirm im Planspiel-Worker')
