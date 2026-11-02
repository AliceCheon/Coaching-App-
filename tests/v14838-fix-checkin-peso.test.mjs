import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";

// --- v148.38 · FIX CHECK-IN/PESO, PERIMETRO LIMITATO ---
//
// Alice (aggiunta al prompt): molte voci con answers vuoto sono check-in che lei
// NON compilava; il bug "risposte perse" va DIMOSTRATO sui dati reali. Nel
// sandbox non ci sono dati reali (nessun backup JSON, nessun ESTRATTO-LOGBOOK),
// quindi il bug NON e' dimostrato e il fix e' LIMITATO a:
//   1. "Peso di oggi" (risposta weight del questionario) -> metrics.weight
//      (prima: zero scrittori nel file; unica occorrenza: la lettura che timbra
//      il peso delle sedute salvate, saveSession);
//   2. data esplicita della voce (date = todayInput(), accanto a createdAt ISO);
//   3. backupSummary conta il nome canonico questionnaireHistory (drift dei nomi).
// NON e' incluso il re-lettura delle risposte dal DOM: la voce nasce da
// clone(state.quiz.questionnaireAnswers) come sempre (se lo stato e' vuoto,
// la voce nasce vuota: comportamento onesto, documentato qui in 3).
//
// Zero modifiche alle voci gia' salvate: quelle con answers vuoto NON vengono
// riscritte mai.

const html = await fs.readFile(new URL("../index.html", import.meta.url), "utf8");
const appMain = await fs.readFile(new URL("../src/app-main.js", import.meta.url), "utf8");
const vmLibs = await Promise.all(["exercise-library-19.8.js","master-exercise-library.js","app-config-v144.js","athlete-context.js","coach-ai-engine-2.js","knowledge-graph.js","decision-rules.js","decision-engine.js","coach-ai3-programming.js","coach-studio.js"].map(p => fs.readFile(new URL("../" + p, import.meta.url), "utf8")));
if (!html.includes("saveQuiz") && !appMain.includes("saveQuiz")) throw new Error("schermata check-in non trovata nei sorgenti");

const VM_PROLOGUE = "window.matchMedia=window.matchMedia||(q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}));window.AudioContext=window.AudioContext||function(){};window.webkitAudioContext=window.AudioContext;window.setInterval=window.setInterval||function(){return 1};window.clearInterval=window.clearInterval||function(){};window.history=window.history||{pushState(){},replaceState(){},back(){}};window.performance=window.performance||{now:()=>Date.now(),mark(){},measure(){},getEntriesByType(){return[]}};";
const script = vmLibs.join("\n;\n") + "\n;\n" + VM_PROLOGUE + "\n;\n" + appMain.replace(/\s*const firebaseBootStarted = initFirebase\(\);[\s\S]*$/, "");

const store = new Map();
const localStorage = { getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,String(v)), removeItem:k=>store.delete(k) };

const makeEl = (id = "") => ({
  id, listeners: {},
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
  click() { (this.listeners.click || []).forEach((fn) => fn()); },
  querySelector() { return null; }, querySelectorAll() { return []; },
  classList: { add(){}, remove(){}, toggle(){} },
  style: {}, dataset: {}, files: [],
  getContext() { return null; },
  innerHTML: "", textContent: "", value: "",
  appendChild(){}, remove(){}, setAttribute(){}, getAttribute(){return ""}, focus(){},
  closest(){return null}, contains(){return false}, removeEventListener(){},
  dispatchEvent(){return true}, scrollIntoView(){}, select(){}, blur(){}, toggleAttribute(){},
  width: 300, height: 150
});

const documentStub = {
  __quizInputs: [],
  __quizSection: null,
  getElementById(id) { return this["el:" + id] || (this["el:" + id] = makeEl(id)); },
  querySelector(sel) {
    if (String(sel).includes("data-assigned-questionnaire")) return this.__quizSection;
    return makeEl();
  },
  querySelectorAll(sel) {
    const s = String(sel);
    if (s.includes("data-assigned-photo")) return [];
    if (s.includes("data-assigned-questionnaire")) return this.__quizSection ? [this.__quizSection] : [];
    if (s.includes("data-assigned-question")) return this.__quizInputs;
    return [];
  },
  createElement() { return makeEl(); },
  body: makeEl("body"), documentElement: makeEl("html"),
  addEventListener(){}, removeEventListener(){}
};
documentStub.body.documentElement = documentStub.documentElement;

const context = { console, TextEncoder, TextDecoder, structuredClone, Date, Math, JSON, Intl, Map, Set, WeakMap, Array, Object, String, Number, Boolean, RegExp, Promise, parseInt, parseFloat, isNaN, localStorage, sessionStorage: localStorage, document: documentStub, navigator:{}, location:{protocol:"file:",origin:"null",hash:""}, URL:{createObjectURL(){return "blob:test"},revokeObjectURL(){}}, Blob:class{}, FileReader:class{}, setTimeout(){return 1}, clearTimeout(){}, requestAnimationFrame(){return 1}, addEventListener(){}, removeEventListener(){}, window:null, globalThis:null };
context.window = context; context.globalThis = context;
vm.createContext(context);
new vm.Script(script).runInContext(context);

const outcome = vm.runInContext(`(() => {
  state.quiz.energy = 4;
  document.__quizInputs = [];
  document.__quizSection = { dataset: { assignedQuestionnaire: "questionnaire-weekly-checkin" } };
  let handlerError = null;
  const clickSalva = () => { // il render reale RICREA il bottone a ogni ridisegno: nodo nuovo + bind freschi
    delete document["el:saveQuiz"];
    const btn = document.getElementById("saveQuiz");
    bindScreen();
    try { btn.click(); } catch (e) { handlerError = handlerError || String((e && e.message) || e); }
  };

  // 1) PERIMETRO LIMITATO, documento il comportamento onesto: stato senza
  //    risposte (es. ricostruzione tra digitazione e click) -> voce vuota.
  state.quiz.questionnaireAnswers = {};
  state.quiz.questionnaireHistory = [];
  clickSalva();
  const emptyEntryAnswers = (state.quiz.questionnaireHistory[0] || {}).answers || null;
  const emptyEntryDate = (state.quiz.questionnaireHistory[0] || {}).date || null;

  // 2) Il fix vero: le risposte presenti nello STATO (scritte dagli input
  //    listener 15005-15011) arrivano nella voce, con data esplicita, e il
  //    "Peso di oggi" arriva anche in metrics.weight.
  state.quiz.questionnaireAnswers = { weight: "72.5", intensity: "Adeguato" };
  clickSalva();
  const history = state.quiz.questionnaireHistory || [];
  const last = history[history.length - 1] || {};
  return {
    handlerError,
    totalLen: history.length,
    emptyEntryAnswers,
    emptyEntryDate,
    lastAnswers: last.answers || null,
    lastDate: last.date || null,
    today: todayInput(),
    metricsWeight: state.metrics.weight,
    wellnessEnergy: last.wellness ? last.wellness.energy : null,
    checkinsSummary: backupSummary(state).checkins,
    entryId: last.id || "",
    firstAnswers: history[1] ? (history[1].answers || null) : null
  };
})()`, context);

assert.ok(typeof outcome.entryId === "string" && outcome.entryId.startsWith("checkin"), "il click su salva deve creare una voce di cronologia (id checkin-*), errore handler: " + outcome.handlerError);

// 1) Comportamento onesto documentato: stato vuoto -> voce vuota (nessuna magia).
assert.deepEqual(outcome.emptyEntryAnswers, {}, "senza risposte nello stato la voce nasce vuota (fix limitato, nessun re-lettura DOM)");
assert.equal(outcome.emptyEntryDate, outcome.today, "la voce porta la data esplicita anche quando le risposte sono vuote");

// 2) Le risposte di stato arrivano nella voce + data esplicita.
assert.equal(outcome.totalLen, 2, "due click = due voci");
assert.equal(outcome.lastAnswers && outcome.lastAnswers.weight, "72.5", "la risposta 'Peso di oggi' presente nello stato arriva nella voce");
assert.equal(outcome.lastAnswers && outcome.lastAnswers.intensity, "Adeguato", "la risposta a scelta presente nello stato arriva nella voce");
assert.equal(outcome.lastDate, outcome.today, "la voce deve portare la data esplicita di oggi");

// 3) Il 'Peso di oggi' arriva anche in metrics.weight: prima nessuno lo scriveva mai.
assert.equal(outcome.metricsWeight, "72.5", "metrics.weight deve ricevere il peso del check-in");

// 4) Gli indicatori di recupero restano nella voce (sanity).
assert.equal(outcome.wellnessEnergy, 4, "il wellness degli slider deve restare nella voce");

// 5) Il contatore backup conta i check-in veri (drift dei nomi risolto).
assert.equal(outcome.checkinsSummary, 2, "backupSummary deve contare le voci in questionnaireHistory");

// 6) REGRESSIONE: secondo check-in dello stesso giorno, voce gia' salvata intoccata.
vm.runInContext(`(() => {
  state.quiz.questionnaireAnswers = { weight: "73.1", intensity: "Adeguato" }; // come le lasciano gli input listener
  delete document["el:saveQuiz"]; // il render reale RICREA il bottone: nodo nuovo, listener freschi
  const btn = document.getElementById("saveQuiz");
  bindScreen(); // come fa render() dopo ogni ridisegno
  try { btn.click(); } catch (e) {}
})()`, context);

const after = vm.runInContext(`(() => {
  const history = state.quiz.questionnaireHistory || [];
  return {
    historyLen: history.length,
    firstWeight: history[1] ? (history[1].answers || {}).weight : null,
    lastWeight: history[history.length - 1] ? (history[history.length - 1].answers || {}).weight : null,
    metricsWeight: state.metrics.weight,
    checkinsSummary: backupSummary(state).checkins
  };
})()`, context);

assert.equal(after.historyLen, 3, "un secondo check-in aggiunge una voce, non riscrive la prima");
assert.equal(after.firstWeight, "72.5", "la voce GIA' SALVATA non viene mai riscritta");
assert.equal(after.lastWeight, "73.1", "il secondo check-in porta le risposte nuove");
assert.equal(after.metricsWeight, "73.1", "a parita' di giorno vince l'ultimo peso registrato");
assert.equal(after.checkinsSummary, 3, "il contatore backup segue le voci vere");

// 7) REGRESSIONE crash: questionnaireAnswers NON definito -> nessun TypeError,
//    la voce viene comunque salvata, metrics.weight intatto.
const crash = vm.runInContext(`(() => {
  const before = (state.quiz.questionnaireHistory || []).length;
  state.quiz.questionnaireAnswers = undefined;
  document.__quizSection = { dataset: { assignedQuestionnaire: "questionnaire-weekly-checkin" } };
  delete document["el:saveQuiz"];
  const btn = document.getElementById("saveQuiz");
  bindScreen();
  let err = null;
  try { btn.click(); } catch (e) { err = String((e && e.message) || e); }
  return { err, added: (state.quiz.questionnaireHistory || []).length - before, weightAfter: state.metrics.weight };
})()`, context);
assert.equal(crash.err, null, "nessun TypeError quando questionnaireAnswers non e' definito");
assert.equal(crash.added, 1, "senza oggetto risposte la voce viene comunque salvata");
assert.equal(crash.weightAfter, "73.1", "senza oggetto risposte il peso registrato non viene toccato");

// 8) Peso con la virgola: "72,5" arriva a metrics.weight come "72.5".
const comma = vm.runInContext(`(() => {
  state.quiz.questionnaireAnswers = { weight: "72,5" };
  delete document["el:saveQuiz"];
  const btn = document.getElementById("saveQuiz");
  bindScreen();
  try { btn.click(); } catch (e) {}
  return { w: state.metrics.weight };
})()`, context);
assert.equal(comma.w, "72.5", "il peso con la virgola viene normalizzato al punto prima di salvare");

// 9) Questionario NON di default: una risposta omonima "weight" NON tocca il peso.
const notDefault = vm.runInContext(`(() => {
  document.__quizSection = { dataset: { assignedQuestionnaire: "questionnaire-coach-custom" } };
  state.quiz.questionnaireAnswers = { weight: "99.9" };
  delete document["el:saveQuiz"];
  const btn = document.getElementById("saveQuiz");
  bindScreen();
  try { btn.click(); } catch (e) {}
  return { w: state.metrics.weight };
})()`, context);
assert.equal(notDefault.w, "72.5", "solo il questionario di default aggiorna metrics.weight");

console.log(JSON.stringify({ ok: true, fix: "v148.38-fix-checkin-peso", perimetro: "peso+data+contatore+guardia-crash+virgola+gate-default" }));
