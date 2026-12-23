const resources = {
  adherents: {
    label: "Adherents", icon: "♙", description: "Members registered with the library.",
    fields: [
      { name: "nom", label: "Last name", required: true }, { name: "prenom", label: "First name", required: true },
      { name: "email", label: "Email", type: "email", required: true }, { name: "telephone", label: "Phone", optional: true }
    ],
    columns: ["id", "nom", "prenom", "email", "telephone"]
  },
  oeuvres: {
    label: "Oeuvres", icon: "▣", description: "Books, films, music, and other works.",
    fields: [
      { name: "titre", label: "Title", required: true }, { name: "auteur", label: "Author", required: true },
      { name: "description", label: "Description", type: "textarea", optional: true }, { name: "annee", label: "Year", type: "number", optional: true },
      { name: "categorieIds", label: "Category IDs", type: "ids", optional: true }
    ],
    columns: ["id", "titre", "auteur", "annee", "exemplaires"]
  },
  exemplaires: {
    label: "Exemplaires", icon: "▤", description: "Physical copies available in the catalog.",
    fields: [
      { name: "code", label: "Copy code", required: true }, { name: "oeuvreId", label: "Work ID", type: "number", required: true },
      { name: "disponible", label: "Available", type: "checkbox", optional: true }
    ],
    columns: ["id", "code", "oeuvre", "disponible"]
  },
  emprunts: {
    label: "Emprunts", icon: "↗", description: "Loans and returns.",
    fields: [
      { name: "adherentId", label: "Member ID", type: "number", required: true }, { name: "exemplaireId", label: "Copy ID", type: "number", required: true },
      { name: "dateEmprunt", label: "Loan date", type: "datetime-local", optional: true }, { name: "dateRetour", label: "Return date", type: "datetime-local", optional: true },
      { name: "rendu", label: "Returned", type: "checkbox", optional: true }
    ],
    columns: ["id", "adherent", "exemplaire", "dateEmprunt", "rendu"]
  },
  reservations: {
    label: "Reservations", icon: "☆", description: "Member reservations for catalog works.",
    fields: [
      { name: "adherentId", label: "Member ID", type: "number", required: true }, { name: "oeuvreId", label: "Work ID", type: "number", required: true },
      { name: "statut", label: "Status", type: "select", options: ["EN_ATTENTE", "CONFIRMEE", "ANNULEE"], optional: true }
    ],
    columns: ["id", "adherent", "oeuvre", "statut", "date"]
  },
  categories: {
    label: "Categories", icon: "⌑", description: "Categories used to organize works.",
    fields: [{ name: "nom", label: "Category name", required: true }],
    columns: ["id", "nom", "oeuvres"]
  }
};

const state = { resource: "oeuvres", records: [], editingId: null, requestBusy: false };
const $ = (selector) => document.querySelector(selector);
const nav = $("#resource-nav");
const apiBaseInput = $("#api-base");
const apiBaseDefault = `${window.location.origin}/api`;
apiBaseInput.value = localStorage.getItem("mediatheque-api-base") || apiBaseDefault;

function apiBase() {
  return apiBaseInput.value.trim().replace(/\/+$/, "");
}

function endpoint(id) {
  return `${apiBase()}/${state.resource}${id ? `/${encodeURIComponent(id)}` : ""}`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function displayValue(value, key) {
  if (value === null || value === undefined || value === "") return '<span class="text-[#b0b7b1]">—</span>';
  if (typeof value === "boolean") {
    return `<span class="rounded-full px-2 py-1 text-[10px] font-bold ${value ? "bg-[#eaf4ed] text-[#39734e]" : "bg-[#f1f2f0] text-[#7b847d]"}">${value ? "Yes" : "No"}</span>`;
  }
  if (typeof value === "object") {
    const text = Array.isArray(value) ? `${value.length} ${key === "oeuvres" ? "works" : "items"}` : value.nom || value.titre || value.code || value.id || JSON.stringify(value);
    return escapeHtml(text);
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return escapeHtml(new Date(value).toLocaleDateString());
  }
  return escapeHtml(value);
}

function showToast(message, kind = "success") {
  const toast = $("#toast");
  toast.textContent = message;
  toast.className = `pointer-events-none fixed bottom-5 right-5 z-30 translate-y-0 rounded-xl px-4 py-3 text-xs font-semibold text-white opacity-100 shadow-xl transition-all ${kind === "error" ? "bg-[#9e4848]" : "bg-[#202b23]"}`;
  window.setTimeout(() => { toast.classList.add("translate-y-3", "opacity-0"); }, 2800);
}

function renderNav() {
  nav.innerHTML = Object.entries(resources).map(([key, resource]) => {
    const active = key === state.resource;
    return `<button data-resource="${key}" class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${active ? "bg-[#eaf2ec] text-[#234d36]" : "text-[#657068] hover:bg-[#f5f7f4]"}">
      <span class="grid h-7 w-7 place-items-center rounded-lg ${active ? "bg-white text-[#39734e]" : "bg-[#f4f6f3] text-[#7c8980]"}">${resource.icon}</span>
      <span class="flex-1">${resource.label}</span>${active ? '<span class="h-1.5 w-1.5 rounded-full bg-[#4d8c62]"></span>' : ""}
    </button>`;
  }).join("");
}

function normalizeRecords(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return payload ? [payload] : [];
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  let payload;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
  if (!response.ok) {
    const message = payload && typeof payload === "object" ? payload.message || JSON.stringify(payload) : payload || response.statusText;
    throw new Error(`${response.status} ${response.statusText}: ${message}`);
  }
  return { response, payload };
}

function renderTable() {
  const resource = resources[state.resource];
  $("#page-title").textContent = resource.label;
  $("#endpoint-label").textContent = `/api/${state.resource}`;
  $("#resource-description").textContent = resource.description;
  $("#record-count").textContent = state.records.length.toLocaleString();
  $("#table-head").innerHTML = `<tr>${resource.columns.map((column) => `<th class="px-5 py-3.5 sm:px-6">${escapeHtml(column)}</th>`).join("")}<th class="px-5 py-3.5 text-right sm:px-6">Actions</th></tr>`;
  const query = $("#search-input").value.trim().toLowerCase();
  const filtered = state.records.filter((record) => !query || JSON.stringify(record).toLowerCase().includes(query));
  $("#table-body").innerHTML = filtered.map((record) => `<tr data-record-id="${escapeHtml(record.id)}" class="group cursor-pointer transition hover:bg-[#fbfcfa]">
    ${resource.columns.map((column) => `<td class="whitespace-nowrap px-5 py-3.5 text-[#59645c] sm:px-6">${column === "id" ? `<span class="font-mono text-[10px] text-[#9aa19c]">#${escapeHtml(record.id)}</span>` : displayValue(record[column], column)}</td>`).join("")}
    <td class="whitespace-nowrap px-5 py-3.5 text-right sm:px-6"><button data-action="edit" class="rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-[#39734e] hover:bg-[#eaf4ed]">Edit</button><button data-action="delete" class="ml-1 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-[#a75454] hover:bg-[#faeeee]">Delete</button></td>
  </tr>`).join("");
  $("#empty-state").classList.toggle("hidden", filtered.length > 0);
  $("#table-caption").textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}${query ? " found" : ""}`;
}

async function loadRecords() {
  $("#table-caption").textContent = "Loading records…";
  try {
    const { payload } = await request(endpoint());
    state.records = normalizeRecords(payload);
    renderTable();
    setConnection(true, `Connected · ${apiBase()}`);
  } catch (error) {
    state.records = [];
    renderTable();
    $("#table-caption").textContent = error.message;
    setConnection(false, error.message);
  }
}

function setConnection(connected, message) {
  $("#connection-dot").className = `h-2 w-2 rounded-full ${connected ? "bg-[#4b9b62]" : "bg-[#c45f5f]"}`;
  $("#connection-label").textContent = message;
}

function formField(field, value = "") {
  const id = `field-${field.name}`;
  const common = `w-full rounded-lg border border-[#e5e9e4] bg-[#fbfcfa] px-3 py-2.5 text-xs outline-none transition focus:border-[#9bb7a2]`;
  const required = field.required ? "required" : "";
  const label = `<label for="${id}" class="mb-1.5 block text-[11px] font-semibold text-[#657068]">${escapeHtml(field.label)}${field.required ? ' <span class="text-[#b65a5a]">*</span>' : ""}</label>`;
  if (field.type === "checkbox") {
    return `<div class="flex items-center justify-between rounded-lg border border-[#e5e9e4] bg-[#fbfcfa] px-3.5 py-3"><label for="${id}" class="text-xs font-semibold text-[#657068]">${escapeHtml(field.label)}</label><input id="${id}" name="${field.name}" type="checkbox" class="h-4 w-4 accent-[#39734e]" ${value ? "checked" : ""}></div>`;
  }
  if (field.type === "textarea") return `<div>${label}<textarea id="${id}" name="${field.name}" rows="3" ${required} class="${common} resize-y">${escapeHtml(value)}</textarea></div>`;
  if (field.type === "select") return `<div>${label}<select id="${id}" name="${field.name}" ${required} class="${common}">${field.options.map((option) => `<option value="${option}" ${value === option ? "selected" : ""}>${option.replace("_", " ")}</option>`).join("")}</select></div>`;
  const type = field.type === "ids" ? "text" : field.type || "text";
  const placeholder = field.type === "ids" ? 'placeholder="e.g. 1, 2, 3"' : "";
  return `<div>${label}<input id="${id}" name="${field.name}" type="${type}" value="${escapeHtml(value)}" ${required} ${placeholder} class="${common}"></div>`;
}

function toInputValue(field, value) {
  if (value === null || value === undefined) return "";
  if (field.type === "ids" && Array.isArray(value)) return value.join(", ");
  if (field.type === "datetime-local" && value) return new Date(value).toISOString().slice(0, 16);
  return value;
}

function openEditor(record = null) {
  state.editingId = record ? record.id : null;
  const resource = resources[state.resource];
  $("#dialog-eyebrow").textContent = record ? `Editing record #${record.id}` : "New record";
  $("#dialog-title").textContent = record ? `Update ${resource.label.toLowerCase()}` : `Add ${resource.label.toLowerCase()}`;
  $("#form-error").textContent = "";
  $("#form-fields").innerHTML = resource.fields.map((field) => formField(field, toInputValue(field, record && record[field.name]))).join("");
  $("#record-dialog").showModal();
}

function buildFormData() {
  const data = {};
  for (const field of resources[state.resource].fields) {
    const input = $(`#field-${field.name}`);
    if (field.type === "checkbox") {
      data[field.name] = input.checked;
      continue;
    }
    const value = input.value.trim();
    if (!value && field.optional) {
      if (field.name === "dateRetour" || field.name === "telephone" || field.name === "description" || field.name === "annee") data[field.name] = null;
      continue;
    }
    if (!value && !field.required) continue;
    if (field.type === "number") data[field.name] = Number(value);
    else if (field.type === "ids") data[field.name] = value ? value.split(",").map((id) => Number(id.trim())) : [];
    else if (field.type === "datetime-local") data[field.name] = value ? new Date(value).toISOString() : null;
    else data[field.name] = value;
  }
  return data;
}

async function saveRecord(event) {
  event.preventDefault();
  const method = state.editingId ? "PATCH" : "POST";
  try {
    await request(endpoint(state.editingId), {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildFormData())
    });
    $("#record-dialog").close();
    showToast(state.editingId ? "Record updated" : "Record added");
    await loadRecords();
  } catch (error) {
    $("#form-error").textContent = error.message;
  }
}

async function deleteRecord(id) {
  const record = state.records.find((item) => String(item.id) === String(id));
  const label = record ? record.titre || record.nom || record.code || `#${id}` : `#${id}`;
  if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
  try {
    await request(endpoint(id), { method: "DELETE" });
    showToast("Record deleted");
    await loadRecords();
  } catch (error) {
    showToast(error.message, "error");
  }
}

function updateBodyVisibility() {
  const method = $("#request-method").value;
  $("#body-field").classList.toggle("opacity-40", method === "GET" || method === "DELETE");
  $("#request-body").disabled = method === "GET" || method === "DELETE";
}

async function sendRequest() {
  if (state.requestBusy) return;
  state.requestBusy = true;
  const method = $("#request-method").value;
  const id = $("#request-id").value.trim();
  const result = $("#request-result");
  const status = $("#response-status");
  const bodyOutput = $("#response-body");
  const url = endpoint(id);
  const options = { method, headers: {} };
  if (method === "POST" || method === "PUT" || method === "PATCH") {
    options.headers["Content-Type"] = "application/json";
    try { options.body = JSON.stringify(JSON.parse($("#request-body").value || "{}")); }
    catch (error) {
      result.classList.remove("hidden");
      status.textContent = "INVALID JSON";
      status.className = "rounded-md bg-[#faeeee] px-2 py-1 font-mono text-[10px] font-bold text-[#a75454]";
      bodyOutput.textContent = error.message;
      state.requestBusy = false;
      return;
    }
  }
  $("#send-request").disabled = true;
  $("#send-request").classList.add("opacity-60");
  result.classList.remove("hidden");
  status.textContent = "SENDING";
  status.className = "rounded-md bg-[#f1f2f0] px-2 py-1 font-mono text-[10px] font-bold text-[#69746c]";
  bodyOutput.textContent = `${method} ${url}`;
  try {
    const { response, payload } = await request(url, options);
    status.textContent = `${response.status} ${response.statusText}`;
    status.className = "rounded-md bg-[#eaf4ed] px-2 py-1 font-mono text-[10px] font-bold text-[#39734e]";
    bodyOutput.textContent = JSON.stringify(payload, null, 2) || "No response body";
    if (method !== "GET") await loadRecords();
    showToast(`${method} request succeeded`);
  } catch (error) {
    const match = error.message.match(/^(\d{3})/);
    status.textContent = match ? `${match[1]} ERROR` : "NETWORK ERROR";
    status.className = "rounded-md bg-[#faeeee] px-2 py-1 font-mono text-[10px] font-bold text-[#a75454]";
    bodyOutput.textContent = error.message;
    setConnection(false, error.message);
  } finally {
    state.requestBusy = false;
    $("#send-request").disabled = false;
    $("#send-request").classList.remove("opacity-60");
  }
}

nav.addEventListener("click", (event) => {
  const button = event.target.closest("[data-resource]");
  if (!button) return;
  state.resource = button.dataset.resource;
  $("#search-input").value = "";
  renderNav();
  $("#request-id").value = "";
  loadRecords();
});

$("#table-body").addEventListener("click", (event) => {
  const row = event.target.closest("[data-record-id]");
  if (!row) return;
  const id = row.dataset.recordId;
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "edit") {
    const record = state.records.find((item) => String(item.id) === id);
    if (record) openEditor(record);
  } else if (action === "delete") deleteRecord(id);
  else {
    $("#request-method").value = "GET";
    $("#request-id").value = id;
    updateBodyVisibility();
    sendRequest();
  }
});

$("#refresh-button").addEventListener("click", loadRecords);
$("#create-button").addEventListener("click", () => openEditor());
$("#search-input").addEventListener("input", renderTable);
$("#record-form").addEventListener("submit", saveRecord);
$("#close-dialog").addEventListener("click", () => $("#record-dialog").close());
$("#cancel-dialog").addEventListener("click", () => $("#record-dialog").close());
$("#request-method").addEventListener("change", updateBodyVisibility);
$("#send-request").addEventListener("click", sendRequest);
$("#format-json").addEventListener("click", () => {
  try { $("#request-body").value = JSON.stringify(JSON.parse($("#request-body").value || "{}"), null, 2); }
  catch (error) { showToast(`Invalid JSON: ${error.message}`, "error"); }
});
apiBaseInput.addEventListener("change", () => {
  localStorage.setItem("mediatheque-api-base", apiBase());
  loadRecords();
});
$("#check-connection").addEventListener("click", loadRecords);

renderNav();
updateBodyVisibility();
loadRecords();
