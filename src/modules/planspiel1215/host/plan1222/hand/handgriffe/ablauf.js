// ============================================================
//  PLAN 1222 · HAND — EINEN VORGANG WEITERGEBEN : les deux gestes existants de l'app (ablaufGesten).
//   · der Schritt « wartet »  → leitungWeitergeben : la Leitung le donne à la fonction suivante ;
//   · der Schritt ist « offen » und gehört mir → weitergeben : je le déclare erledigt et il part à la suivante.
//  Den wartenden Schritt gibt heute nur die Leitung weiter (Entscheidungen & Abläufe) : même droit ici, jugé avant le Ja et relu avant d'agir,
//  car la chaîne elle-même ne juge que le domaine. Pour ma tâche, l'app juge ; un refus revient en clair. Jamais un Schritt de la paie.
// ============================================================
import { ART } from "../_vertrag.js";
import { txt, HandNein, neinWenn } from "../form.js";
import { darfWeitergeben } from "../ablaufRecht.js";

const LOHN = /lohn/i, NUR_LEITUNG = "Diesen Schritt gibt nur die Geschäftsführung weiter.";
export const weitergeben = {
  art: ART.weitergeben, titel: "Vorgang weitergeben", bereich: null, neu: [["koordination"], ["ablauf"], ["netz"]],
  async lesen(w, p) {
    const r = await (await p.ablauf()).liste();
    if (!r || r.fehler || !Array.isArray(r.ketten)) return null;
    const k = r.ketten.find((x) => x && x.kette && x.kette.id === w.ketteId);
    if (!k) return { name: "" };
    const lage = k.lage || [], z = lage.find((x) => Number(x.nr) === Number(w.nr)), n = z && z.stand === "wartet" ? z : lage.find((x) => Number(x.nr) === Number(w.nr) + 1);
    return { name: txt(((k.kette.kontext || {}).folge || {}).modell && k.kette.kontext.folge.modell.name) || "Vorgang", zu: k.kette.abgebrochen ? "ja" : "", titel: z ? txt(z.titel) : "", stand: z ? txt(z.stand) : "",
      an: n ? txt(n.funktion_name) || txt(n.funktion_id) : "", leitung: darfWeitergeben(p.wer().drole) ? "ja" : "", aufgabeId: z && z.aufgabe ? txt(z.aufgabe.id) : "", lohn: [z, n].some((x) => x && LOHN.test(`${txt(x.funktion_id)} ${txt(x.funktion_name)}`)) ? "ja" : "" };
  },
  pruefen(w, l) {
    if (!l.name) return "Diesen Vorgang gibt es nicht mehr.";
    if (l.zu) return "Dieser Vorgang wurde abgebrochen.";
    if (!l.titel) return "Diesen Schritt gibt es in dem Vorgang nicht.";
    if (l.lohn) return { schirm: "Schritte der Lohnabrechnung werden hier nicht bewegt." };
    if (l.stand === "erledigt") return "Dieser Schritt ist schon erledigt.";
    if (l.stand !== "wartet" && l.stand !== "offen") return "Dieser Schritt ist noch nicht dran.";
    if (l.stand === "wartet" && !l.leitung) return { ohneRecht: NUR_LEITUNG };
    return l.stand === "offen" && !l.aufgabeId ? "Zu diesem Schritt gibt es keine Aufgabe." : "";
  },
  satz: (w, l) => (!l || !l.titel ? "Der Vorgang geht einen Schritt weiter." : l.stand === "wartet" ? `« ${l.name} »: der Schritt « ${l.titel} » geht an ${l.an || "die nächste Stelle"}.`
    : `« ${l.name} »: der Schritt « ${l.titel} » ist erledigt${l.an ? ` und geht weiter an ${l.an}` : ". Danach kommt kein Schritt mehr"}.`),
  betroffen: (w, l) => [l && l.an],
  zurueck: { moeglich: false, satz: "Nicht rückgängig: die nächste Stelle hat die Aufgabe dann schon." },
  async tun(w, l, p) {
    const a = await p.ablauf(), ich = await a.ich();
    const r = neinWenn(l.stand === "wartet" ? await a.leitungWeitergeben({ ketteId: w.ketteId, nr: Number(w.nr), ich }) : await a.weitergeben({ aufgabeId: l.aufgabeId, ich, heute: p.heute(), mitWeitergabe: true }));
    if (!r || r.fehler) throw new HandNein(typeof (r && r.fehler) === "string" ? r.fehler : txt(r && r.fehler && r.fehler.text));
    if (r.art && r.art !== "erledigt") throw new HandNein("Der Schritt wurde nicht weitergegeben.");
    if (r.wartetAufTeile) return { teil: true, hinweis: "Dein Teil ist erledigt. Der Schritt geht weiter, wenn die anderen Teile fertig sind." };
    return { hinweis: r.eingetragen === false ? "Weitergegeben. Im Vorgang selbst trägt die Geschäftsführung es noch ein." : "" };
  },
  ziel: () => ({ view: "tagesberichte_team" }), zielName: "Entscheidungen & Abläufe",
};
