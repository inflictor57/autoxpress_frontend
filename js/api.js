// Shared helpers used by every page. Loaded BEFORE sidebar.js and the page's own script.

// Same-origin path: the dev proxy (dev-server.js or the VS Code Live Server proxy in .vscode/settings.json)
// forwards /api/... to the Java backend on http://localhost:8080. No CORS is needed this way.
const API_BASE = "/api";
const TOKEN_KEY = "autoxpress_token";
const USER_KEY = "autoxpress_user";

const $ = function (id) {
  return document.getElementById(id);
};

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch (e) {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Talks to the backend. Usage: const data = await api('/products');
//                             await api('/products', { method: 'POST', body: { name: 'X' } });
async function api(path, options) {
  options = options || {};
  const headers = { "Content-Type": "application/json" };
  if (getToken()) headers["Authorization"] = "Bearer " + getToken();

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch (e) {
    throw new Error("Cannot reach the server. Is the Java backend running?");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    /* no JSON body */
  }

  // Not logged in (or the backend restarted): back to the login page
  if (response.status === 401 && path !== "/auth/login") {
    clearSession();
    location.href = "index.html";
    throw new Error("Please log in again.");
  }
  if (!response.ok) {
    throw new Error(
      (data && (data.error || data.message)) ||
        "Request failed (" + response.status + ").",
    );
  }
  return data;
}

// Stops names like <script> from being treated as HTML
function escapeHtml(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// '2026-12-01' -> '01 Dec 2026'
function formatDate(iso) {
  if (!iso) return "";
  const parts = String(iso).substring(0, 10).split("-");
  return parts[2] + " " + MONTHS[Number(parts[1]) - 1] + " " + parts[0];
}

function formatNumber(n) {
  return Number(n || 0).toLocaleString("en-US");
}
function formatUGX(n) {
  return "UGX " + formatNumber(n);
}

// Today's date as 'YYYY-MM-DD' in the computer's own time zone
function today() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

// Green or red message under the page title
function showMessage(text, type) {
  let box = $("message");
  if (!box) {
    box = document.createElement("div");
    box.id = "message";
    const header = document.querySelector(".page-header");
    header.parentNode.insertBefore(box, header.nextSibling);
  }
  box.className = "message " + (type || "success");
  box.textContent = text;
}

function clearMessage() {
  const box = $("message");
  if (box) {
    box.className = "message hidden";
    box.textContent = "";
  }
}

// Fills a <select> with <option>s. first = optional { value, label } option at the top.
function fillSelect(select, rows, valueKey, labelFn, first) {
  let html = first
    ? '<option value="' +
      escapeHtml(first.value) +
      '">' +
      escapeHtml(first.label) +
      "</option>"
    : "";
  html += rows
    .map(function (r) {
      return (
        '<option value="' +
        escapeHtml(r[valueKey]) +
        '">' +
        escapeHtml(labelFn(r)) +
        "</option>"
      );
    })
    .join("");
  select.innerHTML = html;
}

// Fills a table body; shows a "nothing here" row if the list is empty
function fillRows(tbodyId, rows, rowFn, columns, emptyText) {
  $(tbodyId).innerHTML = rows.length
    ? rows.map(rowFn).join("")
    : '<tr><td colspan="' +
      columns +
      '">' +
      escapeHtml(emptyText || "Nothing to show.") +
      "</td></tr>";
}

// Buttons shown in the Actions column
function actionButtons(id) {
  return (
    '<button type="button" class="btn-secondary btn-small" data-action="edit" data-id="' +
    id +
    '">Edit</button> ' +
    '<button type="button" class="btn-secondary btn-small" data-action="delete" data-id="' +
    id +
    '">Delete</button>'
  );
}
