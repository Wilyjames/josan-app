// K-PS-QUARTIERE · 21.12.2026 — scène des lots du Planspiel (L6, L7, L10, L14) : la scène de la carte
// (scripts/planspiel-carte-1221/szene/carte.jsx, mêmes paramètres ?p= ?alle=1 ?an= ?aus=) + la porte `faul` de l'app
// (components/FaulerBildschirm.jsx la dépose au chargement, comme dans l'app) pour que les écrans V2 chargés à la demande se rendent.
// ?stand=echt : l'état « déjà chargé » INVENTÉ des bancs V2 (v2/anschluss/__tests__/_echtWelt.js : KW 51/2026, quatre Kästen,
// personnes « Person MA-0x ») est déposé dans le relais de l'app (appStandMelden), comme le ferait Mein Zwilling ; avec lui la table
// de droits standard des bancs (v2/anschluss/__tests__/_rechte.js) et l'acteur du profil ?p=, comme l'app les pose à la connexion.
// DONNÉES INVENTÉES, aucune requête externe, rien écrit.
import "/src/components/FaulerBildschirm.jsx";
import "/scripts/planspiel-carte-1221/szene/carte.jsx";

const q = new URLSearchParams(location.search);
if (q.get("stand") === "echt") {
  const [{ appStandMelden }, { echtStand }, { setRechteZeilen }, { standardZeilen }, { akteurLeserSetzen }] = await Promise.all([import("/src/modules/v2/anschluss/appStand.js"),
    import("/src/modules/v2/anschluss/__tests__/_echtWelt.js"), import("/src/lib/rechteSpeicher.js"), import("/src/modules/v2/anschluss/__tests__/_rechte.js"), import("/src/lib/akteurKarte.js")]);
  const p = q.get("p") || "chefin";
  akteurLeserSetzen(() => ({ name: "", rolle: p, drole: p })); setRechteZeilen(standardZeilen());
  appStandMelden(echtStand());
  // la lecture des droits de l'app (serveur coupé dans la scène) efface la table : elle est reposée tant que la scène vit
  const { rechteAbonnieren, rechteGeladen } = await import("/src/lib/rechteSpeicher.js");
  let setzt = false;
  rechteAbonnieren(() => { if (setzt) return; try { if (rechteGeladen()) return; } catch { /* repose */ } setzt = true; setTimeout(() => { setRechteZeilen(standardZeilen()); setzt = false; }, 0); });
}
