// ============================================================
//  n°344 — LE MOT `hoch` NE PORTAIT AUCUN DEVOIR.
//
//  Wortlaut 173 (réponse de le propriétaire à Q13, branche (a), 27.08.2026) :
//  « partout où la cloche et ses suites jugent une priorité, `hoch` est
//  entendu comme `wichtig` — le devoir de traitement (`istOffen`), le
//  classement (`hoch` se range comme `wichtig`, plus jamais après `info`),
//  et l'urgence du push (celle d'un `wichtig`, pas `low`), côté client ET
//  côté serveur (push-dispatch). »
//
//  ROUGE-AVANT MESURÉ À L'ÉCRAN le 27.08 sur `index-YOTPyCnD.js`, cloche
//  de l'Administrator, période « Alle » : CINQ « Dokument ABGELAUFEN »
//  NON LUS rangés dans « Infos », tous porteurs de la classe `erledigt`
//  (donc `istOffen` = false), pendant que six « Dokument läuft ab » —
//  écrits `wichtig` PAR LA MÊME LIGNE DE CODE — formaient un groupe dans
//  « Zu erledigen ». Le plus grave ne demandait rien à personne.
//
//  DEUX ÉTAGES.
//  UNIT  ①..⑥ — la règle du module par sa surface exportée.
//  KETTE ⑦..⑫ — les VRAIS modules voisins, dans les deux sens :
//    AMONT  verwaltung/logic.js et fuhrpark/logic.js (les faits qui
//           produisent un `hoch`) → notifications/logic.js ;
//    AVAL   notifications/logic.js → l'écran (NotificationCenter),
//           → le push client, → son MIROIR serveur (push-dispatch), et
//           → la porte de la table (notify), qui rangeait `hoch` en
//             `info` avant même que push-dispatch le voie.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

import {
  prioNorm, istOffen, gruppiere, vergleicheZuErledigen, PRIO_RANG,
  zaehleUngelesen, aktionenFuer,
} from "../logic.js";
import { pushUrgency } from "../push.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NotificationCenter from "../components/NotificationCenter.jsx";

// --- vrais modules voisins (AMONT) ---
import { laeuftAbListe, dokumentStatus } from "../../verwaltung/logic.js";
import { tuevMeldungStufen, TUEV_STUFEN } from "../../fuhrpark/logic.js";

/** Chemin RELATIF À CE FICHIER (le banc lit les sources qu'il juge, comme
 *  le n°313 : `process.cwd()` dépendrait du répertoire de lancement). */
const RACINE = "../../../../";
const src = (p) => readFileSync(new URL(RACINE + p, import.meta.url), "utf8");

/** Les six mots que l'application écrit réellement dans `prioritaet`. */
const MOTS = ["kritisch", "wichtig", "hoch", "normal", "info", "warnung"];

const notif = (o) => ({ id: "n344-" + Math.random().toString(36).slice(2, 7),
  typ: "dokument_ablauf", titel: "t", created_at: "2026-08-27T08:00:00.000Z", ...o });

// ============================================================
//  UNIT
// ============================================================
describe("n°344 UNIT — `hoch` est entendu comme `wichtig`, et rien d'autre ne bouge", () => {
  it("① prioNorm ne traduit QUE `hoch` — les cinq autres mots ressortent intacts", () => {
    expect(prioNorm("hoch")).toBe("wichtig");
    for (const m of MOTS.filter((x) => x !== "hoch")) expect(prioNorm(m)).toBe(m);
    expect(prioNorm(undefined)).toBe(undefined);
  });

  it("② istOffen — un `hoch` NON LU est un devoir (c'est le cas mesuré à l'écran)", () => {
    expect(istOffen(notif({ prioritaet: "hoch" }))).toBe(true);
    expect(istOffen(notif({ prioritaet: "hoch", gelesen_am: "2026-08-27T09:00:00.000Z" }))).toBe(false);
  });

  it("② bis — lire suffit : un `hoch` n'exige PAS l'accusé réservé au `kritisch`", () => {
    const lu = notif({ prioritaet: "hoch", gelesen_am: "2026-08-27T09:00:00.000Z" });
    expect(istOffen(lu)).toBe(false);                       // pas d'accusé exigé
    expect(istOffen(notif({ prioritaet: "kritisch", gelesen_am: "2026-08-27T09:00:00.000Z" })))
      .toBe(true);                                          // le kritisch, lui, l'exige toujours
  });

  it("③ classement — `hoch` se range AVEC `wichtig`, donc AVANT `info`", () => {
    const h = notif({ prioritaet: "hoch", created_at: "2026-08-27T08:00:00.000Z" });
    const i = notif({ prioritaet: "info", created_at: "2026-08-27T09:00:00.000Z" });
    expect(vergleicheZuErledigen(h, i)).toBeLessThan(0);
    expect(vergleicheZuErledigen(i, h)).toBeGreaterThan(0);
    const k = notif({ prioritaet: "kritisch", created_at: "2026-08-27T08:00:00.000Z" });
    expect(vergleicheZuErledigen(k, h)).toBeLessThan(0);   // le kritisch garde son rang de tête
    expect(PRIO_RANG.hoch).toBe(undefined);                // la table d'affichage garde ses 3 mots
  });

  it("③ bis — `warnung` n'est PAS décidé ici : il reste APRÈS `info` (Wortlaut 173)", () => {
    const w = notif({ prioritaet: "warnung", created_at: "2026-08-27T09:00:00.000Z" });
    const i = notif({ prioritaet: "info", created_at: "2026-08-27T09:00:00.000Z" });
    expect(vergleicheZuErledigen(i, w)).toBeLessThan(0);
    expect(istOffen(w)).toBe(false);
  });

  it("④ gruppiere — le `hoch` non lu entre dans « Zu erledigen », le `normal` reste en Infos", () => {
    const h = notif({ prioritaet: "hoch", titel: "Dokument ABGELAUFEN" });
    const n = notif({ prioritaet: "normal", titel: "TÜV-Termin planen" });
    const { zuErledigen, infos } = gruppiere([h, n]);
    expect(zuErledigen.map((x) => x.titel)).toEqual(["Dokument ABGELAUFEN"]);
    expect(infos.map((x) => x.titel)).toEqual(["TÜV-Termin planen"]);
  });

  it("⑤ pushUrgency — `hoch` reçoit l'urgence d'un `wichtig`, jamais `low`", () => {
    expect(pushUrgency("hoch")).toBe("normal");
    expect(pushUrgency("kritisch")).toBe("high");
    expect(pushUrgency("wichtig")).toBe("normal");
    for (const m of ["info", "normal", "warnung"]) expect(pushUrgency(m)).toBe("low");
    expect(pushUrgency(undefined)).toBe("low");
  });

  it("⑥ le badge NE BOUGE PAS — il compte les non-lus, il ne juge aucune priorité", () => {
    const liste = [
      notif({ prioritaet: "hoch" }),
      notif({ prioritaet: "info" }),
      notif({ prioritaet: "wichtig", gelesen_am: "2026-08-27T09:00:00.000Z" }),
      notif({ prioritaet: "kritisch", gelesen_am: "2026-08-27T09:00:00.000Z" }),
    ];
    expect(zaehleUngelesen(liste)).toBe(3);  // 2 non-lus + le kritisch sans accusé
    expect(src("src/modules/notifications/logic.js"))
      .toMatch(/export function zaehleUngelesen[\s\S]{0,220}?prioritaet === "kritisch"/);
  });
});

// ============================================================
//  KETTE — AMONT : les faits qui produisent un `hoch`
// ============================================================
describe("n°344 KETTE AMONT — verwaltung et fuhrpark écrivent `hoch`, la cloche l'entend", () => {
  it("⑦ verwaltung : un document EXPIRÉ est bien `abgelaufen`, et c'est ce cas-là qui s'écrit `hoch`", () => {
    const now = new Date("2026-08-27T10:00:00.000Z");
    const typen = [{ id: "typ-baz", name: "Bahnarzt-Untersuchung", warnungTage: [30, 7] }];
    const ma = [{ id: "ma-b", name: "P-N344-MA" }];
    const dok = [
      { id: "d-weg", mitarbeiterId: "ma-b", typId: "typ-baz", ablaufAm: "2026-06-30" }, // périmé
    ];
    const liste = laeuftAbListe(dok, typen, ma, now);
    expect(liste).toHaveLength(1);
    expect(liste[0].status).toBe("abgelaufen");
    expect(dokumentStatus("2026-09-10", [30, 7], now)).toBe("laeuft_ab"); // le cadet

    // le producteur — VerwaltungBereich l.74-77 — donne `hoch` au périmé et
    // `wichtig` à celui qui va expirer, sur la MÊME ligne de code.
    // 03.09 (17 h 30) : le producteur vit au magasin (dokumentAblaufMelden, R07 ⑥).
    const prod = src("src/modules/verwaltung/repository.js");
    expect(prod).toMatch(/const weg = d\.status === "abgelaufen"/);
    expect(prod).toMatch(/prioritaet: weg \? "hoch" : "wichtig"/);

    // et la cloche, elle, ne fait plus de différence de DEVOIR entre les deux.
    const { zuErledigen, infos } = gruppiere([
      notif({ prioritaet: "hoch", titel: "Dokument ABGELAUFEN" }),
      notif({ prioritaet: "wichtig", titel: "Dokument läuft ab" }),
    ]);
    expect(zuErledigen).toHaveLength(2);
    expect(infos).toHaveLength(0);
  });

  it("⑧ fuhrpark : une TÜV à 25 jours franchit DEUX étages — et ils ne finissent plus au même endroit", () => {
    const now = new Date("2026-08-27T10:00:00.000Z");
    const fz = { id: "fz-n344", kennzeichen: "P-N344-FZ", tuevBis: "2026-09-21" }; // ~25 j
    const stufen = tuevMeldungStufen(fz, now).map((s) => s.stufe);
    expect(TUEV_STUFEN).toEqual([60, 30, 7]);
    expect(stufen).toEqual([60, 30]);

    // le producteur — FuhrparkWaechter l.42 — nomme les trois barreaux.
    // 02.09.2026, agents : le tick fuhrpark (R12 — un TÜV EXPIRÉ franchissait
    // les trois étages sans plancher) a préfixé le premier barreau d'un
    // `abgelaufen ||` : périmé = kritisch, quel que soit l'étage. Les trois
    // barreaux que ce garde surveille, eux, n'ont pas bougé.
    const w = src("src/modules/fuhrpark/components/FuhrparkWaechter.jsx");
    expect(w).toMatch(/prioritaet: (?:abgelaufen \|\| )?stufe <= 7 \? "kritisch" : stufe <= 30 \? "hoch" : "normal"/);

    const prioVon = (stufe) => (stufe <= 7 ? "kritisch" : stufe <= 30 ? "hoch" : "normal");
    const { zuErledigen, infos } = gruppiere(
      stufen.map((s) => notif({ prioritaet: prioVon(s), titel: "TÜV-Stufe " + s })));
    expect(zuErledigen.map((x) => x.titel)).toEqual(["TÜV-Stufe 30"]);
    expect(infos.map((x) => x.titel)).toEqual(["TÜV-Stufe 60"]);
  });

  it("⑧ bis — à 5 jours, les TROIS barreaux sont distincts (60 rien · 30 à traiter · 7 critique)", () => {
    const now = new Date("2026-08-27T10:00:00.000Z");
    const stufen = tuevMeldungStufen({ id: "f", tuevBis: "2026-09-01" }, now).map((s) => s.stufe);
    expect(stufen).toEqual([60, 30, 7]);
    const prioVon = (s) => (s <= 7 ? "kritisch" : s <= 30 ? "hoch" : "normal");
    const g = gruppiere(stufen.map((s) => notif({ prioritaet: prioVon(s), titel: "S" + s })));
    expect(g.zuErledigen.map((x) => x.titel)).toEqual(["S7", "S30"]); // kritisch en tête
    expect(g.infos.map((x) => x.titel)).toEqual(["S60"]);
  });
});

// ============================================================
//  KETTE — AVAL : ce que les consommateurs en font
// ============================================================
describe("n°344 KETTE AVAL — écran, push client, miroir serveur, porte de la table", () => {
  it("⑨ l'écran : la section ET la classe `erledigt` sortent toutes deux de ce module", () => {
    const nc = src("src/modules/notifications/components/NotificationCenter.jsx");
    expect(nc).toMatch(/const offen = istOffen\(n\)/);
    // P047-F4 (11.11.2026, réécrit avec l'accord de M2) : la classe `erledigt` sort TOUJOURS de ce module
    // (`istOffen`), mais une `info` jamais lue n'est plus estompée — elle n'est pas « offen » (elle ne bloque
    // rien) sans être close pour autant. L'épingle de texte suit l'expression nouvelle ; l'épingle de
    // COMPORTEMENT (plus bas, ⑨bis) juge les deux cas à l'écran rendu : plus forte que l'ancienne.
    expect(nc).toMatch(/const gedimmt = !offen && \(prioKlasse\(n\.prioritaet\) !== "info" \|\| !!n\.gelesen_am\)/);
    expect(nc).toMatch(/nc-item p-" \+ prioKlasse\(n\.prioritaet\) \+ \(gedimmt \? " erledigt" : ""\)/);
    // QCM 30.10.2026 · E3 (« Archiver les infos après 30 jours ») — l'écran
    // prend maintenant un TROISIÈME abschnitt, et il le prend chez
    // `gruppiereMitArchiv` (alter.js). La clause de ce banc ne bouge pas d'un
    // mot pour autant : la section ne se calcule toujours PAS à l'écran, et
    // l'autorité reste CE module — `gruppiereMitArchiv` appelle `gruppiere`
    // d'ici, elle ne la recopie pas. On le vérifie, au lieu de le supposer.
    expect(nc).toMatch(/const \{ zuErledigen, infos, archiv \} = gruppiereMitArchiv\(gefiltert, now\)/);
    const alt = src("src/modules/notifications/alter.js");
    expect(alt).toMatch(/import \{ gruppiere \} from "\.\/logic\.js"/);
    expect(alt).toMatch(/const \{ zuErledigen, infos \} = gruppiere\(rest\)/);
    // donc, pour le cas mesuré à l'écran : plus de `erledigt` sur un hoch non lu.
    const h = notif({ prioritaet: "hoch", titel: "Dokument ABGELAUFEN" });
    expect(istOffen(h)).toBe(true);
    // et les gestes proposés ne changent PAS (ils lisaient déjà `!gelesen_am`).
    expect(aktionenFuer(h, { now: new Date("2026-08-27T10:00:00.000Z") })
      .some((a) => a.kind === "snooze")).toBe(true);
  });

  it("⑨bis l'écran rendu : estompé = clos OU info lue ; une info NON lue et un hoch non lu ne sont PAS estompés", () => {
    const klassen = (n) => {
      const html = renderToStaticMarkup(createElement(NotificationCenter, { list: [n], laedt: false, onOeffnen: () => {},
        onAktion: () => {}, onAlleGelesen: () => {}, onClose: () => {}, toast: () => {} }));
      const m = /<div[^>]*class="(nc-item[^"]*)"/.exec(html);
      expect(m, "la ligne est rendue").not.toBeNull();
      return m[1].split(/\s+/);
    };
    const jetzt = Date.now(), vor = (ms) => new Date(jetzt - ms).toISOString();
    const basis = { kategorie: "baustelle", titel: "Hinweis", text: "erfunden", erstellt_am: vor(60000) };
    expect(klassen({ ...basis, id: "n344-i1", prioritaet: "info" })).not.toContain("erledigt");
    expect(klassen({ ...basis, id: "n344-i2", prioritaet: "info", gelesen_am: vor(30000) })).toContain("erledigt");
    expect(klassen({ ...basis, id: "n344-h1", prioritaet: "hoch" })).not.toContain("erledigt");
    expect(klassen({ ...basis, id: "n344-h2", prioritaet: "hoch", gelesen_am: vor(30000) })).toContain("erledigt");
    expect(klassen({ ...basis, id: "n344-k1", prioritaet: "kritisch", gelesen_am: vor(30000) })).not.toContain("erledigt");
    expect(klassen({ ...basis, id: "n344-k2", prioritaet: "kritisch", bestaetigt_am: vor(20000) })).toContain("erledigt");
  });

  it("⑩ le miroir serveur de push-dispatch rend le MÊME mot que le client, sur les six", () => {
    const ts = src("supabase/functions/push-dispatch/index.ts");
    const m = ts.match(/export function pushUrgency\(([^)]*)\)\s*:[^{]*\{([\s\S]*?)\n\}/);
    expect(m, "pushUrgency introuvable dans le miroir serveur").toBeTruthy();
    const nomArg = m[1].split(":")[0].trim();
    const corps = m[2].replace(/prioNorm\(/g, "__prioNorm(");
    const serveur = new Function("__prioNorm", nomArg, corps).bind(null, prioNorm);
    for (const mot of MOTS) expect(serveur(mot), "mot: " + mot).toBe(pushUrgency(mot));
    expect(serveur("hoch")).toBe("normal");
    // et le miroir porte bien sa propre traduction, pas seulement l'injectée.
    expect(ts).toMatch(/prioritaet === "hoch" \? "wichtig" : prioritaet/);
  });

  it("⑪ la porte de la table (notify) traduit AVANT sa liste blanche — sinon `hoch` devient `info`", () => {
    const ts = src("supabase/functions/notify/index.ts");
    expect(ts).toMatch(/const prioNorm = \(p: string\) => \(p === "hoch" \? "wichtig" : p\)/);
    expect(ts).toMatch(/PRIOS\.includes\(prioNorm\(clean\(b\?\.prioritaet\)\)\)/);
    expect(ts).toMatch(/\? prioNorm\(clean\(b\?\.prioritaet\)\) : "info"/);

    // la règle jouée : les trois mots de l'enum passent, `hoch` devient
    // `wichtig`, et un mot inconnu retombe sur `info` comme avant.
    const PRIOS = ["info", "wichtig", "kritisch"];
    const porte = (p) => (PRIOS.includes(prioNorm(p)) ? prioNorm(p) : "info");
    expect(porte("hoch")).toBe("wichtig");
    expect(porte("kritisch")).toBe("kritisch");
    expect(porte("wichtig")).toBe("wichtig");
    expect(porte("normal")).toBe("info");
    expect(porte("warnung")).toBe("info");
  });

  it("⑫ la reprise du KV (backfill) traduit elle aussi — 2ᵉ porte de la même famille", () => {
    const ts = src("supabase/functions/backfill/index.ts");
    expect(ts).toMatch(/clean\(n\.prioritaet\) === "hoch" \? "wichtig" : n\.prioritaet/);
  });
});
