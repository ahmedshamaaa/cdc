// app.js (modified) -----------------------------------------------------
const API = "/api";

/* ----------------- utils & auth wrapper ----------------- */
function showMessage(msg, isError = false){
  const el = document.getElementById("message");
  if(!el) return;
  el.innerHTML = msg;
  el.style.color = isError ? "#b00020" : "#0b62d6";
  setTimeout(()=> { el.innerHTML=""; }, 3000);
}

function setBasicAuth(username, password){
  if(!username) return;
  sessionStorage.setItem('basicAuth', btoa(`${username}:${password}`));
}
function clearBasicAuth(){
  sessionStorage.removeItem('basicAuth');
}
function getAuthHeader(){
  const t = sessionStorage.getItem('basicAuth');
  return t ? { 'Authorization': 'Basic ' + t } : {};
}

// wrapper for fetch to include auth and JSON errors
async function apiFetch(url, opts = {}){
  opts.headers = Object.assign({}, opts.headers || {}, getAuthHeader());
  // if body and no content-type provided, leave it to caller
  const res = await fetch(url, opts);
  if(!res.ok){
    // try to read JSON error first
    let msg = `${res.status} ${res.statusText}`;
    try {
      const j = await res.json();
      // common Spring error shape
      msg = j.message || j.error || j.detail || JSON.stringify(j);
    } catch(_) {
      try { msg = await res.text(); } catch(_) {}
    }
    const e = new Error(msg);
    e.status = res.status;
    throw e;
  }
  return res;
}

// convenience for GET+JSON
async function getJSON(url){
  const r = await apiFetch(url);
  return await r.json();
}

/* ----------------- EXCHANGES ----------------- */
async function loadExchanges(){
  try {
    const data = await getJSON(`${API}/exchanges`);
    let html = "";

    for(const e of data){
      html += `
      <div class="section">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div class="item-title">${escapeHtml(e.name)}</div>
            <div class="item-sub">${escapeHtml(e.description)}</div>
            <div class="muted">Live: <strong>${e.liveInMarket}</strong></div>
          </div>
          <div class="controls">
            <button onclick="toggleLive(${e.id})">Toggle</button>
            <button onclick="showEditExchange(${e.id})">Edit</button>
            <button onclick="deleteExchange(${e.id})">Delete Exchange</button>
          </div>
        </div>

        <div style="margin-top:10px;">
          <b>Stocks:</b>
          <div class="stocks-list">
            ${(e.stocks || []).map(s => `
              <div class="stock-chip">
                <div style="flex:1">
                  <strong>${escapeHtml(s.name)}</strong> &nbsp; <span class="muted">${s.currentPrice}</span>
                </div>
                <div style="display:flex;gap:8px;align-items:center">
                  <button onclick="removeStock(${e.id}, ${s.id})">Remove</button>
                </div>
              </div>
            `).join("")}
          </div>

          <div class="form-row" style="margin-top:8px;">
            <select id="add-${e.id}" class="select"></select>
            <button onclick="addStock(${e.id})">Add Stock</button>
          </div>
        </div>
      </div>`;
    }

    document.getElementById("exchangesList").innerHTML = html;
    await loadStockSelects();
  } catch (err){
    console.error(err);
    showMessage("Failed loading exchanges: " + err.message, true);
  }
}

async function createExchange(){
  try {
    const name = document.getElementById("exName").value.trim();
    const description = document.getElementById("exDesc").value.trim();
    if(!name){ showMessage("Name required", true); return; }

    await apiFetch(`${API}/exchanges`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({name, description})
    });

    showMessage("Exchange created");
    document.getElementById("exName").value = "";
    document.getElementById("exDesc").value = "";
    await loadExchanges();
  } catch(err){
    console.error(err);
    showMessage("Create exchange failed: " + err.message, true);
  }
}

async function deleteExchange(id){
  try {
    await apiFetch(`${API}/exchanges/${id}`, {method:"DELETE"});
    showMessage("Exchange deleted");
    await loadExchanges();
    await loadStocks();
  } catch(err){
    console.error(err);
    showMessage("Delete failed: " + err.message, true);
  }
}

/* Toggle live — backend must validate (>=10 stocks) and return error if not allowed */
async function toggleLive(id){
  try {
    const ex = await getJSON(`${API}/exchanges/${id}`);
    ex.liveInMarket = !ex.liveInMarket;

    await apiFetch(`${API}/exchanges/${id}`, {
      method:"PUT",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(ex)
    });

    showMessage("Exchange updated");
  } catch(err){
    console.error(err);
    // specific message if backend enforced rule
    if(err.message && err.message.toLowerCase().includes("at least") || err.message.toLowerCase().includes("10")){
      showMessage("Cannot set live: exchange must have at least 10 stocks", true);
    } else {
      showMessage("Toggle failed: " + err.message, true);
    }
  }
  await loadExchanges();
}

/* Add/Remove stock from exchange */
async function addStock(exId){
  try {
    const sel = document.getElementById(`add-${exId}`);
    const stockId = Number(sel.value);
    if(!stockId) return showMessage("Select a stock to add", true);

    await apiFetch(`${API}/exchanges/${exId}/stocks`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({stockId})
    });

    showMessage("Stock added");
    await loadExchanges();
    await loadStocks();
  } catch(err){
    console.error(err);
    showMessage("Add stock failed: " + err.message, true);
  }
}

async function removeStock(exId, stId){
  try {
    await apiFetch(`${API}/exchanges/${exId}/stocks/${stId}`, {method:"DELETE"});
    showMessage("Stock removed");
    await loadExchanges();
    await loadStocks();
  } catch(err){
    console.error(err);
    showMessage("Remove failed: " + err.message, true);
  }
}

/* --------- edit exchange modal (simple) --------- */
async function showEditExchange(id){
  try {
    const ex = await getJSON(`${API}/exchanges/${id}`);
    const name = prompt("Exchange name:", ex.name);
    if(name === null) return; // cancel
    const desc = prompt("Description:", ex.description || "");
    ex.name = name;
    ex.description = desc;
    await apiFetch(`${API}/exchanges/${id}`, {
      method:"PUT",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(ex)
    });
    showMessage("Exchange updated");
    await loadExchanges();
  } catch(err){
    console.error(err);
    showMessage("Update failed: " + err.message, true);
  }
}

/* ----------------- STOCKS ----------------- */
async function loadStocks(){
  try {
    const data = await getJSON(`${API}/stocks`);
    let html = "";
    for(const s of data){
      html += `
      <div class="list-item">
        <div class="item-left">
          <div class="item-title">${escapeHtml(s.name)} <span style="font-weight:400">- ${s.currentPrice}</span></div>
          <div class="item-sub">Last update: ${s.lastUpdate ? escapeHtml(s.lastUpdate) : '-'}</div>
        </div>

        <div style="display:flex;gap:8px;align-items:center">
          <button onclick="deleteStock(${s.id})">Delete</button>
          <button onclick="showUpdatePrice(${s.id}, '${escapeJs(s.currentPrice)}')">Update Price</button>
        </div>
      </div>
      `;
    }
    document.getElementById("stocksList").innerHTML = html;
  } catch(err){
    console.error(err);
    showMessage("Failed loading stocks: " + err.message, true);
  }
}

async function createStock(){
  try {
    const name = document.getElementById("stName").value.trim();
    const description = document.getElementById("stDesc").value.trim();
    const price = Number(document.getElementById("stPrice").value);
    if(!name || isNaN(price)){ showMessage("Name and valid price required", true); return; }

    await apiFetch(`${API}/stocks`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({name, description, currentPrice: price})
    });

    showMessage("Stock created");
    document.getElementById("stName").value = "";
    document.getElementById("stDesc").value = "";
    document.getElementById("stPrice").value = "";
    await loadStocks();
    await loadExchanges();
  } catch(err){
    console.error(err);
    showMessage("Create stock failed: " + err.message, true);
  }
}

async function deleteStock(id){
  try {
    await apiFetch(`${API}/stocks/${id}`, {method:"DELETE"});
    showMessage("Stock deleted");
    await loadStocks();
    await loadExchanges();
  } catch(err){
    console.error(err);
    showMessage("Delete stock failed: " + err.message, true);
  }
}

/* ---------- Update price UI & handler ---------- */
function showUpdatePrice(stockId, currentPrice){
  const val = prompt("New price:", currentPrice || "");
  if(val === null) return;
  const p = Number(val);
  if(isNaN(p)){ showMessage("Invalid price", true); return; }
  updatePrice(stockId, p);
}

async function updatePrice(id, price){
  try {
    const res = await apiFetch(`${API}/stocks/${id}/price`, {
      method: "PUT",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ price })
    });
    // response should be updated stock
    await loadStocks();
    await loadExchanges();
    showMessage("Price updated");
  } catch(err){
    console.error(err);
    showMessage("Update price failed: " + err.message, true);
  }
}

/* ----------------- populates selects ----------------- */
async function loadStockSelects(){
  try {
    const stocks = await getJSON(`${API}/stocks`);
    const exs = await getJSON(`${API}/exchanges`);

    for(const e of exs){
      const sel = document.getElementById(`add-${e.id}`);
      if(!sel) continue;
      sel.innerHTML = `<option value="">--select--</option>`;
      for(const s of stocks){
        if(!(e.stocks || []).some(x => x.id === s.id)){
          sel.innerHTML += `<option value="${s.id}">${escapeHtml(s.name)}</option>`;
        }
      }
    }
  } catch(err){
    console.error(err);
    // ignore silently if select not ready
  }
}

/* ----------------- initial load ----------------- */
document.addEventListener('DOMContentLoaded', function(){
  // if you have auth modal elsewhere, load will fail and you can trigger login
  loadStocks();
  loadExchanges();
});

/* ----------------- helpers ----------------- */
function escapeHtml(str){
  if(str === null || str === undefined) return '';
  return String(str)
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;')
      .replaceAll('"','&quot;')
      .replaceAll("'",'&#x27;');
}
function escapeJs(str){
  if(str === null || str === undefined) return '';
  return String(str).replaceAll("'", "\\'");
}


/* ---------- Helpers: استخدام localStorage بدلاً من sessionStorage ---------- */
function setBasicAuth(token) {
  localStorage.setItem('basicAuth', token);
}
function getBasicAuth() {
  return localStorage.getItem('basicAuth');
}
function clearBasicAuth() {
  localStorage.removeItem('basicAuth');
}

/* ---------- Navigation / View manager ---------- */
function showPage(page) {
  document.getElementById('exchangesView').style.display = page === 'exchanges' ? '' : 'none';
  document.getElementById('stocksView').style.display = page === 'stocks' ? '' : 'none';

  // highlight / disable nav buttons
  document.getElementById('nav-exchanges').disabled = page === 'exchanges';
  document.getElementById('nav-stocks').disabled = page === 'stocks';
}

/* ---------- Init after login ---------- */
function initAfterLogin(){
  // hide modal and show logout button
  const loginModal = document.getElementById('loginModal');
  if (loginModal) loginModal.style.display = 'none';
  document.getElementById('nav-logout').style.display = '';

  // Load data (تفترض الدوال موجودة في app.js الأصلي)
  if (typeof loadStocks === 'function') loadStocks();
  if (typeof loadExchanges === 'function') loadExchanges();

  // عرض افتراضي
  showPage('exchanges');
}

/* ---------- Logout ---------- */
function logout(){
  clearBasicAuth();
  // hide views and show modal again
  document.getElementById('exchangesView').style.display = 'none';
  document.getElementById('stocksView').style.display = 'none';
  document.getElementById('nav-logout').style.display = 'none';
  document.getElementById('nav-exchanges').disabled = false;
  document.getElementById('nav-stocks').disabled = false;

  // show login modal
  const loginModal = document.getElementById('loginModal');
  if (loginModal) loginModal.style.display = 'flex';
  // clear inputs so user يمكنه إدخال جديد
  const uinput = document.getElementById('login-username');
  const pinput = document.getElementById('login-password');
  if (uinput) uinput.value = '';
  if (pinput) pinput.value = '';
}
