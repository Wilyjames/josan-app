// A2-TERRAIN · 23.12.2026 (ordre du Chef de 18:59) — « Als Abweichung festhalten » : la feuille « Abweichung erfassen » arrive déjà remplie, de l'app ou de la ville.
// Une boîte pour UNE feuille : la dernière demande gagne, et le registre la vide en l'ouvrant. Rien n'est écrit ici : l'écriture reste le bouton « Erfassen » de la feuille, avec ses droits.
import { isoTag, tagWort } from "../zwillingNeu/kern/zeit.js";
import { objektFuerAlle } from "./qmLeitwerk.js";
import { PHASEC_SCHIRME } from "../../lib/phasec.js";

const s = (x) => String(x ?? "").replace(/\s+/g, " ").trim(), glatt = (x) => s(x).toLowerCase();
/** La ville demande à sessionStorage si l'app sait lire son champ `qm` (QM-FORM.md, point 3). */
export const QM_AN_MARKE = "josan-planspiel-qm-an";
export const QM_REGISTER = "abweichungen";
let VORLAGE = null;

/** { titel, baustelle, tag, objekt, quelle } — des textes courts, rien d'autre. Sans titre : rien. Le nom d'un document médical n'entre jamais dans le registre, d'où que vienne la demande. */
export function vorlageLegen(v) {
  const x = v && typeof v === "object" ? v : {}, titel = s(x.titel).slice(0, 200);
  VORLAGE = titel ? { titel, baustelle: s(x.baustelle).slice(0, 200), tag: isoTag(x.tag), objekt: s(objektFuerAlle(s(x.objekt), s(x.regel))).slice(0, 200), quelle: s(x.quelle).slice(0, 80), regel: s(x.regel) } : null;
  return VORLAGE;
}
export const vorlageSehen = () => VORLAGE;
export const vorlageWeg = () => { VORLAGE = null; };

/** « Nachfassen » depuis la ville : le numéro du cas seulement. La QM-Übersicht le retrouve dans SA liste : ni destinataire ni texte ne viennent de la page. */
let NACHFASS = null;
export const nachfassLegen = (id) => (NACHFASS = s(id).slice(0, 220) || null);
export const nachfassSehen = () => NACHFASS;
export const nachfassWeg = () => { NACHFASS = null; };

/** « Wochenbericht erstellen » depuis la ville : un vœu, sans contenu. La QM-Übersicht fait le rapport avec SES nombres. */
let BERICHT = false;
export const berichtLegen = () => (BERICHT = true);
export const berichtSehen = () => BERICHT;
export const berichtWeg = () => { BERICHT = false; };

/** « Kontrolle jetzt machen » : { kasten: "<semaine>|<Kasten>", tag: 0–6, jetzt }, relu champ par champ ; sinon null. Le Bogen, le droit et l'écriture restent à l'écran « Kontrolle vorbereiten ». */
export function kontrolleZiel(k) {
  if (!k || typeof k.kasten !== "string" || !/^[^|]{3,40}\|\d{1,3}$/.test(k.kasten) || !Number.isInteger(k.tag) || k.tag < 0 || k.tag > 6) return null;
  return { schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: k.kasten, tag: k.tag, jetzt: k.jetzt === true };
}

/** Ce que la feuille montre au départ. La Herkunft reste à choisir quand le cas ne la dit pas : « Meldung eines Mitarbeiters » serait faux. La Baustelle n'est choisie que si la liste la connaît ; sinon la chose est écrite, jamais une Baustelle devinée. */
export function felderAus(v, baustellen = []) {
  if (!v) return { herkunft: "", zielArt: "baustelle", zielId: "", titel: "", beschreibung: "" };
  const b = v.baustelle && baustellen.find((x) => x && x.id && glatt(x.name || x.id) === glatt(v.baustelle)), sache = v.objekt || v.baustelle;
  return {
    herkunft: /^kontrolle_/.test(v.regel) ? "kontrolle" : v.regel === "audit_luecke" ? "audit" : "", zielArt: b || !sache ? "baustelle" : "sache", zielId: b ? b.id : sache || "", titel: v.titel,
    beschreibung: [v.tag ? `Tag: ${tagWort(v.tag)}.` : "", b && v.objekt ? `Betrifft: ${v.objekt}.` : "", v.quelle ? `Gesehen in: ${v.quelle}.` : ""].filter(Boolean).join(" "),
  };
}
