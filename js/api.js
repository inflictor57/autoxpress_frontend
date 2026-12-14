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
    
  }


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


function fillRows(tbodyId, rows, rowFn, columns, emptyText) {
  $(tbodyId).innerHTML = rows.length
    ? rows.map(rowFn).join("")
    : '<tr><td colspan="' +
      columns +
      '">' +
      escapeHtml(emptyText || "Nothing to show.") +
      "</td></tr>";
}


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
