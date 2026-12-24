// Im Bundle von motor.worker.js steht diese Datei anstelle von vorbereiten/anstoss.js (scripts/lib/worker-ohne-netz.mjs) : das erste Öffnen vorbereiten ist Sache der Seite,
//  aus der Hülle der App. Im Worker lief es nie ; aber sein Verweis brachte den Tagesbericht, die Zwilling-Steuerung und die Stile der App mit, ein Drittel des Codes.
export const vorbereitenPlanen = () => () => {}
