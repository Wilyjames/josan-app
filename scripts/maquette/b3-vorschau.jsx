// B3 · harnais de capture : un écran maB3 monté seul, sous .maapp, avec la feuille de l'app, les jetons et le CSS de la palette
// (src/styles/ma-app-tokens.js et ma-app.js : copies LOCALES de maquettes/palette/files/, non versionnées ; A1 les intègre).
// URL : /scripts/maquette/b3-vorschau.html?ecran=tank|material
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../src/data/queryClient.js";
import { css } from "../../src/styles.js";
import { setDemo } from "../../src/lib/storage.js";
import TankMa from "../../src/modules/maB3/TankMa.jsx";
import MaterialMa from "../../src/modules/maB3/MaterialMa.jsx";
import { seedTank, seedMaterial, seedWoche, DEMO_START, DEMO_PREIS } from "../../src/modules/maB3/seedPalette.maB3.js";

const st = document.createElement("style");
st.textContent = css;   // la palette et son reset de base (:where) sont dans css (A1) : aucun reset local
document.head.appendChild(st);
setDemo(true);
const ecran = new URLSearchParams(location.search).get("ecran") || "tank";
(async () => {
  const ma = await seedTank();
  await seedWoche().catch((e) => console.error("seedWoche", e.message));
  if (ecran === "material") await seedMaterial();
  const me = { id: ma, name: "Dorian Hellmann", start: DEMO_START };
  const E = ecran === "material"
    ? <MaterialMa maName={me.name} maId={ma} weeks={[]} toast={() => {}} mitKopf />
    : <TankMa me={me} name={me.name} sd={{ preis: DEMO_PREIS }} toast={() => {}} mitKopf />;
  createRoot(document.getElementById("root")).render(
    <QueryClientProvider client={queryClient}><div className="maapp">{E}</div></QueryClientProvider>);
  window.__ok = 1;
})();
