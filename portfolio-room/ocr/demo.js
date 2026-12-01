const byId = id => document.getElementById(id);

const samples = {
  access: { title: "Research access pass", type: "access_pass", name: "Sami Noor", key: "reference", ref: "LAB-0427", label: "Reference", date: "14 JUN 2027", iso: "2027-06-14" },
  delivery: { title: "Materials delivery slip", type: "delivery_slip", name: "Lina Vale", key: "shipment", ref: "SHIP-0819", label: "Shipment", date: "19 AUG 2027", iso: "2027-08-19" },
};
const stages = [...document.querySelectorAll("[data-step]")];
const studio = byId("ocr");
const sample = byId("sample");
const stageNote = byId("stage-note");
const run = byId("run");
const copy = byId("copy");
let timer = null;
let activeStage = 0;
let payload = "";

function showStage(stage) {
  activeStage = stage;
  const doc = samples[sample.value];
  studio.dataset.stage = String(stage);
  const notes = [
    "A fictional document enters the pipeline.",
    "The pipeline identifies the document type.",
    "Text regions are mapped to named fields.",
    "The response is ready to copy as JSON.",
  ];
  stageNote.textContent = notes[stage];
  for (const button of stages) button.setAttribute("aria-pressed", String(Number(button.dataset.step) === stage));

  byId("doc-title").textContent = doc.title;
  byId("spec-name").textContent = doc.name;
  byId("field-label").textContent = doc.label;
  byId("spec-ref").textContent = doc.ref;
  byId("spec-date").textContent = doc.date;
  byId("document-view").hidden = stage === 3;
  const overlay = byId("overlay-status");
  overlay.hidden = stage === 0 || stage === 3;
  overlay.textContent = stage === 1 ? doc.title + " detected" : "3 fields extracted";
  byId("response").hidden = stage !== 3;
  payload = JSON.stringify({ document_type: doc.type, name: doc.name, [doc.key]: doc.ref, date: doc.iso }, null, 2);
  byId("payload").textContent = payload;
  copy.textContent = "Copy JSON";
}

function stopPlayback() {
  window.clearInterval(timer);
  timer = null;
  run.textContent = activeStage === 3 ? "Replay pipeline" : "Play pipeline";
}

run.addEventListener("click", () => {
  if (timer !== null) {
    stopPlayback();
    return;
  }
  showStage(activeStage === 3 ? 0 : activeStage + 1);
  if (activeStage === 3) {
    stopPlayback();
    return;
  }
  run.textContent = "Pause pipeline";
  timer = window.setInterval(() => {
    showStage(activeStage + 1);
    if (activeStage === 3) stopPlayback();
  }, 1250);
});
stages.forEach((button) => button.addEventListener("click", () => {
  showStage(Number(button.dataset.step));
  stopPlayback();
}));
sample.addEventListener("change", () => {
  showStage(0);
  stopPlayback();
});
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(payload);
    copy.textContent = "Copied";
    stageNote.textContent = "JSON copied to clipboard.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(byId("payload"));
    selection.removeAllRanges();
    selection.addRange(range);
    stageNote.textContent = "JSON selected. Use your device’s copy shortcut.";
  }
});
showStage(0);
