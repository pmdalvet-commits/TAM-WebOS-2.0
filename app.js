const defaultState = {
  theme: 'default',
  notes: 'Bem-vindo ao TAMWebOS Amazing!\nSuas anotações são salvas automaticamente.',
  fileCorrupted: true
};

let osState = JSON.parse(localStorage.getItem('tamwebos_2_state')) || defaultState;
const saveState = () => localStorage.setItem('tamwebos_2_state', JSON.stringify(osState));

function applyTheme(themeName) {
  document.body.className = themeName === 'default' ? '' : `theme-${themeName}`;
  osState.theme = themeName;
  saveState();
}
applyTheme(osState.theme);

const bootSteps = [
  { text: "Inicializando Kernel TAMWebOS Amazing...", pct: 25 },
  { text: "Montando sistema de arquivos persistente...", pct: 55 },
  { text: "Carregando módulo TAM AI 2.0...", pct: 80 },
  { text: "Iniciando ambiente gráfico...", pct: 100 }
];

function runBoot() {
  const boot = document.getElementById('boot-screen');
  const status = document.getElementById('boot-status');
  const bar = document.getElementById('boot-bar');
  boot.style.display = 'flex';
  boot.style.opacity = '1';
  bar.style.width = '0%';

  let step = 0;
  const iv = setInterval(() => {
    if (step < bootSteps.length) {
      status.textContent = bootSteps[step].text;
      bar.style.width = bootSteps[step].pct + '%';
      step++;
    } else {
      clearInterval(iv);
      setTimeout(() => {
        boot.style.opacity = '0';
        setTimeout(() => boot.style.display = 'none', 700);
      }, 300);
    }
  }, 550);
}
window.addEventListener('load', runBoot);

function rebootSystem() {
  document.getElementById('start-menu').style.display = 'none';
  closeTamAI();
  runBoot();
}

function updateClock() {
  const now = new Date();
  document.getElementById('clock').innerHTML = `<b>${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</b><br><span style="color:#94a3b8">${now.toLocaleDateString('pt-BR')}</span>`;
}
setInterval(updateClock, 1000);
updateClock();

function toggleStart() {
  const menu = document.getElementById('start-menu');
  menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
}

let zIdx = 100;
function openApp(appId) {
  document.getElementById('start-menu').style.display = 'none';
  const existing = document.getElementById('win-' + appId);
  if (existing) {
    existing.classList.remove('minimized');
    existing.style.zIndex = ++zIdx;
    return;
  }

  const win = document.createElement('div');
  win.className = 'window';
  win.id = 'win-' + appId;
  win.style.zIndex = ++zIdx;
  win.style.top = (50 + Math.random() * 50) + 'px';
  win.style.left = (130 + Math.random() * 80) + 'px';

  const apps = {
    notepad: { title: '📝 Bloco de Notas 2.0', pill: '📝 Notas', body: `<textarea class="notepad-area" oninput="osState.notes=this.value;saveState()">${osState.notes}</textarea><div class="notepad-status"><span>Salvo automaticamente</span><span>Build 2.0</span></div>` },
    files: { title: '📁 Explorador de Arquivos', pill: '📁 Arquivos', body: renderFiles() },
    terminal: { title: '💻 Terminal 2.0', pill: '💻 Terminal', body: `<div class="terminal-box"><div id="term-output">TAMWebOS 2.0 Shell\nDigite 'help' para comandos.\n\n</div><div class="term-input-row"><span>&gt;</span><input type="text" id="term-in" onkeydown="handleTerminal(event)" autofocus /></div></div>` },
    settings: { title: '⚙️ Configurações', pill: '⚙️ Ajustes', body: `<h4 style="color:var(--accent)">Temas</h4><div class="theme-grid"><div class="theme-card" onclick="applyTheme('default')">🎨 Azul</div><div class="theme-card" onclick="applyTheme('emerald')">🌿 Verde</div><div class="theme-card" onclick="applyTheme('crimson')">🍷 Carmesim</div></div><h4 style="color:#f87171">Kernel</h4><p style="font-size:12px;margin:6px 0 10px">Simule falha crítica para testar a Tela Verde:</p><button class="btn-danger" onclick="corruptFile()">⚠️ Corromper Arquivo</button>` },
    about: { title: 'ℹ️ Sobre o TAMWebOS Amazing', pill: 'ℹ️ Sobre', body: `<h3 style="color:var(--accent)">TAMWebOS 2.0</h3><p style="margin:6px 0 10px"><b>The AI-Made WebOS</b></p><p style="font-size:13px;line-height:1.6">• Janelas com minimizar e maximizar<br>• Persistência via localStorage<br>• TAM AI 2.0 para reinício (<b>Ctrl + Shift + K</b>)<br>• Tela Verde com console de reparo<br>• Suporte até <b>18 de dezembro de 2031</b></p>` }
  };

  const app = apps[appId];
  win.innerHTML = `<div class="window-header" onmousedown="dragWin(event,'${win.id}')"><div class="window-title">${app.title}</div><div class="window-controls"><button onclick="document.getElementById('${win.id}').classList.add('minimized')">─</button><button onclick="document.getElementById('${win.id}').classList.toggle('maximized')">□</button><button class="close-btn" onclick="closeWin('${win.id}','${appId}')">✖</button></div></div><div class="window-body" id="body-${appId}">${app.body}</div>`;
  win.addEventListener('mousedown', () => win.style.zIndex = ++zIdx);
  document.getElementById('desktop').appendChild(win);

  const pill = document.createElement('button');
  pill.className = 'task-pill';
  pill.id = 'pill-' + appId;
  pill.textContent = app.pill;
  pill.onclick = () => {
    win.classList.toggle('minimized');
    if (!win.classList.contains('minimized')) win.style.zIndex = ++zIdx;
  };
  document.getElementById('taskbar-apps').appendChild(pill);
}

function closeWin(winId, appId) {
  document.getElementById(winId)?.remove();
  document.getElementById('pill-' + appId)?.remove();
}

function dragWin(e, winId) {
  const win = document.getElementById(winId);
  if (win.classList.contains('maximized')) return;
  const shiftX = e.clientX - win.getBoundingClientRect().left;
  const shiftY = e.clientY - win.getBoundingClientRect().top;
  const move = ev => { win.style.left = ev.pageX - shiftX + 'px'; win.style.top = ev.pageY - shiftY + 'px'; };
  document.addEventListener('mousemove', move);
  document.onmouseup = () => { document.removeEventListener('mousemove', move); document.onmouseup = null; };
}

function renderFiles() {
  const badge = osState.fileCorrupted ? `<span class="badge-danger">Corrompido</span>` : `<span class="badge-ok">Íntegro</span>`;
  const action = osState.fileCorrupted ? `triggerGSOD()` : `alert('Arquivo kernel_patch.bin está íntegro!')`;
  return `<p style="margin-bottom:10px;color:#94a3b8;font-size:12px">C:\\TAMWebOS\\Sistema</p><div class="file-item" onclick="openApp('notepad')"><span>📄 notas_salvas.txt</span><span>Auto-save</span></div><div class="file-item" onclick="${action}"><span>⚙️ kernel_patch.bin</span>${badge}</div>`;
}

function corruptFile() {
  osState.fileCorrupted = true;
  saveState();
  const body = document.getElementById('body-files');
  if (body) body.innerHTML = renderFiles();
  alert('Arquivo corrompido! Abra Arquivos e clique em kernel_patch.bin.');
}

function handleTerminal(e) {
  if (e.key !== 'Enter') return;
  const inp = document.getElementById('term-in');
  const out = document.getElementById('term-output');
  const cmd = inp.value.trim().toLowerCase();
  inp.value = '';
  out.innerHTML += `&gt; ${cmd}\n`;
  if (cmd === 'help') out.innerHTML += `Comandos: ver, ai, gsod, corrupt, clear, reboot\n`;
  else if (cmd === 'ver') out.innerHTML += `TAMWebOS Amazing (Build 2.0.2612) — Suporte até 2031\n`;
  else if (cmd === 'ai') openTamAI();
  else if (cmd === 'gsod') triggerGSOD();
  else if (cmd === 'corrupt') corruptFile();
  else if (cmd === 'clear') out.innerHTML = '';
  else if (cmd === 'reboot') rebootSystem();
  else if (cmd) out.innerHTML += `Comando inválido: ${cmd}\n`;
  out.scrollTop = out.scrollHeight;
}

document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openTamAI(); }
  if (e.key === 'F8' && document.getElementById('green-screen').style.display === 'flex') showRecovery();
});

const openTamAI = () => { document.getElementById('start-menu').style.display = 'none'; document.getElementById('tam-ai-overlay').style.display = 'flex'; };
const closeTamAI = () => document.getElementById('tam-ai-overlay').style.display = 'none';
const confirmAIReboot = () => { closeTamAI(); rebootSystem(); };

function triggerGSOD() {
  document.getElementById('green-screen').style.display = 'flex';
  document.getElementById('recovery-console').style.display = 'none';
}
function showRecovery() {
  document.getElementById('recovery-console').style.display = 'block';
  document.getElementById('recovery-input').focus();
}
function runRepair() {
  const inp = document.getElementById('recovery-input');
  const log = document.getElementById('recovery-log');
  const cmd = inp.value.trim().toLowerCase();
  inp.value = '';
  if (cmd === 'repair') {
    log.innerHTML += `<br><span style="color:#38bdf8">&gt; Reparando kernel_patch.bin...</span>`;
    setTimeout(() => {
      osState.fileCorrupted = false;
      saveState();
      const body = document.getElementById('body-files');
      if (body) body.innerHTML = renderFiles();
      log.innerHTML += `<br><span style="color:#34d399">&gt; Reparado! Reiniciando...</span>`;
    }, 900);
    setTimeout(() => { document.getElementById('green-screen').style.display = 'none'; rebootSystem(); }, 1800);
  } else if (cmd === 'scan') log.innerHTML += `<br><span style="color:#fbbf24">&gt; 1 arquivo corrompido encontrado.</span>`;
  else if (cmd === 'reboot') { document.getElementById('green-screen').style.display = 'none'; rebootSystem(); }
  else log.innerHTML += `<br><span style="color:#f87171">&gt; Use: scan, repair ou reboot.</span>`;
}
