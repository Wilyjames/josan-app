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
// ?praef=attrappe (L14) : un Fuhrpark et un Material INVENTÉS déposés dans le relais (comme les écrans de l'app le font), et un client
// de base EN MÉMOIRE qui répond aux trois fonctions du lot 22 (v2_praeferenzen_lesen, v2_praeferenz_setzen, v2_praeferenz_loeschen)
// avec les mêmes contrôles (sorte, ressource) — rien ne sort de la page, rien n'est écrit ailleurs.
if (q.get("praef") === "attrappe") {
  const [{ appStandTeilMelden }, { appTorSetzen }] = await Promise.all([import("/src/modules/v2/anschluss/appStand.js"), import("/src/modules/v2/kern/appTor.js")]);
  appStandTeilMelden({
    fuhrpark: { fahrzeuge: [{ id: "fz-1", kennzeichen: "FZ-01 (erfunden)", status: "verfuegbar" }, { id: "fz-2", kennzeichen: "FZ-02 (erfunden)", status: "verfuegbar" }], zuordnungen: [] },
    material: { inventar: [{ id: "art-1", name: "Artikel A (erfunden)", bestand: 4 }, { id: "art-2", name: "Artikel B (erfunden)", bestand: 2 }], bewegungen: [] },
  });
  const ZEILEN = [];
  let nr = 0;
  const client = { rpc: async (name, a = {}) => {
    if (name === "v2_praeferenzen_lesen") return { data: ZEILEN.map((z) => ({ ...z })), error: null };
    if (name === "v2_praeferenz_setzen") {
      if (!["fahrzeug", "material", "projekt", "buero"].includes(a.p_art) || !String(a.p_ressource_id || "").trim()) return { data: null, error: { code: "22023" } };
      const z = { id: `p-${++nr}`, art: a.p_art, ressource_id: a.p_ressource_id, engagement_id: a.p_engagement_id || null, baustelle: a.p_baustelle || null };
      ZEILEN.push(z); return { data: z.id, error: null };
    }
    if (name === "v2_praeferenz_loeschen") { const i = ZEILEN.findIndex((z) => z.id === a.p_id); if (i >= 0) ZEILEN.splice(i, 1); return { data: i >= 0, error: null }; }
    return { data: null, error: { code: "PGRST202" } };
  } };
  const setzen = () => appTorSetzen({ supabase: () => client });
  setzen(); setTimeout(setzen, 1500); setTimeout(setzen, 5000);   // le client de l'app (coupé dans la scène) se dépose au chargement : la scène reprend la main
  window.PL_PRAEF = () => ZEILEN.map((z) => ({ ...z }));
}
