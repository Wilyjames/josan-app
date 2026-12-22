// ============================================================
//  EINSTELLEN EINFACH 1222 — LE BRANCHEMENT du catalogue réel (plan1222/regler/index.js) sur l'écran : app.reglerPorten.
//  LIRE : ce que la ville a déjà lu (app._q) ; les lectures de plus (Träger, objectifs de profil, Abläufe…) seulement quand la
//  personne ouvre un réglage (oeffnen). ÉCRIRE : reglerUebernehmen / reglerZurueck, donc les fonctions et les droits de l'app.
//  Ce que le catalogue ne sait pas calculer, il le dit (« Wirkung nicht berechenbar ») ; l'écran n'ajoute aucun chiffre.
//  L'historique vient des journaux de l'app (reglerVerlauf) ; pas lus : les gestes de cette visite, et la lacune est dite.
// ============================================================
import { zieleWahr } from "./auswahl.js";
import { dingeJetzt } from "../../plan1222/dinge/halten.js";
import { autonomieModell } from "../../plan1222/motor/autonomie.js";

export const EXTRA_MS = 5 * 60 * 1000;
const EXTRA = ["traeger", "profilziel", "stufe5", "pult", "dossier"];
const gelesen = (q) => Object.fromEntries(Object.entries(q || {}).filter(([, v]) => v != null));

/** `R` : le module du catalogue ; `neuLaden(quellen)` : la ville reprend ces lectures ; `geaendert()` : redessiner. */
export function portenBauen(app, R, { neuLaden = null, geaendert = () => {}, jetzt = () => Date.now() } = {}) {
  let extra = {}, extraAm = 0, laedt = null, kat = null, katQ = null, katE = null, katS = null, eigene = [], frisch = false, journale = new Set();
  const kontext = () => ({ profil: app._profil || app.profil || null, heute: app._heute || "" });
  const quellen = () => ({ ...extra, ...gelesen(app._q) });
  const katalog = () => {
    if (!app._q) return { regler: [], nichtGelesen: [] };
    const stand = app.stunde || null;
    if (!kat || katQ !== app._q || katE !== extra || katS !== stand) { kat = R.reglerKatalog({ quellen: { bekannt: [], ...quellen() }, ...kontext(), stand }); katQ = app._q; katE = extra; katS = stand; }
    return kat;
  };
  const basis = () => ({ ...kontext(), quellen: quellen(), stand: app.stunde || null });
  const merken = (r) => {   // les lectures d'après l'enregistrement : l'écran et la ville montrent la même valeur
    if (!r || !r.quellen) return r;
    const neu = Object.entries(gelesen(r.quellen)), stadt = app._q || {};
    extra = { ...extra, ...Object.fromEntries(neu.filter(([n]) => !(n in stadt))) }; app._q = { ...stadt, ...Object.fromEntries(neu.filter(([n]) => n in stadt)) }; frisch = true;
    return r;
  };
  return {
    katalog, stand: () => app.stunde || null,
    wirkung: (regler, wert) => (R.reglerProben || R.reglerWirkung)(regler, wert, basis()),
    nach: (id) => (app._q ? R.reglerNach(katalog(), id) : null),
    fuer: (ort, hoechstens) => (app._q ? R.reglerFuer(katalog(), ort, { hoechstens }) : { zuerst: [], mehr: [] }),
    /** La même Frist ailleurs : une Baustelle, un profil, ou toutes les Baustellen d'un client (lues dans les semaines). */
    nurFuer: (regler, wo) => (app._q ? R.reglerNurFuer(katalog(), regler, wo) : null),
    kunden: () => (app._q ? R.kundenListe(quellen()) : null),
    baustellen() { const k = app._q ? R.kundenListe(quellen()) : null, s = (app.stunde && app.stunde.projekte) || []; return k || s.length ? [...new Set([...(k || []).flatMap((x) => x.baustellen), ...s.map((p) => p.name)].filter(Boolean))].sort((a, b) => a.localeCompare(b, "de")) : null; },
    fuerKunde: (regler, kunde) => (app._q ? R.reglerFuerKunde(katalog(), regler, kunde) : null),
    /** La personne ouvre un réglage : lire ce que la ville ne lit pas ; au plus une fois par 5 minutes. */
    oeffnen() {
      if (laedt || !app._q || (extraAm && jetzt() - extraAm < EXTRA_MS)) return laedt || Promise.resolve();
      const da = gelesen(app._q);
      laedt = R.reglerLesen({ ...kontext(), quellen: { ...da }, nur: EXTRA })
        .then((q) => { extra = { ...extra, ...Object.fromEntries([...EXTRA, "bekannt", "stufe5An", "bedingungSollAn"].map((n) => [n, q[n]])) }; extraAm = jetzt(); }, () => { extraAm = jetzt(); })
        .finally(() => { laedt = null; geaendert(); });
      return laedt;
    },
    async uebernehmen(regler, wert, { grund } = {}) {
      const r = merken(await R.reglerUebernehmen(regler, wert, { ...basis(), grund }));
      if (r && r.ok) { journale.add(regler.art === "vertretung" || regler.art === "verteilung" ? "katalog" : "dossier"); eigene = [{ id: regler.id, am: r.beleg && r.beleg.am, wer: "du", name: regler.name, vorherText: (r.beleg && r.beleg.vorherText) || regler.heute.text, nachherText: (r.beleg && r.beleg.nachherText) || "", wirkung: null, beleg: r.beleg && r.beleg.moeglich !== false ? r.beleg : null }, ...eigene]; }
      return r;
    },
    async zurueck(beleg) {
      const r = merken(await R.reglerZurueck(beleg, basis()));
      if (r && r.ok) { journale.add("dossier").add("katalog"); eigene = eigene.filter((x) => x.beleg !== beleg); }
      return r;
    },
    ziele: () => (app.stunde ? zieleWahr(R.zieleListe({ stand: app.stunde }), { profil: kontext().profil, geteilt: (dingeJetzt(app) || {}).geteilt }) : []),
    /** Ce que l'Autopilot a fait en 28 jours : exécuté, corrigé, erreurs ; null = pas lu. */
    rueckblick: () => (app._q && app._q.autonomie ? autonomieModell(app._q.autonomie).summe : null),
    wege: (zielId) => R.wegeZumZiel(zielId, { ...basis(), katalog: katalog() }),
    /** Les décisions déjà prises ; si leur journal n'est pas lu, au moins celles de cette visite. */
    verlauf() {
      const l = R.reglerVerlauf({ quellen: quellen(), katalog: katalog() }), da = new Set(l.map((x) => x.id));
      return extra.dossier ? l : [...eigene.filter((x) => !da.has(x.id)), ...l];
    },
    verlaufLuecke: () => (extra.dossier ? "Wer zuständig ist und wie viel der Zwilling auf einmal macht: Diese Änderungen zeichnet die App hier nicht auf." : "Frühere Änderungen sind gerade nicht gelesen."),
    /** Après un geste : relire seulement les journaux touchés, puis la ville reprend le tout. */
    async neu() {
      const nur = [...journale], da = frisch; journale = new Set(); frisch = false;
      if (nur.length) {
        const q = await R.reglerLesen({ ...kontext(), quellen: gelesen(app._q), nur }).catch(() => null);
        if (q && q.dossier) extra = { ...extra, dossier: q.dossier };
        if (q && nur.includes("katalog") && q.katalog) app._q = { ...app._q, katalog: q.katalog };
      }
      if (neuLaden && da) await neuLaden({ ...app._q });
    },
  };
}
