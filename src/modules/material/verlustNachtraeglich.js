// ============================================================
//  H-MAT-VERLUST (12.11.2026, hotfix du propriétaire, porteur M1.ba-05) —
//  « signaler la perte d'un matériel, même sur une Baustelle passée ».
//
//  Avant : la perte ne se signalait que PAR LIGNE de sortie
//  (MaterialVerfolgung.jsx:762 `verlustMelden`), et seulement tant qu'il
//  restait quelque chose dehors. Une perte constatée APRÈS le retour, ou sur
//  une Baustelle terminée, n'avait aucune porte.
//
//  La règle :
//   a) une sortie encore OUVERTE sur (Baustelle, Artikel) → `verlustBuchen`,
//      la porte d'aujourd'hui, sans rien changer à sa règle ;
//   b) aucune sortie ouverte → une écriture « Verlust (nachträglich) » dans
//      SON tiroir (`verlusteNachtraeglich`, jamais `bewegungen` : artikelStand
//      compterait tout type inconnu comme une SORTIE, cf. repository.js:100-122).
//      Le Bestand baisse ; elle est datée du jour où on la déclare (aucune
//      semaine passée, aucun mois clos réécrit) ; la date de constatation et
//      la date supposée de la perte sont NOTÉES, pas appliquées.
//
//  Interrupteur `read_from["material:verlust_nachtraeglich"] = "an"`, standard
//  AUS : éteint, aucun bouton, l'écran d'aujourd'hui à l'identique
//  (docs/schalter/material-verlust-nachtraeglich.md).
//  Porte serveur : public.material_verlust_nachtraeglich (migration 20261112418401),
//  qui rejuge le droit, le motif et la quantité sous le verrou de state:material.
// ============================================================
import { clean } from "../../lib/format.js";
import { artikelStand, mengeZahl, normName } from "./logic.js";
import { schalterAn, readFromKarte } from "../../data/backendFlag.js";

export const VERLUST_SCHALTER = "material:verlust_nachtraeglich";
export const VERLUST_TUER = "material_verlust_nachtraeglich";
export const VERLUST_NACHTRAEGLICH_WORT = "Verlust (nachträglich)";
export const VERLUST_TEXTE = Object.freeze({
  titel: "Material als verloren melden",
  knopf: "Verlust melden",
  grundPflicht: "Der Grund des Verlusts ist Pflicht",
  baustellePflicht: "Baustelle wählen",
  artikelPflicht: "Artikel wählen",
  mengeNull: "Menge muss größer 0 sein",
  mehrAlsLager: "So viel ist nicht im Lager — höchstens {max}",
  offen: "Auf dieser Baustelle ist noch {menge} draußen — der Verlust wird über diese Ausgabe gebucht.",
  nachtraeglich: "Keine offene Ausgabe auf dieser Baustelle — der Verlust wird nachträglich gebucht: der Lagerbestand sinkt, keine vergangene Woche wird geändert.",
  datumZukunft: "Das Datum liegt in der Zukunft",
  bereitsStorniert: "Dieser Verlust ist bereits storniert",
  stornoGrund: "Der Grund des Stornos ist Pflicht",
});
export const verlustText = (k, werte = {}) => String(VERLUST_TEXTE[k] || k).replace(/\{(\w+)\}/g, (_, x) => (x in werte ? String(werte[x]) : "{" + x + "}"));

/** Le seul lecteur de l'interrupteur (standard AUS). `an` force la valeur (bancs). */
export function verlustNachtraeglichAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(VERLUST_SCHALTER) === true; } catch { return false; }
}

/** Toutes les Baustellen où l'on peut constater une perte : celles du plan (passées comprises)
 *  et celles du registre du matériel (terminées comprises), sans doublon (normName), triées. */
export function verlustBaustellen({ bewegungen = [], weeks = [], verluste = [] } = {}) {
  const roh = [];
  for (const b of bewegungen || []) if (b && clean(b.baustelle)) roh.push(clean(b.baustelle));
  for (const v of verluste || []) if (v && clean(v.baustelle)) roh.push(clean(v.baustelle));
  for (const w of weeks || []) for (const bl of (w && w.blocks) || []) {
    for (const t of (bl && bl.titles) || []) if (clean(t)) roh.push(clean(t));
    for (const d of (bl && bl.days) || []) if (d && clean(d.baustelle)) roh.push(clean(d.baustelle));
  }
  const seen = new Map();
  for (const n of roh) { const k = normName(n); if (k && !seen.has(k)) seen.set(k, n); }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "de"));
}

/** Ce qui est encore dehors pour (artikel, Baustelle) et ce qui est au Lager, à la règle du module. */
export function verlustLage(artikel, bewegungen, baustelle, { verbrauch = null } = {}) {
  if (!artikel) return { draussen: 0, imLager: 0 };
  const stand = artikelStand(artikel, bewegungen || [], { verbrauch });
  const key = Object.keys(stand.jeBaustelle || {}).find((k) => normName(k) === normName(baustelle));
  return { draussen: key ? Math.max(0, stand.jeBaustelle[key]) : 0, imLager: Math.max(0, stand.imLager || 0) };
}

/** Le dernier porteur connu de l'article sur cette Baustelle (proposé, jamais imposé). */
export function verlustEmpfaengerVorschlag(bewegungen, artikelId, baustelle) {
  const l = (bewegungen || []).filter((b) => b && b.typ === "ausgabe" && b.artikelId === artikelId
    && normName(b.baustelle) === normName(baustelle) && clean(b.empfaenger) && !b.storniert)
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
  return l.length ? { name: clean(l[0].empfaenger), id: clean(l[0].empfaengerId) || null } : null;
}

/** Contrôle d'une déclaration nachträglich (le client ; la porte serveur rejuge). Rend le message ou null. */
export function verlustNachtraeglichFehler({ artikel, baustelle, menge, grund, imLager, feststellung, vermutet, heute }) {
  if (!artikel) return VERLUST_TEXTE.artikelPflicht;
  if (!clean(baustelle)) return VERLUST_TEXTE.baustellePflicht;
  const m = mengeZahl(menge);
  if (!(m > 0)) return VERLUST_TEXTE.mengeNull;
  if (!clean(grund)) return VERLUST_TEXTE.grundPflicht;
  if (m > (Number(imLager) || 0)) return verlustText("mehrAlsLager", { max: Number(imLager) || 0 });
  for (const d of [feststellung, vermutet]) if (clean(d) && heute && clean(d) > heute) return VERLUST_TEXTE.datumZukunft;
  return null;
}

// ---------- la porte serveur (même forme que uebergabeTuer.js) ----------
const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404 || error.status === 404);
/** Envoie la déclaration. Rend { gesendet: true, version } · { fehlt: true } (porte absente : repli sur
 *  le chemin du client) ; un refus du serveur JETTE avec son message allemand et son code. */
export async function verlustTuerSenden({ eintrag, audit = null, client = null } = {}) {
  let sb = client;
  if (!sb) { try { sb = (await import("../../supabase.js")).supabase; } catch { return { fehlt: true }; } }
  if (!sb || typeof sb.rpc !== "function") return { fehlt: true };
  const { data, error, status } = (await sb.rpc(VERLUST_TUER, { p_eintrag: eintrag, p_audit: audit })) || {};
  if (!error) return { gesendet: true, version: data && data.version != null ? Number(data.version) : null, bestand: data && data.bestand, id: (data && data.id) || null };   // APP-AUDIT MAT 28.11 : l'id que le serveur a écrit
  if (OHNE_RPC(error, status)) return { fehlt: true };
  const f = new Error(error.message || "Verlust abgelehnt"); f.code = error.code; f.status = status;
  throw f;
}

// ============================================================
//  H-MAT-VERLUST · VOLET MA (12.11.2026, réponse du propriétaire) — LE MA
//  DÉCLARE LUI-MÊME UNE PERTE depuis son app ; le bureau la voit et la traite.
//
//  Une DÉCLARATION, jamais une écriture de stock : elle va dans
//  `state:material.verlustMeldungenMa` (le MA n'y ajoute que SES entrées) ; le
//  Bestand ne bouge qu'au moment où le bureau la reprend par la feuille H-MAT
//  (« Übernehmen »). « Ablehnen » exige un motif. La décision vit dans un
//  tiroir à part (`verlustMeldungenMaEntscheid`), écrit sous le droit Material :
//  l'entrée du MA n'est jamais modifiée.
//
//  DEUX CLÉS, et pourquoi : le bureau traite sous `material:verlust_nachtraeglich`
//  (« an », la clé de H-MAT) ; la partie MA de la règle serveur passe par la
//  forme « schalter » de 20261111429305, qui ne lit que « ein » — d'où sa clé
//  `material.ma_verlust_melden` (« ein »), sur le modèle d'A7
//  (material.ma_nicht_erhalten). Le bouton MA n'apparaît que si LES DEUX sont
//  allumées ; l'une éteinte : l'écran MA d'aujourd'hui, à l'identique.
//  Fiches : docs/schalter/material-verlust-nachtraeglich.md, material-ma-verlust-melden.md.
// ============================================================
export const VERLUST_MA_SCHALTER = "material.ma_verlust_melden";
export const VERLUST_MA_TEXTE = Object.freeze({
  knopf: "Verlust melden",
  titel: "Verlust melden — an das Büro",
  hinweis: "Deine Meldung geht an das Büro. Der Bestand ändert sich erst, wenn das Büro sie übernimmt.",
  gesendet: "Verlust gemeldet — das Büro prüft deine Meldung",
  meine: "Meine Verlustmeldungen",
  buero: "Verlustmeldungen (MA)",
  offen: "offen", uebernommen: "übernommen", abgelehnt: "abgelehnt",
  ablehnGrund: "Grund der Ablehnung (Pflicht)",
});

/** Le seul lecteur du volet MA. `an` force la valeur (bancs). Les deux clés allumées, sinon AUS. */
export function verlustMaAn({ an, karte } = {}) {
  if (an !== undefined) return an === true;
  if (!verlustNachtraeglichAn()) return false;
  try { const k = karte || readFromKarte(); return !!k && k[VERLUST_MA_SCHALTER] === "ein"; } catch { return false; }
}

/** Contrôle de la déclaration du MA (le client ; la règle serveur rejuge la forme et le nom). */
export function verlustMaFehler({ artikel, baustelle, menge, grund, feststellung, heute }) {
  if (!artikel) return VERLUST_TEXTE.artikelPflicht;
  if (!clean(baustelle)) return VERLUST_TEXTE.baustellePflicht;
  if (!(mengeZahl(menge) > 0)) return VERLUST_TEXTE.mengeNull;
  if (!clean(grund)) return VERLUST_TEXTE.grundPflicht;
  if (clean(feststellung) && heute && clean(feststellung) > heute) return VERLUST_TEXTE.datumZukunft;
  return null;
}

/** Les Baustellen où CE MA a eu du matériel (passées comprises), plus celles de son plan. */
export function verlustMaBaustellen({ bewegungen = [], weeks = [], maName = "" } = {}) {
  const eigene = (bewegungen || []).filter((b) => b && b.typ === "ausgabe" && normName(b.empfaenger) === normName(maName) && normName(maName));
  return verlustBaustellen({ bewegungen: eigene, weeks });
}

/** L'état d'une déclaration : offen / uebernommen / abgelehnt (la DERNIÈRE décision compte). */
export function verlustMaStand(meldung, entscheide = []) {
  const e = (entscheide || []).filter((x) => x && x.meldungId === (meldung && meldung.id));
  return e.length ? e[e.length - 1] : null;
}
/** M8 nuit 1121 (verdict M6) — clé `material:verlust_entscheid_glocke_1121`, AUS par défaut : le champ maId de la
 *  déclaration ET la cloche de retour au Mitarbeiter. AUS = la déclaration d'aujourd'hui, octet pour octet.
 *  Fiche : docs/schalter/material-verlust-entscheid-glocke-1121.md. */
export const VERLUST_ENTSCHEID_GLOCKE = "material:verlust_entscheid_glocke_1121";
export function verlustEntscheidGlockeAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(VERLUST_ENTSCHEID_GLOCKE) === true; } catch { return false; }
}

/** La cloche de retour au Mitarbeiter après la décision du bureau (modèle : materialRueckgabeEntschiedenNotif).
 *  `null` sans maId (déclarations d'avant) : pas de cloche. Aucun montant dans le texte. */
export function verlustMaEntschiedenNotif(meldung, entscheid) {
  const maId = clean(meldung && meldung.maId);
  const e = entscheid && entscheid.entscheid;
  if (!maId || (e !== "uebernommen" && e !== "abgelehnt")) return null;
  const ok = e === "uebernommen";
  const was = `${meldung.artikel || "Material"}${meldung.menge ? " · " + meldung.menge : ""}${meldung.baustelle ? " · " + meldung.baustelle : ""}`;
  return {
    id: "mat-verlust-ma-entscheid:" + meldung.id, an: "ma:" + maId,
    typ: ok ? "material_verlust_ma_uebernommen" : "material_verlust_ma_abgelehnt", prioritaet: ok ? "info" : "wichtig",
    titel: ok ? "Verlustmeldung übernommen" : "Verlustmeldung abgelehnt",
    text: `${was} — ${ok ? "das Büro hat deine Verlustmeldung übernommen." : "das Büro hat deine Verlustmeldung abgelehnt"}${!ok && clean(entscheid.grund) ? " (" + clean(entscheid.grund) + ")" : ""}`,
    ziel: { tab: "material" },
  };
}
export function offeneVerlustMaMeldungen(meldungen = [], entscheide = []) {
  return (meldungen || []).filter((m) => m && m.id && !verlustMaStand(m, entscheide));
}
