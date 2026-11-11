// BANC DU PARCOURS 047 (était .rouge, vert après correction) : une info NON LUE de la cloche est dessinée « erledigt » (estompée à 55 %, bouton « Öffnen » pâle) alors que le badge la compte — à verdir par la correction dans src/modules/notifications/components/NotificationCenter.jsx (l.240, classe de `Eintrag`)
// ============================================================
//  PARCOURS 047 (Verwaltung · cloche), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR (téléphone 390×844, compte p-rolle-verwaltung) : la
//  cloche porte « 1 ». Le panneau montre sous « INFOS 1 » une seule ligne,
//  « Baustellen-Hinweis », non lue (point doré), mais grisée comme une ligne
//  close : `.nc-item.erledigt { opacity: .55 }` (styles.js l.6737), bouton
//  « Öffnen » délavé. On croit l'avis déjà traité, le badge dit le contraire.
//
//  CAUSE : `Eintrag` pose `erledigt` dès que `istOffen(n)` est faux ; or
//  `istOffen` rend TOUJOURS faux pour une info (logic.js l.225-231 : « info
//  n'est jamais à traiter », décision gardée par logic.test.js l.31). « Pas à
//  traiter » n'est pas « traité » : une info non lue n'est pas erledigt.
//
//  CORRECTION PROPOSÉE (NotificationCenter.jsx l.240, une ligne pour une) :
//    className={"nc-item p-" + prioKlasse(n.prioritaet) + (offen || !n.gelesen_am ? "" : " erledigt")}
//  `istOffen` et la répartition « Zu erledigen / Infos » ne changent pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NotificationCenter from "../../modules/notifications/components/NotificationCenter.jsx";

const jetzt = new Date();
const info = (extra = {}) => ({
  id: "p047-info", kategorie: "baustelle", prioritaet: "info", titel: "Baustellen-Hinweis",
  text: "Zufahrt über Tor 3 (erfunden)", erstellt_am: new Date(jetzt.getTime() - 60000).toISOString(), ...extra,
});
const zeile = (n) => {
  const html = renderToStaticMarkup(<NotificationCenter list={[n]} laedt={false} onOeffnen={() => {}} onAktion={() => {}}
    onAlleGelesen={() => {}} onClose={() => {}} toast={() => {}} />);
  const m = /<div[^>]*class="(nc-item[^"]*)"/.exec(html);
  return m ? m[1].split(/\s+/) : null;
};

describe("P047-04 · la cloche ne dessine pas « erledigt » une info que personne n'a lue", () => {
  it("info non lue : la ligne est rendue, SANS la classe erledigt", () => {
    const k = zeile(info());
    expect(k, "la ligne de l'info est rendue").not.toBeNull();
    expect(k).not.toContain("erledigt");
  });
  it("info lue : la ligne reste estompée (comportement d'aujourd'hui gardé)", () => {
    const k = zeile(info({ gelesen_am: new Date(jetzt.getTime() - 30000).toISOString() }));
    expect(k).toContain("erledigt");
  });
});
