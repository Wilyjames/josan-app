// ============================================================
//  C2-VITESSE — PROTOTYPE DE MESURE « Lage d'abord » (option A de docs/plan-1217/compte2/ETUDE-COQUE-1221.md,
//  accord COORD2 22.12 06:37Z : prototype de MESURE seulement, jamais livré à un utilisateur).
//  Interrupteur de BUILD `VITE_PROTO_LAGE_OHNE_APP_1221` (« an » seul), AUS par défaut : AUCUN plugin.
//  AN, au build seulement : l'import d'App par AuthGate, main.jsx et MaSchlank (`import("…/legacy/App.jsx")`) vise un hôte minimal qui ne
//  rend QUE l'écran Lage (smart/components/Lage.jsx, avec sa coque statique) : la feuille (AppStil), `lage` calculée
//  par le vrai lageFuer avec des sources VIDES, les autres props absentes. Sert à mesurer au banc le PLAFOND du gain
//  d'un rendu de la Lage sans la coque d'App (21 Mo de source). L'app n'est pas utilisable ainsi.
//  Fermeture de vite.config.js (garde R9) : aucun import calculé, process.env lu clé par clé.
// ============================================================
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("../../", import.meta.url)).split("\\").join("/").replace(/\/$/, "");
export const PROTO_VIRTUELL = "\0josan-proto-lage-1221";

export function protoLageAn(env) {
  const v = env === undefined ? (typeof process !== "undefined" ? process.env.VITE_PROTO_LAGE_OHNE_APP_1221 : undefined) : (env ? env.VITE_PROTO_LAGE_OHNE_APP_1221 : undefined);
  return v === "an";
}

export function protoCode(racine = RACINE) {
  return [
    `import { createElement as h } from "react";`,
    `import LageSchirm from "${racine}/src/modules/smart/components/Lage.jsx";`,
    `import { lageFuer } from "${racine}/src/lib/smart/lage.js";`,
    `import { AppStil } from "${racine}/src/hooks/useAppStil.js";`,
    `export const appNie1221 = () => import("${racine}/src/legacy/App.jsx");   // jamais appelé : App reste au graphe (gardes ma-vorrat, faul-karte), hors de la Hülle`,
    `export default function ProtoLage1221({ account, welt }) {`,
    `  const drole = (account && account.role) || "chefin";`,
    `  const jetzt = new Date().toISOString();`,
    `  const lage = lageFuer(drole, welt || "dispo", { jetzt, aufschuebe: [], erlaubt: [], quellen: { auftraege: [], lektionen: [], ketten: [], varianten: [] } });`,
    `  return h("div", { className: "app-bg" }, h(AppStil, null), h(LageSchirm, { lage, drole, name: "", jetzt }));`,
    `}`,
  ].join("\n");
}

export function protoLagePlugin(env) {
  if (!protoLageAn(env)) return [];
  return [{
    name: "c2-vitesse-proto-lage-1221",
    apply: "build",
    enforce: "pre",
    resolveId(source, importer) {
      const imp = importer ? String(importer).split("?")[0].split("\\").join("/") : "";
      // les trois importeurs d'App au démarrage (AuthGate, main.jsx — le harnais —, MaSchlank) : sinon la coque d'App
      // reste dans la Hülle (geteilt) et la Lage la tire quand même
      if ((source === "./legacy/App.jsx" && (imp.endsWith("/src/AuthGate.jsx") || imp.endsWith("/src/main.jsx"))) || (source === "../legacy/App.jsx" && imp.endsWith("/src/ma/MaSchlank.jsx"))) return PROTO_VIRTUELL;
      return null;
    },
    load(id) { return id === PROTO_VIRTUELL ? protoCode() : null; },
  }];
}
