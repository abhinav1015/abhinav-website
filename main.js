// Theme
const root = document.documentElement;
try {
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
} catch {}
const toggleTheme = () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
};
document.getElementById("themeToggle").addEventListener("click", toggleTheme);

// Year
document.getElementById("year").textContent = new Date().getFullYear();

// Nepal clock
const clock = document.getElementById("clock");
const tick = () => {
  clock.textContent = new Date().toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kathmandu", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
};
tick(); setInterval(tick, 1000);

// Reveal on scroll + counters
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll(".num").forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

function countUp(el) {
  const to = +el.dataset.to; let n = 0;
  const step = () => { n++; el.textContent = n; if (n < to) setTimeout(step, 900 / to); };
  step();
}

// Typing terminal
const lines = [
  ['<span class="p">$</span> kubectl get engineer abhinav -o wide', 40],
  ["NAME      ROLE                     STATUS    CERTS        LOCATION", 0],
  ['abhinav   DevOps / Platform Eng    <span class="ok">Running</span>   CKA,AWS-SAA  Lalitpur,NP', 0],
  ['<span class="p">$</span> helm list --all-namespaces | grep focus', 40],
  ["k8s-platforms   gitops(argocd)   vault-secrets   observability(signoz,otel)   devsecops", 0],
  ['<span class="p">$</span> echo $STATUS', 40],
  ['<span class="ok">open to new opportunities ✔</span>', 0],
];
const term = document.getElementById("term");
async function typeTerm() {
  for (const [html, speed] of lines) {
    if (speed) {
      const plain = html.replace(/<[^>]+>/g, "");
      const line = document.createElement("div");
      term.appendChild(line);
      for (let i = 1; i <= plain.length; i++) {
        line.innerHTML = '<span class="p">$</span>' + plain.slice(1, i);
        await new Promise((r) => setTimeout(r, speed));
      }
      line.innerHTML = html;
    } else {
      const line = document.createElement("div");
      line.innerHTML = html;
      term.appendChild(line);
    }
    await new Promise((r) => setTimeout(r, 350));
  }
}
const termObs = new IntersectionObserver((e) => {
  if (e[0].isIntersecting) { typeTerm(); termObs.disconnect(); }
});
termObs.observe(term);

// Medium posts (via public RSS-to-JSON service; falls back gracefully)
(async () => {
  const box = document.getElementById("posts");
  try {
    const feed = encodeURIComponent("https://medium.com/feed/@maharjanabhinav0");
    const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${feed}`);
    const data = await res.json();
    if (data.status !== "ok" || !data.items.length) throw new Error("no posts");
    box.innerHTML = "";
    data.items.slice(0, 6).forEach((p) => {
      const img = p.thumbnail || (p.description.match(/<img[^>]+src="([^"]+)"/) || [])[1] || "";
      const text = p.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
      const date = new Date(p.pubDate.replace(" ", "T")).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      const a = document.createElement("a");
      a.className = "card post reveal in";
      a.href = p.link; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = `${img ? `<img src="${img}" alt="" loading="lazy">` : ""}
        <span class="mono muted small">${date}</span><h4></h4><p></p>`;
      a.querySelector("h4").textContent = p.title;
      a.querySelector("p").textContent = text + "…";
      box.appendChild(a);
    });
  } catch {
    box.innerHTML = '<p class="muted">Read my latest articles on Medium.</p>';
  }
})();

// Command palette
const commands = [
  { name: "Go to Experience", hint: "section", run: () => go("#experience") },
  { name: "Go to Projects", hint: "section", run: () => go("#projects") },
  { name: "Go to Writing", hint: "section", run: () => go("#writing") },
  { name: "Go to Contact", hint: "section", run: () => go("#contact") },
  { name: "Download CV", hint: "pdf", run: () => window.open("assets/Abhinav-Maharjan-Resume.pdf") },
  { name: "Open GitHub", hint: "link", run: () => window.open("https://github.com/abhinav1015") },
  { name: "Open LinkedIn", hint: "link", run: () => window.open("https://www.linkedin.com/in/abhinav-maharjan-17a849153/") },
  { name: "Open Medium", hint: "link", run: () => window.open("https://medium.com/@maharjanabhinav0") },
  { name: "Toggle theme", hint: "ui", run: toggleTheme },
];
const go = (sel) => document.querySelector(sel).scrollIntoView({ behavior: "smooth" });
const palette = document.getElementById("palette");
const input = document.getElementById("paletteInput");
const list = document.getElementById("paletteList");
let active = 0, filtered = commands;

function render() {
  const q = input.value.toLowerCase();
  filtered = commands.filter((c) => c.name.toLowerCase().includes(q));
  active = Math.min(active, Math.max(filtered.length - 1, 0));
  list.innerHTML = "";
  filtered.forEach((c, i) => {
    const li = document.createElement("li");
    li.className = i === active ? "active" : "";
    li.innerHTML = `<span></span><small>${c.hint}</small>`;
    li.firstChild.textContent = c.name;
    li.onclick = () => exec(c);
    list.appendChild(li);
  });
}
function openPalette() { palette.hidden = false; input.value = ""; active = 0; render(); input.focus(); }
function closePalette() { palette.hidden = true; }
function exec(c) { closePalette(); c.run(); }

document.getElementById("openPalette").addEventListener("click", openPalette);
palette.addEventListener("click", (e) => { if (e.target === palette) closePalette(); });
input.addEventListener("input", () => { active = 0; render(); });
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.hidden ? openPalette() : closePalette(); }
  if (palette.hidden) return;
  if (e.key === "Escape") closePalette();
  if (e.key === "ArrowDown") { active = (active + 1) % filtered.length; render(); e.preventDefault(); }
  if (e.key === "ArrowUp") { active = (active - 1 + filtered.length) % filtered.length; render(); e.preventDefault(); }
  if (e.key === "Enter" && filtered[active]) exec(filtered[active]);
});
