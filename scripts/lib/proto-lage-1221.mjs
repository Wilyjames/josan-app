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
    `import { createElement as h, useState, useEffect, useRef, startTransition } from "react";`,
    `import LageSchirm from "${racine}/src/modules/smart/components/Lage.jsx";`,
    `import { lageFuer } from "${racine}/src/lib/smart/lage.js";`,
    `import { AppStil } from "${racine}/src/hooks/useAppStil.js";`,
    // RELAIS (22.12) : la Lage peinte, App est chargée puis montée CACHÉE (startTransition) ; elle prend la main quand SA Lage est là.
    `export default function ProtoRelais1222(props) {`,
    `  const { account, welt } = props; const drole = (account && account.role) || "chefin";`,
    `  const [Voll, setVoll] = useState(null); const [da, setDa] = useState(false); const ref = useRef(null);`,
    `  useEffect(() => { let weg = false; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {`,
    `    import("${racine}/src/legacy/App.jsx").then((m) => { if (!weg) startTransition(() => setVoll(() => m.default)); }); }, 0))); return () => { weg = true; }; }, []);`,
    `  useEffect(() => { if (!Voll || da) return undefined; const t = setInterval(() => { if (ref.current && ref.current.querySelector('[data-anker="lage.schirm"]')) { clearInterval(t); performance.mark("relais1222"); setDa(true); } }, 30); return () => clearInterval(t); }, [Voll, da]);`,
    `  const jetzt = new Date().toISOString();`,
    `  const lage = da ? null : lageFuer(drole, welt || "dispo", { jetzt, aufschuebe: [], erlaubt: [], quellen: { auftraege: [], lektionen: [], ketten: [], varianten: [] } });`,
    `  return h("div", null, da ? null : h("div", { key: "p", className: "app-bg" }, h(AppStil, null), h(LageSchirm, { lage, drole, name: "", jetzt })),`,
    `    Voll ? h("div", { key: "v", ref, style: da ? undefined : { display: "none" } }, h(Voll, props)) : null);`,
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
