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
// BASE que la palette ne livre pas (reprise de la tête du prototype : reset des boutons, icônes svg.i, police) — à confirmer par A1.
const BASE = `.maapp{font-family:var(--jf);font-size:14px;line-height:1.45;-webkit-font-smoothing:antialiased}
.maapp button,.maapp input,.maapp textarea{font:inherit;color:inherit}
.maapp button{cursor:pointer;background:none;border:0;padding:0;text-align:inherit}
.maapp svg.mx-i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}`;
// la palette est déjà dans css (QUALITAET_CSS, intégrée par A1) ; ?base=0 mesure SANS le reset local.
st.textContent = css + (new URLSearchParams(location.search).get("base") === "0" ? "" : BASE);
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
