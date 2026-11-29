const AI_SETTINGS_STORAGE_KEY = "applyhq-ai-settings";
const DEFAULT_AI_SETTINGS = { generalPrompt: "", additionalInformation: "" };

function getAiSettings() {
    try { return { ...DEFAULT_AI_SETTINGS, ...JSON.parse(localStorage.getItem(AI_SETTINGS_STORAGE_KEY) || "{}") }; }
    catch { return { ...DEFAULT_AI_SETTINGS }; }
}
function saveAiSettings(settings) { localStorage.setItem(AI_SETTINGS_STORAGE_KEY, JSON.stringify({ generalPrompt: String(settings.generalPrompt || ""), additionalInformation: String(settings.additionalInformation || ""), signatureImage: String(settings.signatureImage || "") })); }
function loadSettings() { const main = document.querySelector("main"); main.replaceChildren(renderSettings()); return main; }

function renderSettings() {
    const section = document.createElement("section");
    const heading = document.createElement("h1"); heading.textContent = "Einstellungen";
    const tabs = document.createElement("nav"); tabs.className = "settings-tabs";
    const documentsTab = createSettingsTab("Dokumentenverwaltung"); const aiTab = createSettingsTab("KI Einstellungen");
    const panel = document.createElement("div"); panel.className = "settings-panel";
    const activate = (active, renderer) => { documentsTab.classList.toggle("is-active", active === documentsTab); aiTab.classList.toggle("is-active", active === aiTab); panel.replaceChildren(renderer()); };
    documentsTab.onclick = () => activate(documentsTab, renderDocumentSettings); aiTab.onclick = () => activate(aiTab, renderAiSettings);
    tabs.append(documentsTab, aiTab); section.append(heading, document.createElement("hr"), tabs, panel); activate(documentsTab, renderDocumentSettings); return section;
}
function createSettingsTab(text) { const button = document.createElement("button"); button.type = "button"; button.className = "button settings-tab"; button.textContent = text; return button; }
function renderDocumentSettings() { const wrapper = document.createElement("div"); const heading = document.createElement("h2"); heading.textContent = "Dokumentenverwaltung"; const description = document.createElement("p"); description.textContent = "Importiere oder exportiere deine Bewerbungsdaten."; const buttons = document.createElement("div"); buttons.className = "vertical-orientation button-section"; buttons.append(settingsAction("Daten importieren", importJSON), settingsAction("Daten exportieren", exportJSON)); const label = document.createElement("label"); label.className = "settings-textarea-label"; label.textContent = "Unterschrift als Bild"; const input = document.createElement("input"); input.type = "file"; input.accept = "image/png,image/jpeg"; const status = document.createElement("span"); status.textContent = getAiSettings().signatureImage ? "Unterschrift gespeichert." : "Noch keine Unterschrift hochgeladen."; input.onchange = () => { const file = input.files?.[0]; if (!file) return; if (file.size > 2 * 1024 * 1024) { status.textContent = "Die Datei darf höchstens 2 MB groß sein."; input.value = ""; return; } const reader = new FileReader(); reader.onload = () => { const settings = getAiSettings(); settings.signatureImage = String(reader.result || ""); saveAiSettings(settings); status.textContent = "Unterschrift gespeichert."; }; reader.readAsDataURL(file); }; label.append(input, status); wrapper.append(heading, description, buttons, label); return wrapper; }
function settingsAction(text, handler) { const button = document.createElement("button"); button.type = "button"; button.className = "button settings-button"; button.textContent = text; button.onclick = handler; return button; }
function renderAiSettings() {
    const settings = getAiSettings(); const wrapper = document.createElement("div"); const heading = document.createElement("h2"); heading.textContent = "KI Einstellungen"; const description = document.createElement("p"); description.textContent = "Diese Angaben werden bei der Erstellung und Überarbeitung von Anschreiben berücksichtigt."; wrapper.append(heading, description);
    const addField = (labelText, key, rows, placeholder) => { const label = document.createElement("label"); label.className = "settings-textarea-label"; label.textContent = labelText; const input = document.createElement("textarea"); input.className = "settings-textarea"; input.rows = rows; input.value = settings[key]; input.placeholder = placeholder; input.onchange = () => { settings[key] = input.value; saveAiSettings(settings); }; label.append(input); wrapper.append(label); };
    addField("Allgemeiner Prompt an die KI", "generalPrompt", 8, "Beschreibe hier, wie die KI arbeiten und formulieren soll …"); addField("Weitere Informationen & Hinweise", "additionalInformation", 6, "Zusätzliche Informationen für deine Anschreiben …");
    const result = document.createElement("p"); result.className = "settings-ai-result"; result.hidden = true; const button = settingsAction("KI-Verbindung testen", async () => { button.disabled = true; result.hidden = false; result.textContent = "Verbindung wird getestet …"; try { const input = [settings.generalPrompt, settings.additionalInformation].filter(Boolean).join("\n\n"); const response = await testAiConnection(input || "Antworte mit einem kurzen Satz auf Deutsch."); result.textContent = `Verbunden (${response.model}): ${response.output}`; } catch (error) { result.textContent = `Fehler: ${error.message}`; } finally { button.disabled = false; } }); wrapper.append(button, result); return wrapper;
}
