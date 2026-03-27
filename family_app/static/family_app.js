// ========== HELPERS ==========
function todayStr() {
  return new Date().toISOString().split('T')[0];
}
function yesterdayStr() {
  const d = new Date(); d.setDate(d.getDate()-1);
  return d.toISOString().split('T')[0];
}
function friendlyDate(dateStr) {
  if (dateStr === todayStr()) return 'Today';
  if (dateStr === yesterdayStr()) return 'Yesterday';
  return dateStr;
}
function fmt(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
function getMember(id) { return members.find(m => m.id === id) || {name:'Unknown',init:'?',color:'#999',bg:'#eee',role:''}; }
function getStats(txns) {
  let cr=0, dr=0;
  txns.forEach(t => { if(t.type==='cr') cr+=t.amount; else dr+=t.amount; });
  return { cr, dr, net: cr-dr, count: txns.length };
}
function isDesktop() { return window.innerWidth >= 901; }

// ========== STATE ==========
let members = [];
let transactions = [];
let chatMsgs = {};
let currentChat = 'group';
let currentScreen = 'home';
let screenStack = [];
let txnType = 'cr';
let selMember = '';
let amtVal = '';
let activeTxnFilter = 'all';
let activeReportDate = todayStr();
let payChatTarget = null;

const emojis = {
  'Salary received':'💼','Business income':'🏪','Rental income':'🏠','Gift received':'🎁','Investment returns':'📈','Other income':'💰',
  'Groceries':'🛒','Vegetables & Fruits':'🥦','Restaurant / Dining':'🍽️','Milk & Dairy':'🥛','Snacks':'🍿',
  'Electricity bill':'⚡','Water bill':'💧','Gas / LPG cylinder':'🔥','Internet / WiFi bill':'📡','Mobile recharge':'📱','DTH / TV recharge':'📺',
  'Doctor consultation':'🩺','Medicine / Pharmacy':'💊','Hospital / Lab test':'🏥','Health insurance':'🏥',
  'School / College fees':'🎓','Books & Stationery':'📚','Tuition / Coaching':'✏️',
  'Petrol / Fuel':'⛽','Auto / Cab / Bus':'🚗','Vehicle maintenance':'🔧','Travel / Trip':'✈️',
  'Clothes & Footwear':'👕','Electronics':'💻','Home goods':'🏡','Online shopping':'📦',
  'Rent paid':'🏘️','Festival / Celebration':'🎉','Donation / Charity':'🤝','Loan repayment':'💳','Savings / Investment':'🏦','Other expense':'💸',
};

// ========== SCREEN HTML BUILDERS ==========
function buildScreensHTML() {
  return `
<!-- ===== HOME ===== -->
<div class="scr active" id="scr-home">
  <div class="home-hdr">
    <div class="fam-name">👨‍👩‍👧‍👦 Family App</div>
    <div class="fam-date" id="homeDate"></div>
    <div class="balance-card">
      <div class="bal-label">Family Balance</div>
      <div class="bal-amount" id="homeBal">₹ 0</div>
      <div class="bal-row">
        <div class="bal-stat"><div class="bs-val cr" id="homeCr">₹0</div><div class="bs-label">↑ Credited</div></div>
        <div class="bal-stat"><div class="bs-val dr" id="homeDr">₹0</div><div class="bs-label">↓ Debited</div></div>
        <div class="bal-stat"><div class="bs-val" style="color:#FFB300" id="homeTxns">0</div><div class="bs-label">Transactions</div></div>
      </div>
    </div>
  </div>
  <div class="sec-hdr"><span class="sec-title">Quick Actions</span></div>
  <div class="qa-grid">
    <div class="qa" onclick="navigate('add-txn')"><div class="qa-icon" style="background:#E6FAF5">💸</div><span class="qa-label">Send Money</span></div>
    <div class="qa" onclick="navigate('chat')"><div class="qa-icon" style="background:#EBF3FF">💬</div><span class="qa-label">Family Chat</span></div>
    <div class="qa" onclick="navigate('report')"><div class="qa-icon" style="background:#FFF8E1">📊</div><span class="qa-label">Reports</span></div>
    <div class="qa" onclick="navigate('profile')"><div class="qa-icon" style="background:#F0EBFF">👤</div><span class="qa-label">Profile</span></div>
  </div>
  <div class="sec-hdr"><span class="sec-title">Family Members</span></div>
  <div class="members-row" id="homeMembers"></div>
  <div class="sec-hdr">
    <span class="sec-title">Recent Transactions</span>
    <button class="sec-link" onclick="navigate('transactions')">See All</button>
  </div>
  <div id="homeTxnList"></div>
  <div style="height:80px"></div>
</div>

<!-- ===== CHAT LIST ===== -->
<div class="scr" id="scr-chat">
  <div style="padding:12px 20px 8px">
    <div style="background:var(--bg);border-radius:var(--r-sm);padding:10px 14px;display:flex;align-items:center;gap:8px">
      <span>🔍</span>
      <input type="text" placeholder="Search messages..." style="border:none;background:none;font-family:var(--font);font-size:13px;color:var(--text);outline:none;flex:1" />
    </div>
  </div>
  <div class="chat-item" onclick="openChat('group')">
    <div class="chat-av" style="background:#1A1D23;color:white;font-size:22px;">👨‍👩‍👧‍👦<div class="chat-online"></div></div>
    <div class="chat-info">
      <div class="chat-name">Family Group 🏠</div>
      <div class="chat-preview" id="groupPreview">Amma: Dinner ready! Come home 🍛</div>
    </div>
    <div class="chat-meta"><div class="chat-time">Now</div><div class="chat-badge" id="groupBadge">3</div></div>
  </div>
  <div id="chatList"></div>
  <div style="height:80px"></div>
</div>

<!-- ===== CHAT VIEW ===== -->
<div class="scr" id="scr-chatview">
  <div class="chat-msgs" id="chatMessages"></div>
  <div class="chat-input-bar" id="chatBarDesktop" style="display:none">
    <button class="attach-btn" onclick="sendPayMsg()">💸</button>
    <input class="ci" type="text" id="msgInputDesktop" placeholder="Type a message..." />
    <button class="send-btn" onclick="sendMsg('desktop')">➤</button>
  </div>
</div>

<!-- ===== ADD TRANSACTION ===== -->
<div class="scr" id="scr-add-txn">
  <div class="pay-card">
    <div class="pay-bal-label">Family Balance</div>
    <div class="pay-bal" id="payBal">₹ 0</div>
    <div class="pay-bal-sub">Available balance</div>
  </div>
  <div style="text-align:center;padding:10px 20px 6px;display:flex;align-items:center;justify-content:center;gap:4px">
    <span class="amt-symbol">₹</span>
    <input class="amt-input-big" type="text" id="amtInput" placeholder="0" readonly />
  </div>
  <div class="numpad" id="numpad">
    <button class="npkey" onclick="numpad('1')">1</button>
    <button class="npkey" onclick="numpad('2')">2</button>
    <button class="npkey" onclick="numpad('3')">3</button>
    <button class="npkey" onclick="numpad('4')">4</button>
    <button class="npkey" onclick="numpad('5')">5</button>
    <button class="npkey" onclick="numpad('6')">6</button>
    <button class="npkey" onclick="numpad('7')">7</button>
    <button class="npkey" onclick="numpad('8')">8</button>
    <button class="npkey" onclick="numpad('9')">9</button>
    <button class="npkey special" onclick="numpad('.')">.</button>
    <button class="npkey" onclick="numpad('0')">0</button>
    <button class="npkey special" onclick="numpad('del')">⌫</button>
  </div>
  <div style="padding:14px 20px 4px">
    <div style="margin-bottom:12px">
      <label class="flabel">Transaction Type</label>
      <div class="type-btns">
        <button class="type-btn cr-sel" id="crBtn" onclick="selType('cr')">↑ Credit</button>
        <button class="type-btn" id="drBtn" onclick="selType('dr')">↓ Debit</button>
      </div>
    </div>
    <label class="flabel">Member</label>
    <div class="mem-sel" id="memSelRow"></div>
    <div style="margin-top:12px">
      <label class="flabel">Reason / Category</label>
      <select class="finput" id="txnReason">
        <option value="">Select reason...</option>
        <optgroup label="Income / Credit">
          <option>Salary received</option><option>Business income</option><option>Rental income</option>
          <option>Gift received</option><option>Investment returns</option><option>Other income</option>
        </optgroup>
        <optgroup label="Food & Groceries">
          <option>Groceries</option><option>Vegetables &amp; Fruits</option><option>Restaurant / Dining</option>
          <option>Milk &amp; Dairy</option><option>Snacks</option>
        </optgroup>
        <optgroup label="Bills & Utilities">
          <option>Electricity bill</option><option>Water bill</option><option>Gas / LPG cylinder</option>
          <option>Internet / WiFi bill</option><option>Mobile recharge</option><option>DTH / TV recharge</option>
        </optgroup>
        <optgroup label="Health">
          <option>Doctor consultation</option><option>Medicine / Pharmacy</option>
          <option>Hospital / Lab test</option><option>Health insurance</option>
        </optgroup>
        <optgroup label="Education">
          <option>School / College fees</option><option>Books &amp; Stationery</option><option>Tuition / Coaching</option>
        </optgroup>
        <optgroup label="Transport">
          <option>Petrol / Fuel</option><option>Auto / Cab / Bus</option>
          <option>Vehicle maintenance</option><option>Travel / Trip</option>
        </optgroup>
        <optgroup label="Shopping">
          <option>Clothes &amp; Footwear</option><option>Electronics</option>
          <option>Home goods</option><option>Online shopping</option>
        </optgroup>
        <optgroup label="Others">
          <option>Rent paid</option><option>Festival / Celebration</option><option>Donation / Charity</option>
          <option>Loan repayment</option><option>Savings / Investment</option><option>Other expense</option>
        </optgroup>
      </select>
      <label class="flabel">Note (optional)</label>
      <textarea class="finput" rows="2" id="txnNote" placeholder="Add a short note..."></textarea>
      <label class="flabel">Date</label>
      <input class="finput" type="date" id="txnDate">
    </div>
    <button class="submit-btn" id="txnSubmitBtn" onclick="submitTxn()">💸 Add Transaction</button>
    <div style="height:20px"></div>
  </div>
</div>

<!-- ===== TRANSACTIONS ===== -->
<div class="scr" id="scr-transactions">
  <div style="padding:12px 20px 8px;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none">
    <div class="rdate-chip active" onclick="filterTxns('all',this)">All</div>
    <div class="rdate-chip" onclick="filterTxns('cr',this)">↑ Credit</div>
    <div class="rdate-chip" onclick="filterTxns('dr',this)">↓ Debit</div>
  </div>
  <div id="allTxnList"></div>
  <div style="height:80px"></div>
</div>

<!-- ===== REPORT ===== -->
<div class="scr" id="scr-report">
  <div class="report-banner">
    <div style="font-family:var(--font2);font-size:16px;font-weight:700;color:white">Daily Report</div>
    <div style="font-size:12px;color:rgba(255,255,255,0.6);margin-top:2px">Family financial summary</div>
    <div class="rdate-strip" id="rDateStrip"></div>
  </div>
  <div class="summary-cards">
    <div class="scard" style="background:var(--green-l)"><div class="scard-num" style="color:var(--green-d)" id="rptCr">₹0</div><div class="scard-label" style="color:var(--green-d)">↑ In</div></div>
    <div class="scard" style="background:var(--red-l)"><div class="scard-num" style="color:var(--red)" id="rptDr">₹0</div><div class="scard-label" style="color:var(--red)">↓ Out</div></div>
    <div class="scard" style="background:var(--blue-l)"><div class="scard-num" style="color:var(--blue)" id="rptNet">₹0</div><div class="scard-label" style="color:var(--blue)">Net</div></div>
  </div>
  <div class="chart-wrap">
    <div class="chart-box">
      <div style="font-size:12px;font-weight:700;color:var(--text2)">Weekly Overview</div>
      <div class="chart-bars" id="weekChart"></div>
      <div style="display:flex;gap:12px;margin-top:8px">
        <div style="display:flex;align-items:center;gap:4px;font-size:10px;color:var(--text2)"><span style="width:10px;height:10px;background:var(--green);border-radius:2px;display:inline-block"></span>Credit</div>
        <div style="display:flex;align-items:center;gap:4px;font-size:10px;color:var(--text2)"><span style="width:10px;height:10px;background:var(--red);border-radius:2px;display:inline-block"></span>Debit</div>
      </div>
    </div>
  </div>
  <div class="sec-hdr"><span class="sec-title">Category Breakdown</span></div>
  <div id="catBreakdown" style="padding:0 20px;"></div>
  <div class="sec-hdr"><span class="sec-title">Selected Day Transactions</span></div>
  <div id="rptTxnList"></div>
  <div style="height:80px"></div>
</div>

<!-- ===== PROFILE ===== -->
<div class="scr" id="scr-profile">
  <div class="profile-hdr">
    <div class="prof-av">R</div>
    <div class="prof-name">Rajan Family</div>
    <div class="prof-role">Family Admin · Tamil Nadu</div>
    <div class="prof-stats">
      <div class="ps"><div class="ps-num" id="profTxns">0</div><div class="ps-label">Transactions</div></div>
      <div class="ps"><div class="ps-num" id="profDays">--</div><div class="ps-label">Days Active</div></div>
      <div class="ps"><div class="ps-num">4</div><div class="ps-label">Members</div></div>
    </div>
  </div>
  <div class="fam-members-section">
    <div style="font-family:var(--font2);font-size:14px;font-weight:700;margin-bottom:10px">Family Members</div>
    <div id="profileMembers"></div>
    <button onclick="showToast('➕ Add member coming soon!')" style="width:100%;padding:12px;border-radius:var(--r-sm);border:1.5px dashed var(--border);background:none;font-family:var(--font);font-size:13px;font-weight:700;color:var(--text2);cursor:pointer;margin-top:4px">+ Add Member</button>
  </div>
  <div class="sec-hdr"><span class="sec-title">Settings</span></div>
  <div class="settings-card">
    <div class="srow"><div class="srow-icon" style="background:var(--green-l)">🔔</div><div class="srow-text"><div class="srow-label">Notifications</div><div class="srow-sub">Chat &amp; payment alerts</div></div><div class="tog on" onclick="this.classList.toggle('on')"><div class="tog-k"></div></div></div>
    <div class="srow"><div class="srow-icon" style="background:var(--amber-l)">🔒</div><div class="srow-text"><div class="srow-label">PIN Lock</div><div class="srow-sub">Secure app with PIN</div></div><div class="tog on" onclick="this.classList.toggle('on')"><div class="tog-k"></div></div></div>
    <div class="srow"><div class="srow-icon" style="background:var(--blue-l)">💾</div><div class="srow-text"><div class="srow-label">Auto Backup</div><div class="srow-sub">Daily backup to cloud</div></div><div class="tog" onclick="this.classList.toggle('on')"><div class="tog-k"></div></div></div>
    <div class="srow" onclick="showToast('📤 Exporting data...')"><div class="srow-icon" style="background:var(--green-l)">📤</div><div class="srow-text"><div class="srow-label">Export to Excel</div><div class="srow-sub">Download all transactions</div></div><span class="srow-arrow">›</span></div>
    <div class="srow" onclick="showToast('🗑️ Data cleared!')"><div class="srow-icon" style="background:var(--red-l)">🗑️</div><div class="srow-text"><div class="srow-label" style="color:var(--red)">Clear All Data</div><div class="srow-sub">Reset all transactions</div></div><span class="srow-arrow">›</span></div>
  </div>
  <div style="height:80px"></div>
</div>
`;
}

// ========== INIT SCREENS ==========
function initScreens() {
  const html = buildScreensHTML();
  // Mobile
  document.getElementById('mainContent').innerHTML = html;
  // Desktop
  document.getElementById('desktopContent').innerHTML = html;

  // Set today's date on the date input
  document.querySelectorAll('#txnDate').forEach(el => el.value = todayStr());

  // Bind enter key for desktop chat input
  document.getElementById('msgInputDesktop').addEventListener('keypress', e => { if(e.key==='Enter') sendMsg('desktop'); });
  document.getElementById('msgInputMobile').addEventListener('keypress', e => { if(e.key==='Enter') sendMsg('mobile'); });
}

// ========== LOAD DATA ==========
async function loadInitialData() {
  try {
    const [membersRes, txnRes, chatRes] = await Promise.all([
      fetch('/api/members'),
      fetch('/api/transactions'),
      fetch('/api/chat/group')
    ]);
    members = await membersRes.json();
    transactions = await txnRes.json();
    chatMsgs = { group: await chatRes.json() };

    for (const m of members) {
      const r = await fetch(`/api/chat/${m.id}`);
      chatMsgs[m.id] = await r.json();
    }

    selMember = members[0]?.id || '';
    renderHome();
    renderReport();
  } catch(e) {
    console.error('Load failed:', e);
    showToast('⚠️ Cannot connect to server. Is Flask running?');
  }
}

// ========== NAVIGATION ==========
function getContentEl() {
  return isDesktop()
    ? document.getElementById('desktopContent')
    : document.getElementById('mainContent');
}

function navigate(screen) {
  screenStack.push(currentScreen);

  const c = getContentEl();
  c.querySelectorAll('.scr').forEach(s => s.classList.remove('active'));
  const el = c.querySelector('#scr-' + screen);
  if (el) el.classList.add('active');

  const titles = {
    home:         ['👨‍👩‍👧‍👦 Family', '4 members · All active'],
    chat:         ['Messages', 'Family Chat'],
    chatview:     ['', ''],
    'add-txn':    ['Add Transaction', 'Record money in/out'],
    transactions: ['All Transactions', 'Complete history'],
    report:       ['Daily Report', 'Family finance summary'],
    profile:      ['Profile & Settings', 'Rajan Family'],
  };
  const t = titles[screen] || [screen, ''];

  // Update mobile header
  document.getElementById('hdrTitle').textContent = t[0];
  document.getElementById('hdrSub').textContent = t[1];
  // Update desktop topbar
  document.getElementById('dtTitle').textContent = t[0];
  document.getElementById('dtSub').textContent = t[1];

  const mainScreens = ['home','chat','add-txn','report','profile','transactions'];
  const showBack = !mainScreens.includes(screen);
  document.getElementById('backBtn').style.display = showBack ? 'flex' : 'none';
  document.getElementById('dtBack').style.display = showBack ? 'flex' : 'none';

  const showAction = screen === 'home';
  document.getElementById('hdrAction').style.display = showAction ? 'flex' : 'none';
  document.getElementById('dtAction').style.display = showAction ? 'flex' : 'none';

  // Chat input bar visibility
  const isChatView = screen === 'chatview';
  document.getElementById('chatBarMobile').style.display = isChatView ? 'flex' : 'none';
  // Desktop chat bar inside content panel
  document.querySelectorAll('#chatBarDesktop').forEach(el => el.style.display = isChatView ? 'flex' : 'none');

  // Mobile bottom nav
  document.querySelectorAll('.ni').forEach(n => n.classList.remove('active'));
  const navMap = { home:'home', chat:'chat', 'add-txn':'add-txn', report:'report', profile:'profile' };
  if (navMap[screen]) document.getElementById('ni-'+navMap[screen])?.classList.add('active');

  // Desktop sidebar nav
  document.querySelectorAll('.snav-item').forEach(n => n.classList.remove('active'));
  const sideMap = { home:'home', chat:'chat', 'add-txn':'add-txn', transactions:'transactions', report:'report', profile:'profile' };
  if (sideMap[screen]) document.getElementById('sni-'+sideMap[screen])?.classList.add('active');

  currentScreen = screen;
  getContentEl().scrollTop = 0;
  document.getElementById('desktopContent').scrollTop = 0;

  if (screen==='home')         renderHome();
  if (screen==='report')       { activeReportDate = todayStr(); renderReport(); }
  if (screen==='transactions') renderAllTxns();
  if (screen==='chat')         renderChatList();
  if (screen==='profile')      renderProfile();
  if (screen==='add-txn')      { renderMemSel(); updatePayBal(); selType('cr'); }
}

function goBack() {
  const prev = screenStack.pop() || 'home';
  navigate(prev);
  screenStack.pop(); // remove duplicate pushed by navigate
}

// ========== HOME ==========
async function renderHome() {
  // Set date
  const dateStr = new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  document.querySelectorAll('#homeDate').forEach(el => el.textContent = dateStr);

  try {
    const res = await fetch('/api/stats');
    const s = await res.json();
    document.querySelectorAll('#homeBal').forEach(el => el.textContent = fmt(s.total_balance));
    document.querySelectorAll('#homeCr').forEach(el => el.textContent = fmt(s.total_income));
    document.querySelectorAll('#homeDr').forEach(el => el.textContent = fmt(s.total_expenses));
    document.querySelectorAll('#homeTxns').forEach(el => el.textContent = s.transaction_count);
  } catch(e) { console.error(e); }

  const membersHTML = members.map(m => `
    <div class="mem" onclick="openChat('${m.id}')">
      <div style="position:relative">
        <div class="mem-av online" style="background:${m.bg};color:${m.color}">${m.init}</div>
        <div class="mem-dot"></div>
      </div>
      <div class="mem-name">${m.name}</div>
    </div>
  `).join('');
  document.querySelectorAll('#homeMembers').forEach(el => el.innerHTML = membersHTML);

  const txnHTML5 = transactions.slice(0,5).map(t => txnHTML(t)).join('');
  document.querySelectorAll('#homeTxnList').forEach(el => el.innerHTML = txnHTML5);
}

function txnHTML(t) {
  const m = getMember(t.member);
  const emoji = emojis[t.reason] || '💸';
  return `<div class="txn-item">
    <div class="txn-icon" style="background:${t.type==='cr'?'var(--green-l)':'var(--red-l)'}">${emoji}</div>
    <div class="txn-info">
      <div class="txn-name">${t.reason}</div>
      <div class="txn-reason">${m.name} · ${t.note || 'No note'}</div>
      <div class="txn-date">${friendlyDate(t.date)} ${t.time}</div>
    </div>
    <div class="txn-amt ${t.type}">${t.type==='cr'?'+':'-'}${fmt(t.amount)}</div>
  </div>`;
}

// ========== CHAT ==========
function renderChatList() {
  const html = members.map(m => {
    const msgs = chatMsgs[m.id] || [];
    const last = msgs[msgs.length-1];
    const preview = last
      ? last.type==='pay'
        ? `💸 ${last.from==='me'?'Sent':'Received'} ${fmt(last.amount)}`
        : last.text
      : 'Say hello!';
    const unread = m.id==='appa' ? 1 : 0;
    return `<div class="chat-item" onclick="openChat('${m.id}')">
      <div class="chat-av" style="background:${m.bg};color:${m.color}">${m.init}<div class="chat-online"></div></div>
      <div class="chat-info">
        <div class="chat-name">${m.name} <span style="font-size:11px;color:var(--text3);font-weight:400">(${m.role})</span></div>
        <div class="chat-preview">${preview}</div>
      </div>
      <div class="chat-meta">
        <div class="chat-time">${last ? last.time : '--'}</div>
        ${unread ? `<div class="chat-badge">${unread}</div>` : ''}
      </div>
    </div>`;
  }).join('');
  document.querySelectorAll('#chatList').forEach(el => el.innerHTML = html);
}

function openChat(id) {
  currentChat = id;
  const m = id==='group'
    ? {name:'Family Group 🏠', init:'👨‍👩‍👧‍👦', color:'white', bg:'#1A1D23'}
    : getMember(id);

  document.getElementById('hdrTitle').textContent = m.name;
  document.getElementById('hdrSub').textContent = id==='group' ? '4 members · All active' : 'Online now';
  document.getElementById('dtTitle').textContent = m.name;
  document.getElementById('dtSub').textContent = id==='group' ? '4 members · All active' : 'Online now';
  document.getElementById('backBtn').style.display = 'flex';
  document.getElementById('dtBack').style.display = 'flex';
  document.getElementById('hdrAction').style.display = 'none';
  document.getElementById('dtAction').style.display = 'none';

  screenStack.push(currentScreen);
  getContentEl().querySelectorAll('.scr').forEach(s => s.classList.remove('active'));
  getContentEl().querySelector('#scr-chatview')?.classList.add('active');
  currentScreen = 'chatview';

  document.getElementById('chatBarMobile').style.display = 'flex';
  document.querySelectorAll('#chatBarDesktop').forEach(el => el.style.display = 'flex');

  renderChatView();
  setTimeout(() => {
    const msgs = getContentEl().querySelector('#chatMessages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }, 80);
}

function renderChatView() {
  const msgs = chatMsgs[currentChat] || [];
  const html = msgs.map(msg => {
    const isMe = msg.from === 'me';
    const m = getMember(msg.from);
    if (msg.type === 'pay') {
      const pm = getMember(msg.member || msg.from);
      return `<div class="msg-row ${isMe?'mine':''}">
        ${!isMe ? `<div class="msg-av-sm" style="background:${pm.bg};color:${pm.color}">${pm.init}</div>` : ''}
        <div>
          <div class="msg-pay">
            <div class="msg-pay-label">${isMe?'You sent':'Received'} 💸</div>
            <div class="msg-pay-amt">${fmt(msg.amount)}</div>
            <div class="msg-pay-reason">${msg.reason || 'No reason provided'}</div>
            <button class="msg-pay-btn" onclick="showToast('✅ Payment recorded!')">Accept &amp; Record</button>
          </div>
          <div style="font-size:9px;color:var(--text3);margin-top:3px;${isMe?'text-align:right':''}">${msg.time}</div>
        </div>
      </div>`;
    }
    return `<div class="msg-row ${isMe?'mine':''}">
      ${!isMe ? `<div class="msg-av-sm" style="background:${m.bg};color:${m.color}">${m.init}</div>` : ''}
      <div class="bubble ${isMe?'mine':'them'}">
        ${msg.text || ''}
        <div class="bubble-time">${msg.time} ${isMe?'✓✓':''}</div>
      </div>
    </div>`;
  }).join('');

  document.querySelectorAll('#chatMessages').forEach(el => el.innerHTML = html);
}

async function sendMsg(source) {
  const inputId = source === 'desktop' ? 'msgInputDesktop' : 'msgInputMobile';
  const inp = document.getElementById(inputId);
  const text = inp.value.trim();
  if (!text) return;

  const msg = { from: 'me', text, type: 'text' };
  try {
    const res = await fetch(`/api/chat/${currentChat}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg)
    });
    if (res.ok) {
      const newMsg = await res.json();
      chatMsgs[currentChat] = chatMsgs[currentChat] || [];
      chatMsgs[currentChat].push(newMsg);
      if (currentChat==='group') document.querySelectorAll('#groupPreview').forEach(el => el.textContent = 'You: '+text);
      // Sync both inputs
      document.getElementById('msgInputDesktop').value = '';
      document.getElementById('msgInputMobile').value = '';
      renderChatView();
      setTimeout(() => {
        document.querySelectorAll('#chatMessages').forEach(el => el.scrollTop = el.scrollHeight);
      }, 50);
    }
  } catch(e) { showToast('⚠️ Failed to send message'); }
}

function sendPayMsg() {
  if (currentChat === 'group') { showToast('⚠️ Open a member chat to send money'); return; }
  payChatTarget = currentChat;
  selMember = currentChat;
  navigate('add-txn');
  setTimeout(() => { renderMemSel(); updatePayBal(); }, 0);
}

// ========== NUMPAD ==========
function numpad(k) {
  if (k==='del') { amtVal = amtVal.slice(0,-1); }
  else if (k==='.') { if (!amtVal.includes('.')) amtVal += '.'; }
  else { if (amtVal.length < 10) amtVal += k; }
  document.querySelectorAll('#amtInput').forEach(el => el.value = amtVal);
}

// ========== ADD TRANSACTION ==========
function selType(t) {
  txnType = t;
  document.querySelectorAll('#crBtn').forEach(el => el.className = 'type-btn' + (t==='cr' ? ' cr-sel' : ''));
  document.querySelectorAll('#drBtn').forEach(el => el.className = 'type-btn' + (t==='dr' ? ' dr-sel' : ''));
  document.querySelectorAll('#txnSubmitBtn').forEach(el => {
    el.className = 'submit-btn' + (t==='dr' ? ' red-btn' : '');
    el.textContent = t==='cr' ? '↑ Add Credit' : '↓ Add Debit';
  });
}

function renderMemSel() {
  const html = members.map(m => `
    <div class="mem-sel-item" onclick="selMem('${m.id}',this)">
      <div class="mem-sel-av ${m.id===selMember?'sel':''}" style="background:${m.bg};color:${m.color}" id="mav-${m.id}">${m.init}</div>
      <div class="mem-sel-name">${m.name}</div>
    </div>
  `).join('');
  document.querySelectorAll('#memSelRow').forEach(el => el.innerHTML = html);
}

function selMem(id, el) {
  selMember = id;
  document.querySelectorAll('.mem-sel-av').forEach(a => a.classList.remove('sel'));
  el.querySelector('.mem-sel-av').classList.add('sel');
}

function updatePayBal() {
  const s = getStats(transactions);
  document.querySelectorAll('#payBal').forEach(el => el.textContent = fmt(s.net));
}

async function submitTxn() {
  const amt = parseFloat(amtVal);
  if (!amt || amt <= 0) { showToast('⚠️ Enter a valid amount'); return; }
  const reason = document.querySelector('#txnReason')?.value || document.getElementById('txnReason').value;
  if (!reason) { showToast('⚠️ Select a reason'); return; }
  const note = document.getElementById('txnNote')?.value || '';
  const date = document.getElementById('txnDate')?.value || todayStr();

  const txn = { type: txnType, amount: amt, reason, member: selMember, note, date };

  try {
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(txn)
    });
    if (res.ok) {
      const newTxn = await res.json();
      transactions.unshift(newTxn);
      amtVal = '';
      document.querySelectorAll('#amtInput').forEach(el => el.value = '');
      document.querySelectorAll('#txnReason').forEach(el => el.value = '');
      document.querySelectorAll('#txnNote').forEach(el => el.value = '');

      if (payChatTarget) {
        const payMsg = { from:'me', type:'pay', amount:amt, reason, member:selMember };
        try {
          const cr = await fetch(`/api/chat/${payChatTarget}`, {
            method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payMsg)
          });
          if (cr.ok) {
            const nm = await cr.json();
            chatMsgs[payChatTarget] = chatMsgs[payChatTarget] || [];
            chatMsgs[payChatTarget].push(nm);
          }
        } catch(e) {}
        payChatTarget = null;
      }

      showToast((txnType==='cr'?'✅ ':'🔴 ') + fmt(amt) + ' recorded!');
      setTimeout(() => navigate('home'), 1200);
    } else {
      showToast('⚠️ Failed to save transaction');
    }
  } catch(e) {
    showToast('⚠️ Failed to save transaction');
  }
}

// ========== TRANSACTIONS ==========
function renderAllTxns() {
  let list = transactions;
  if (activeTxnFilter !== 'all') list = transactions.filter(t => t.type === activeTxnFilter);
  const groups = {};
  list.forEach(t => { if(!groups[t.date]) groups[t.date]=[]; groups[t.date].push(t); });
  let html = '';
  Object.keys(groups).sort((a,b) => b.localeCompare(a)).forEach(date => {
    html += `<div class="txn-group-hdr">${friendlyDate(date)}</div>`;
    html += groups[date].map(t => txnHTML(t)).join('');
  });
  document.querySelectorAll('#allTxnList').forEach(el => el.innerHTML = html || '<div style="text-align:center;padding:40px;color:var(--text3)">No transactions</div>');
}

function filterTxns(f, el) {
  activeTxnFilter = f;
  const parent = el.closest('div');
  parent.querySelectorAll('.rdate-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderAllTxns();
}

// ========== REPORT ==========
function buildReportDateStrip() {
  const today = todayStr();
  const days = [];
  for (let i=6; i>=0; i--) {
    const d = new Date(); d.setDate(d.getDate()-i);
    const val = d.toISOString().split('T')[0];
    const label = i===0 ? 'Today' : d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric'});
    days.push({label, val});
  }
  days.push({label:'Week', val:'week'}, {label:'Month', val:'month'});

  const html = days.map(d => `
    <div class="rdate-chip ${d.val===activeReportDate?'active':''}" onclick="setReportDate('${d.val}',this)">${d.label}</div>
  `).join('');
  document.querySelectorAll('#rDateStrip').forEach(el => el.innerHTML = html);
}

function setReportDate(val, el) {
  activeReportDate = val;
  document.querySelectorAll('#rDateStrip .rdate-chip').forEach(c => c.classList.remove('active'));
  document.querySelectorAll(`#rDateStrip .rdate-chip`).forEach(c => {
    if (c.textContent.trim() === el.textContent.trim()) c.classList.add('active');
  });
  renderReport();
}

function renderReport() {
  buildReportDateStrip();
  let filtered = transactions;
  if (activeReportDate === 'month') {
    const ym = todayStr().slice(0,7);
    filtered = transactions.filter(t => t.date.startsWith(ym));
  } else if (activeReportDate !== 'week') {
    filtered = transactions.filter(t => t.date === activeReportDate);
  }
  const s = getStats(filtered);
  document.querySelectorAll('#rptCr').forEach(el => el.textContent = fmt(s.cr));
  document.querySelectorAll('#rptDr').forEach(el => el.textContent = fmt(s.dr));
  document.querySelectorAll('#rptNet').forEach(el => el.textContent = fmt(s.net));

  // Category breakdown
  const cats = {};
  filtered.forEach(t => { cats[t.reason] = (cats[t.reason]||0) + t.amount; });
  const sorted = Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const max = sorted[0]?.[1] || 1;
  const catHTML = sorted.map(([r,a]) => `
    <div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--text);margin-bottom:4px">
        <span>${emojis[r]||'💸'} ${r}</span><span>${fmt(a)}</span>
      </div>
      <div style="height:5px;background:var(--bg);border-radius:4px;overflow:hidden">
        <div style="height:100%;width:${(a/max*100).toFixed(0)}%;background:var(--green);border-radius:4px"></div>
      </div>
    </div>
  `).join('');
  document.querySelectorAll('#catBreakdown').forEach(el => el.innerHTML = catHTML);

  // Week chart — last 7 days
  const weekDays = [];
  for (let i=6; i>=0; i--) {
    const d = new Date(); d.setDate(d.getDate()-i);
    weekDays.push({
      label: d.toLocaleDateString('en-IN',{weekday:'short'}),
      date: d.toISOString().split('T')[0]
    });
  }
  const weekStats = weekDays.map(d => getStats(transactions.filter(t => t.date===d.date)));
  const maxAmt = Math.max(...weekStats.map(w => Math.max(w.cr, w.dr)), 1);
  const chartHTML = weekStats.map((w,i) => `
    <div class="cbar-wrap">
      <div class="cbar" style="height:${(w.cr/maxAmt*100).toFixed(0)}%;background:var(--green);width:45%;margin:0 auto"></div>
      <div class="cbar" style="height:${(w.dr/maxAmt*100).toFixed(0)}%;background:var(--red);width:45%;margin:0 auto;margin-top:2px"></div>
      <div class="cbar-label">${weekDays[i].label}</div>
    </div>
  `).join('');
  document.querySelectorAll('#weekChart').forEach(el => el.innerHTML = chartHTML);

  // Today's txns
  const today = todayStr();
  const dayTxns = activeReportDate==='week'||activeReportDate==='month'
    ? transactions.filter(t=>t.date===today)
    : transactions.filter(t=>t.date===activeReportDate);
  const txnList = dayTxns.length
    ? dayTxns.map(t=>txnHTML(t)).join('')
    : '<div style="text-align:center;padding:30px;color:var(--text3);font-size:13px">No transactions for this date</div>';
  document.querySelectorAll('#rptTxnList').forEach(el => el.innerHTML = txnList);
}

// ========== PROFILE ==========
function renderProfile() {
  document.querySelectorAll('#profTxns').forEach(el => el.textContent = transactions.length);
  // Days active = days since first transaction
  if (transactions.length > 0) {
    const earliest = transactions.reduce((a,b) => a.date < b.date ? a : b).date;
    const diff = Math.ceil((new Date() - new Date(earliest)) / (1000*60*60*24));
    document.querySelectorAll('#profDays').forEach(el => el.textContent = diff + 1);
  }
  const html = members.map(m => {
    const mTxns = transactions.filter(t => t.member===m.id);
    const mStats = getStats(mTxns);
    return `<div class="fam-member-card">
      <div class="fmc-av" style="background:${m.bg};color:${m.color}">${m.init}</div>
      <div class="fmc-info"><div class="fmc-name">${m.name}</div><div class="fmc-role">${m.role} · ${mTxns.length} transactions</div></div>
      <div class="fmc-bal">${fmt(mStats.net)}</div>
    </div>`;
  }).join('');
  document.querySelectorAll('#profileMembers').forEach(el => el.innerHTML = html);
}

// ========== CLOCK ==========
function updateClock() {
  const n = new Date();
  const t = n.getHours().toString().padStart(2,'0') + ':' + n.getMinutes().toString().padStart(2,'0');
  document.querySelectorAll('#clk').forEach(el => el.textContent = t);
}
updateClock();
setInterval(updateClock, 10000);

// ========== TOAST ==========
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ========== BOOT ==========
initScreens();
loadInitialData();
selType('cr');
