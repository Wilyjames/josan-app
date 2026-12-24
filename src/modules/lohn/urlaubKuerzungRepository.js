// ============================================================
//  13.11.2026 · B5 — les portes d'écriture de la décision du Lohnmanager
//  (logique pure : ./urlaubKuerzung.js). Trois gardes, dans cet ordre :
//  la clé `lohn:urlaub_kuerzung_entscheidung` (AUS = refus), le droit
//  `lohn.urlaubkuerzung_entscheiden`, le mois ouvert. Le serveur juge les deux
//  dernières à nouveau (migration B5). Un refus s'écrit (`zugriff_verweigert`).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, zugriffVerweigert } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";   // P36 N1 : la cloche au Mitarbeiter
import { tt } from "../../i18n.js";
import { URLAUB_KUERZUNG_KEY, urlaubKuerzungEntscheidungAn, darfKuerzungEntscheiden, kuerzungEintragen, kuerzungZuruecknehmen, kuerzungSchluessel } from "./urlaubKuerzung.js";

export const URLAUB_KUERZUNG_QK = ["lohn", "urlaubkuerzung"];

async function gardes({ drole, monat, porte }) {
  if (!urlaubKuerzungEntscheidungAn()) throw new Error("Diese Entscheidung ist ausgeschaltet.");
  if (!darfKuerzungEntscheiden(drole)) {
    const grund = "Nur das Lohnbüro entscheidet über eine Kürzung des Urlaubsanspruchs.";
    try { await zugriffVerweigert({ domaene: "lohn", porte, rolle: drole || null, grund }); } catch { /* le refus ne dépend pas de la trace */ }
    throw new Error(grund);
  }
  if (clean(monat)) {
    const { abschlussRepository } = await import("../abschluss/repository.js");   // dynamique : aucun import statique lohn ↔ abschluss de plus
    if (await abschlussRepository.istGeschlossen(monat)) throw zuFehler(`Der Monat ${monat} ist geschlossen.`);
  }
}

const neuLaden = () => { try { queryClient.invalidateQueries({ queryKey: URLAUB_KUERZUNG_QK }); } catch { /* hors React */ } };

const _roh = {
  async liste() { const s = await sGet(URLAUB_KUERZUNG_KEY, {}); return s && typeof s === "object" && !Array.isArray(s) ? s : {}; },

  /** { maId, name, jahr, monat, vorschlag, entscheidung: "anwenden"|"nicht", tage, grund, anspruch, drole, akteur } */
  async entscheiden(a) {
    await gardes({ drole: a.drole, monat: a.monat, porte: "urlaubkuerzung_entscheiden" });
    const s = await _roh.liste();
    const n = kuerzungEintragen(s, { ...a, von: a.akteur || a.drole });
    await sSet(URLAUB_KUERZUNG_KEY, n);
    const neu = n[kuerzungSchluessel(a.maId, a.jahr)];
    logEreignis({ domaene: "lohn", aktion: "urlaubkuerzung_entschieden", ref: { mitarbeiter: neu.name },
      details: { maId: neu.maId, jahr: neu.jahr, monat: neu.monat, entscheidung: neu.entscheidung, tage: neu.tage, vorschlag: neu.vorschlag, grund: neu.grund },
      nachher: JSON.stringify({ entscheidung: neu.entscheidung, tage: neu.tage }) }).catch(() => {});
    // P36 N1 (14.11) : le Mitarbeiter apprend la décision. Sous la clé P36 seulement (gardes() refuse AUS) ;
    // la cloche ne défait pas une décision déjà écrite. Clé = la décision (maId|jahr + am) : une reprise puis une nouvelle décision sonnent à nouveau.
    const glockeMa = clean(a.maId);   // garde (4 yeux paiea39-r) : kuerzungEintragen fait String(maId), « undefined » serait vrai — on lit l'entrée
    if (glockeMa) try {
      await notificationsRepository.sende({ an: "ma:" + glockeMa, typ: "urlaub_kuerzung", prioritaet: "info",
        id: `urlaubkuerzung:${kuerzungSchluessel(glockeMa, neu.jahr)}:${neu.am}`, titel: tt("Urlaubsanspruch"),
        text: neu.entscheidung === "anwenden" ? `${neu.jahr}: ${tt("um")} ${neu.tage} ${tt("Tag(e) gekürzt")}` : `${neu.jahr}: ${tt("keine Kürzung")}`,
        ziel: { tab: "stunden" } });
    } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    neuLaden();
    return neu;
  },

  /** { maId, jahr, monat, grund, drole, akteur } — tant que le mois est ouvert. */
  async zuruecknehmen(a) {
    await gardes({ drole: a.drole, monat: a.monat, porte: "urlaubkuerzung_zuruecknehmen" });
    const s = await _roh.liste();
    const n = kuerzungZuruecknehmen(s, { ...a, von: a.akteur || a.drole });
    await sSet(URLAUB_KUERZUNG_KEY, n);
    const alt = n[kuerzungSchluessel(a.maId, a.jahr)];
    logEreignis({ domaene: "lohn", aktion: "urlaubkuerzung_zurueckgenommen", ref: { mitarbeiter: alt.name },
      details: { maId: alt.maId, jahr: alt.jahr, monat: a.monat, grund: clean(a.grund) },
      vorher: JSON.stringify({ entscheidung: alt.entscheidung, tage: alt.tage }), nachher: JSON.stringify({ status: "zurueckgenommen" }) }).catch(() => {});
    // 24.12 : la personne a appris la décision, elle apprend aussi sa reprise. Une clé par reprise.
    if (clean(a.maId)) try {
      await notificationsRepository.sende({ an: "ma:" + clean(a.maId), typ: "urlaub_kuerzung", prioritaet: "info",
        id: `urlaubkuerzung-zurueck:${kuerzungSchluessel(clean(a.maId), alt.jahr)}:${alt.zurueck.am}`, titel: tt("Urlaubsanspruch"),
        text: alt.entscheidung === "anwenden" ? `${alt.jahr}: ${tt("Kürzung zurückgenommen")} (${alt.tage} ${tt("Tag(e)")})` : `${alt.jahr}: ${tt("Die Entscheidung „keine Kürzung“ wurde zurückgenommen")}`,
        ziel: { tab: "stunden" } });
    } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    neuLaden();
    return alt;
  },
};

// Écritures SÉRIALISÉES sur la clé (comme lohn/repository.js) ; le domaine d'écriture `lohn`
// est déclaré ici, là où la matrice du code le lit (_matrix-aus-dem-code.js ①) — c'est le même
// que la schreibmatrix de la migration 20261113433060. Les gardes ci-dessus restent les juges.
export const urlaubKuerzungRepository = seriellesRepository(URLAUB_KUERZUNG_KEY, _roh, { nurLesen: ["liste"], wache: torWache("lohn") });
