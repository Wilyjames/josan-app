// 13.11.2026 · HOTFIX Sakra-Kanal dans le Team bureau (voir sakraFaden.js) : la source de la ligne de la liste.
import { useEffect, useMemo } from "react";
import { useSakraKanal } from "../../ln/hooks.js";
import { sakraMichBuero } from "./sakraFaden.js";

/** Monté seulement quand le fil est permis : rend au Team le dernier état du canal pour la ligne de la liste. */
export default function SakraZeilenQuelle({ ich, onStand }) {
  const name = (ich && ich.name) || ""; const drole = (ich && ich.drole) || "";
  const mich = useMemo(() => sakraMichBuero({ name, drole }), [name, drole]);
  const k = useSakraKanal(null, mich);
  const ungelesen = k.bilanz ? k.bilanz.ungelesen : 0;
  useEffect(() => { onStand({ nachrichten: k.nachrichten, ungelesen, michId: k.michId }); }, [k.nachrichten, ungelesen, k.michId, onStand]);
  useEffect(() => () => onStand(null), [onStand]);
  return null;
}
