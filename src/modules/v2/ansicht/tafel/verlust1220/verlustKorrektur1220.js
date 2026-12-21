// ============================================================
//  V2 · ÉCRANS · tafel/verlustKorrektur1220.js (compte 3, lot c3/v2-verlust-korrektur-1220, 20.12.2026) — concept 6.4, ligne
//  « Perte établie » : « Une absence de saisie ou un retard ne suffit pas. Conserver les corrections. »
//  PUR : une seule lecture, celle de la clé concept:v2_verlust_korrektur_1220 (livrée AUS, lecteur pur de la carte) ; aucune horloge,
//  aucune lecture de données, aucune écriture. Hôte : tafelWelt.js (lignes complétées seulement : banc tafel-distinkt-klick-1220 ①).
//  Entrée (déjà lue ailleurs, rien n'est lu ici) : [{ id, stunden, durchfuehrung: [{ am (minutes), zustand }], ln: [{ am, zustand }] }].
//  Zustand « endgueltig_nicht_erbracht » = défaut constaté définitivement (le SEUL état qui compte comme perte) ; « erbracht » ;
//  « offen » ; « keine_eingabe » ou rien = pas de saisie. Toute autre valeur = « offen ». L'entrée la plus récente (Durchführung et
//  LN confondus) fait foi ; les changements d'état sont gardés, l'ancienne valeur reste lisible.
//  Aucun montant, aucun nom : des heures (Std.) et un nombre de cas.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
export const V2_VERLUST_KORREKTUR = "concept:v2_verlust_korrektur_1220";
export const verlustKorrekturAn = () => { try { return schalterAn(V2_VERLUST_KORREKTUR) === true; } catch { return false; } };
const FEST = "endgueltig_nicht_erbracht";
const WORT = Object.freeze({ endgueltig_nicht_erbracht: "endgültig nicht erbracht", erbracht: "erbracht", offen: "offen", keine_eingabe: "keine Eingabe" });
const zahl = (x) => typeof x === "number" && Number.isFinite(x);
const txt = (v) => (v == null ? "" : String(v)).trim();
const de = (x) => (Math.round(x * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const norm = (z) => { const t = txt(z); if (!t || t === "keine_eingabe") return "keine_eingabe"; return t === FEST || t === "erbracht" ? t : "offen"; };
/** minutes epoch → TT.MM.JJJJ (Europe/Berlin). */
export function datumTT(minute) {
  if (!zahl(minute)) return "—";
  const p = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date(minute * 60000)).map((x) => [x.type, x.value]));
  return `${p.day}.${p.month}.${p.year}`;
}

/**
 * @returns { aktuell (pour kennzahlenTafel), stunden, faelle, offen, keineEingabe, korrekturen: [{ id, von, nach, am, quelle, stunden }], zeilen: string[], text }
 *  stunden = seulement les unités dont l'état COURANT est « endgültig nicht erbracht ». « keine Eingabe » et « offen » : jamais.
 */
export function verlustKorrektur(einheiten = []) {
  let stunden = 0, faelle = 0, offen = 0, keineEingabe = 0;
  const korrekturen = [], aktuellListe = [];
  for (const e of Array.isArray(einheiten) ? einheiten : []) {
    if (!e) continue;
    const h = zahl(e.stunden) ? e.stunden : 0;
    const ein = [...(Array.isArray(e.durchfuehrung) ? e.durchfuehrung : []).map((x) => ({ ...x, quelle: "Durchführung" })), ...(Array.isArray(e.ln) ? e.ln : []).map((x) => ({ ...x, quelle: "LN" }))]
      .filter((x) => x && zahl(x.am)).sort((a, b) => a.am - b.am);
    // une entrée « keine Eingabe » ne remplace jamais un état connu : l'absence de saisie n'est pas un fait
    let aktuell = null;
    for (const x of ein) {
      const z = norm(x.zustand);
      if (z === "keine_eingabe") continue;
      if (aktuell && aktuell.zustand !== z) korrekturen.push({ id: txt(e.id), von: aktuell.zustand, nach: z, am: x.am, quelle: x.quelle, stunden: h });
      aktuell = { zustand: z };
    }
    const z = aktuell ? aktuell.zustand : "keine_eingabe"; aktuellListe.push({ stunden: h, zustand: z === FEST ? FEST : z === "keine_eingabe" ? "nicht_erfasst" : "offen" });
    if (z === FEST) { stunden += h; faelle += 1; } else if (z === "keine_eingabe") keineEingabe += 1; else offen += 1;
  }
  const zeilen = korrekturen.map((k) => `Korrektur am ${datumTT(k.am)} (${k.quelle}): zuvor „${WORT[k.von]}“, jetzt „${WORT[k.nach]}“ (${de(k.stunden)} Std.)`);
  const n = korrekturen.length;
  const text = `${de(stunden)} Std. endgültig verloren (${faelle} ${faelle === 1 ? "Fall" : "Fälle"}) · ${offen} offen, nicht als Verlust gezählt · ${keineEingabe} ohne Eingabe, kein Verlust · ${n} ${n === 1 ? "Korrektur" : "Korrekturen"} erhalten`;
  return { aktuell: aktuellListe, stunden: Math.round(stunden * 10) / 10, faelle, offen, keineEingabe, korrekturen, zeilen, text };
}

/**
 * Pour tafelWelt.js : `quelle.verlustEinheiten` lues ? Alors la ligne « verlust » ; sinon null (la ligne d'avant, « nicht gelesen »).
 * Pose les unités courantes dans `eingabe.einheiten` ; renvoie la fonction qui réécrit la ligne.
 */
export function verlustKorrekturZeilen(quelle, eingabe) {
  if (!quelle || !Array.isArray(quelle.verlustEinheiten)) return null;
  const vk = verlustKorrektur(quelle.verlustEinheiten);
  eingabe.einheiten = vk.aktuell;
  return (z) => ({ ...z, zaehler: `${String(vk.stunden).replace(".", ",")} Std.`, satz: vk.text, grenze: vk.zeilen.length ? `${z.grenze} · ${vk.zeilen.join(" · ")}` : z.grenze, korrekturen: vk.korrekturen });
}
