// ============================================================
//  PLANSPIEL · LAGE 1221 (lot L1 P-V2-LAGE) — scène de capture. La scène de la carte (scripts/planspiel-carte-1221/szene/
//  carte.jsx), plus l'acteur de la session (setVerlaufAkteur) et FaulerBildschirm (comme le morceau d'entrée de l'app) : la section « Lage » lit le profil comme dans l'app.
//  DONNÉES INVENTÉES, aucune requête hors 127.0.0.1 (coupées par le banc), rien écrit. Paie : par son nom seulement.
// ============================================================
import { setVerlaufAkteur } from "/src/lib/verlauf.js";
import "/src/components/FaulerBildschirm.jsx";   // dans l'app, déjà dans le morceau d'entrée : il dépose `faul` pour la V2 (kern/appTor.js)
const q = new URLSearchParams(location.search);
setVerlaufAkteur({ name: "Person A", drole: q.get("p") || "chefin" });
await import("/scripts/planspiel-carte-1221/szene/carte.jsx");
