/* v148.37 — Diva Bot saluta all'avvio con una frase motivazionale.
   La frase del giorno e' una DIVA_QUOTES (quelle vere di Barbell Diva):
   la bolla della Diva flottante parte con lei e la lascia al primo
   movimento (cambio schermata o apertura del pannello). */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const main = fs.readFileSync("src/app-main.js", "utf8");

test("la bolla di Diva Bot parte con la frase del giorno", () => {
  assert.match(main, /if \(state\.ui\?\.divaStartupQuote\) return state\.ui\.divaStartupQuote;/, "la bolla non usa la frase di avvio");
  assert.match(main, /state\.ui\.divaStartupQuote = state\.ui\.divaBotBubbles !== false \? OPENING_QUOTE : null;/, "manca l'avvio della frase");
  assert.match(main, /const OPENING_QUOTE = DIVA_QUOTES\[Math\.floor\(Math\.random\(\) \* DIVA_QUOTES\.length\)\];/, "la frase non e' piu' random");
});

test("la frase di avvio lascia il posto al primo movimento", () => {
  assert.match(main, /if \(state\.ui\) state\.ui\.divaStartupQuote = null;\s*\n\s*activeScreen = screen;/, "il cambio schermata non spegne la frase");
  assert.match(main, /divaJustDragged\)return;state\.ui=state\.ui\|\|\{\};state\.ui\.divaStartupQuote=null;/, "aprire il pannello non spegne la frase");
});

test("le frasi restano quelle vere di Barbell Diva", () => {
  const m = main.match(/const DIVA_QUOTES = \[([\s\S]*?)\];/);
  assert.ok(m, "DIVA_QUOTES sparita");
  const n = (m[1].match(/"/g) || []).length / 2;
  assert.equal(n, 20, "il numero delle frasi e' cambiato");
});
