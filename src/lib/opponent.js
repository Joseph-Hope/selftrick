// The computer player. It runs beside the page, so that the page never freezes while it thinks.
import { aiMove } from "js-chess-engine";

onmessage = ({ data }) => {
  const [[from, to]] = Object.entries(aiMove(data.fen, data.level));
  postMessage({ id: data.id, from: from.toLowerCase(), to: to.toLowerCase(), promotion: "q" });
};
