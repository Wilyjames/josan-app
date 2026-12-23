// Scène de l'essai « unklar » : l'écriture passe, la relecture tombe. Rien ne part au serveur.
import { createRoot } from "react-dom/client";
import StoppEmpfang from "../../StoppEmpfang.jsx";
let blind = false;
const porten = { stoppLesen: async () => (blind ? { fehler: true, code: "" } : { an: true, darf: true, gestoppt: {} }), stoppSetzen: async () => { blind = true; return { an: true }; }, stoppAufheben: async () => ({}) };
createRoot(document.getElementById("root")).render(<StoppEmpfang porten={porten} />);
setTimeout(() => { window.BEREIT = true; }, 300);
