// nuit 1121 · M8.ma — montage dans Chromium (vite local, _browser.js de mod-rev-ma-design-1111) du VRAI TeamFil, magasin en
// mémoire (setDemo) : aucun réseau. Pas un banc : teamfil-anhang-doppeltipp.test.js le pilote. Données inventées.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { setDemo, sGet } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { FILEINDEX_KEY, fileindexIds } from "../../lib/fileindex.js";
import TeamFil from "../../modules/maTeamB1/TeamFil.jsx";

setDemo(true);
let root = null;
/** Monte le fil `konvId` pour MA-13 ; `repo` ne porte que la quittance de lecture (muette). */
export function filZeigen(konvId) {
  let host = document.getElementById("nuit-teamfil");
  if (!host) { host = document.createElement("div"); host.id = "nuit-teamfil"; host.className = "maapp"; document.body.appendChild(host); }
  if (root) root.unmount();
  root = createRoot(host);
  root.render(createElement(QueryClientProvider, { client: queryClient },
    createElement(TeamFil, { aktiv: { konvId, art: "gruppe", schicht: { id: konvId, baustelle: "BS-01", team: [] } }, name: "MA-13", michId: "ma-13",
      repo: { alsGelesen: async () => true } })));
  return true;
}
/** Ce que le magasin a reçu : les pièces de l'index (file:*) et les bulles du fil à l'écran. */
export async function messen() {
  const ids = fileindexIds((await sGet(FILEINDEX_KEY, [])) || []);
  return { dateien: ids.length, nachrichten: document.querySelectorAll('[data-anker^="ma-team-b1.nachricht."]').length,
    anhaenge: document.querySelectorAll('[data-anker^="ma-team-b1.nachricht."] .mx-fatt').length };
}
