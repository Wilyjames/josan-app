// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LE SAKRA-KANAL VU PAR LE MA (CH-05, LN-01).
//  Modèle pur, posé sur kanalSichtFuerLeser (ln/kanal.js) : ce lecteur ne voit que les
//  messages du canal, ceux qui le visent et les siens ; épinglé et non-lus sur la même liste.
//  Aucune horloge lue ici (« jetzt » vient de l'écran), aucune écriture.
// ============================================================
import { kanalSichtFuerLeser, KANAL_ROLLEN } from "../ln/kanal.js";
import { tagPille, uhrzeit } from "./maGruppeAnsicht.js"; import { fadenAnhangVon } from "../chat/teamAnhang1225.js";

// P106 (14.11., repris le 23.12.2026) : la même phrase que l'ancien écran (chat/maKanaele/kanaele.js) et que celui du LN — Sakras ET
// BÜPs, et la direction écrit aussi. « Du bist Sakra … » est ajouté plus bas, avec la Baustelle.
export const SAKRA_HINWEIS = "Sakra-Kanal: der gemeinsame Kanal des LN-Managements mit allen, die einen Leistungsnachweis tragen — Sakras und BÜPs. "
  + "Geschäftsführung, Administrator und Teamleitung sind Mitglieder und schreiben hier ebenfalls.";

/** Le libellé du rôle de l'auteur ; « Sakra » pour un Sakra, rien si inconnu. */
export const rolleLabel = (r) => (r === "sakra" ? "Sakra" : ((KANAL_ROLLEN.find((x) => x.drole === r) || {}).label || ""));
/** La teinte du nom, en jetons MA (m1, C.rel-k4) : les Sakras en bleu d'info, la direction en or. */
export const senderFarbe = (r) => (r === "sakra" ? "var(--st-info)" : "var(--mx-gold-tief)");

export function maSakraAnsicht(store, { michId = null, michName = "", baustelle = null, jetzt = null } = {}) {
  const { nachrichten, gepinnt, bilanz } = kanalSichtFuerLeser(store, { michId, michName });
  let tagVorher = null; let vonVorher = null;
  const liste = nachrichten.map((m) => {
    const tag = jetzt ? tagPille(m.ts, jetzt) : "";
    const neuerTag = !!tag && tag !== tagVorher;
    if (tag) tagVorher = tag;
    const von = m.vonId || m.vonName;
    const erste = neuerTag || von !== vonVorher;
    vonVorher = von;
    // B1-r8 (css B1-m3, team.html wMsg : « const me=m.f===WME » → bulle « me » à droite, Sakra-Kanal compris) : un message
    // sans vonId (seed de démo seedeDemoSakraKanal, anciens messages) est le mien quand son auteur porte mon nom.
    const mein = m.vonId ? !!(michId && m.vonId === michId) : !!(michName && m.vonName === michName);
    const ref = m.schichtRef || m.baustelleRef;
    return {
      id: m.id, mein, erste, tag: neuerTag ? tag : null, zeit: uhrzeit(m.ts), am: m.ts || null,
      wer: mein ? "Du" : m.vonName, rolle: rolleLabel(m.vonRolle), farbe: senderFarbe(m.vonRolle),
      text: m.text, anhaenge: (Array.isArray(m.dateien) ? m.dateien : []).map(fadenAnhangVon).filter(Boolean), bezug: ref && ref.baustelle ? String(ref.baustelle) : null,
    };
  });
  return {
    name: "Sakra-Kanal", untertitel: "LN-Management und alle Sakras",
    pin: gepinnt[0] ? gepinnt[0].text : null,
    hinweis: SAKRA_HINWEIS + (baustelle ? ` Du bist Sakra auf ${baustelle} und für den Leistungsnachweis der Schicht verantwortlich.` : ""),
    ungelesen: bilanz.ungelesen, nachrichten: liste,
  };
}
