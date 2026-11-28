const $ = (id) => document.getElementById(id);
let currentKit = null;

async function scanPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id || !/^https?:/.test(tab.url || "")) {
    throw new Error("Open a regular http or https website first. Chrome internal pages cannot be scanned.");
  }

  const injection = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const colourMap = new Map();
      const fontMap = new Map();
      const normalise = (value) => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = value;
        return ctx.fillStyle.toUpperCase();
      };
      const nodes = [...document.querySelectorAll("body *")].slice(0, 5000);
      for (const el of nodes) {
        const s = getComputedStyle(el);
        if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;

        for (const raw of [s.color, s.backgroundColor, s.borderTopColor]) {
          if (!raw || raw === "transparent" || raw === "rgba(0, 0, 0, 0)") continue;
          try {
            const c = normalise(raw);
            if (c !== "#00000000") colourMap.set(c, (colourMap.get(c) || 0) + 1);
          } catch (_) {}
        }

        const family = (s.fontFamily || "Arial").split(",")[0].replaceAll('"', "").replaceAll("'", "").trim();
        const key = `${family}|${s.fontWeight}|${s.fontSize}`;
        if (family) {
          const old = fontMap.get(key) || { family, weight: s.fontWeight, size: s.fontSize, count: 0 };
          old.count++;
          fontMap.set(key, old);
        }
      }

      return {
        title: document.title || location.hostname,
        url: location.href,
        colours: [...colourMap.entries()].sort((a,b) => b[1]-a[1]).slice(0, 10)
          .map(([value,count]) => ({ value, count })),
        fonts: [...fontMap.values()].sort((a,b) => b.count-a.count).slice(0, 8)
      };
    }
  });
  return injection[0].result;
}

function renderKit(kit) {
  currentKit = kit;
  $("colours").classList.remove("empty");
  $("fonts").classList.remove("empty");
  $("colours").innerHTML = "";
  $("fonts").innerHTML = "";

  kit.colours.forEach((item) => {
    const el = document.createElement("div");
    el.className = "swatch";
    el.title = "Click to copy " + item.value;
    el.innerHTML = `<div class="chip" style="background:${item.value}"></div><small>${item.value}</small>`;
    el.addEventListener("click", () => copyText(item.value));
    $("colours").appendChild(el);
  });
  kit.fonts.forEach((font) => {
    const el = document.createElement("div");
    el.className = "font-item";
    el.innerHTML = `<strong></strong><small></small>`;
    el.querySelector("strong").textContent = font.family;
    el.querySelector("strong").style.fontFamily = font.family;
    el.querySelector("small").textContent = `Weight ${font.weight} · ${font.size} · ${font.count} elements`;
    el.addEventListener("click", () => copyText(`${font.family}, weight ${font.weight}, size ${font.size}`));
    $("fonts").appendChild(el);
  });
  $("colourCount").textContent = `${kit.colours.length} found`;
  $("fontCount").textContent = `${kit.fonts.length} found`;
  $("saveBtn").disabled = false;
  $("exportBtn").disabled = false;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = `Copied: ${text}`;
  } catch {
    $("status").textContent = "Copy was blocked by the browser. Select and copy the value manually.";
  }
}

async function loadSavedKits() {
  const { styleSpyKits = [] } = await chrome.storage.local.get("styleSpyKits");
  $("savedKits").innerHTML = "";
  styleSpyKits.forEach((kit, index) => {
    const row = document.createElement("div");
    row.className = "saved-item";
    const name = document.createElement("span");
    name.textContent = kit.name;
    const load = document.createElement("button");
    load.textContent = "Load";
    load.addEventListener("click", () => { renderKit(kit); $("status").textContent = "Loaded saved kit."; });
    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.addEventListener("click", async () => {
      styleSpyKits.splice(index, 1);
      await chrome.storage.local.set({ styleSpyKits });
      loadSavedKits();
    });
    row.append(name, load, remove);
    $("savedKits").appendChild(row);
  });
}

$("scanBtn").addEventListener("click", async () => {
  $("status").textContent = "Scanning this website…";
  $("scanBtn").disabled = true;
  try {
    const kit = await scanPage();
    renderKit(kit);
    $("status").textContent = `Scanned ${kit.title}. Click a colour or font to copy it.`;
  } catch (error) {
    $("status").textContent = error.message || "Could not scan this page.";
  } finally {
    $("scanBtn").disabled = false;
  }
});

$("saveBtn").addEventListener("click", async () => {
  if (!currentKit) return;
  const name = $("kitName").value.trim();
  if (!name) { $("status").textContent = "Enter a name for this design kit first."; return; }
  const { styleSpyKits = [] } = await chrome.storage.local.get("styleSpyKits");
  styleSpyKits.push({ ...currentKit, name, savedAt: new Date().toISOString() });
  await chrome.storage.local.set({ styleSpyKits });
  $("kitName").value = "";
  $("status").textContent = "Design kit saved in Chrome.";
  loadSavedKits();
});

$("exportBtn").addEventListener("click", () => {
  if (!currentKit) return;
  const lines = [":root {"];
  currentKit.colours.forEach((c, i) => lines.push(`  --style-spy-colour-${i + 1}: ${c.value};`));
  currentKit.fonts.forEach((f, i) => {
    const safe = f.family.replace(/[^a-z0-9]/gi, "-").toLowerCase();
    lines.push(`  --style-spy-font-${i + 1}: "${f.family}", sans-serif;`);
    lines.push(`  --style-spy-font-${i + 1}-weight: ${f.weight};`);
    lines.push(`  --style-spy-font-${i + 1}-size: ${f.size};`);
  });
  lines.push("}");
  const blob = new Blob([lines.join("\n")], { type: "text/css" });
  const url = URL.createObjectURL(blob);
  chrome.downloads.download({ url, filename: "style-spy-variables.css", saveAs: true }, () => {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });
});

loadSavedKits();
