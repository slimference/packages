"use strict";

const $ = id => document.getElementById(id);
const registry = "https://slimference.github.io/packages";
const github = "https://github.com/slimference/packages/releases";
const display = {
  "muse-glimmer": ["Muse Glimmer", "Sliding-window attention, DFlash-2 and vision for Glimmer 1.5."],
  nemochonk: ["NemoChonk", "Latent mixture of experts, sparse attention and MTP."],
  qwen4: ["Qwen4", "Gated DeltaNet and per-layer embeddings for Qwen4 GGUFs."]
};
const paths = {
  "muse-glimmer": "M12 2C12 8 8 12 2 12C8 12 12 16 12 22C12 16 16 12 22 12C16 12 12 8 12 2ZM19 2v5M16.5 4.5h5",
  nemochonk: "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5V15",
  qwen4: "M12 2l9 6v8l-9 6-9-6V8Zm0 0 3 9 6 5M3 8l9 1 9-1M3 16l6-5 3-9M9 11l3 11 3-11",
  add: "M12 5v14M5 12h14", done: "M4 12l5 5L20 6"
};
let engines = [];
let mode = "compose";
let copyReset;
const selected = new Set();

function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function icon(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[id] || paths.nemochonk);
  svg.append(path);
  return svg;
}
function action(text, cls, onClick) {
  const node = el("button", text, cls);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}
function link(text, url) {
  const node = el("a", text);
  node.href = url;
  return node;
}
function details(pkg) {
  const content = $("detail-content");
  const title = el("h2", pkg.title);
  title.id = "detail-name";
  content.replaceChildren(title, el("p", pkg.description));
  for (const v of pkg.versions) {
    const section = el("section");
    const req = v.requires || {};
    const archs = (req.cuda_archs || []).map(x => "SM" + x).join(", ");
    const summary = [v.targets.join(", "), archs, req.runtime && "Slimference " + req.runtime].filter(Boolean);
    const links = el("div", null, "links");
    links.append(link("Manifest", v.manifest), link("GitHub release ↗", github + "/tag/" + pkg.name + "-v" + v.version));
    section.append(el("h3", "v" + v.version + (v.yanked ? " · withdrawn" : "")),
        el("p", summary.join(" · ")), el("div", "Manifest SHA-256", "note"),
        el("code", v.manifest_sha256, "sha"), links);
    if (!v.yanked) {
      section.append(el("p", "Pin this version with "), el("code", pkg.name + "@" + v.version));
    }
    content.append(section);
  }
  $("details").showModal();
}
function row(pkg) {
  const latest = pkg.current;
  const article = el("article", null, "row");
  const badge = el("div", null, "badge " + pkg.name);
  badge.append(icon(pkg.name));
  const item = el("div", null, "item");
  const name = el("h3", null, "name");
  name.append(action(pkg.title, "", () => details(pkg)), el("span", "v" + latest.version, "ver"));
  const meta = el("div", null, "meta");
  if (latest.download_bytes) meta.append(el("span", (latest.download_bytes / 1048576).toFixed(1) + " MiB"));
  meta.append(el("span", latest.backends.map(b => b.toUpperCase()).join(" + ")));
  const info = action("Details ↗", "text", () => details(pkg));
  info.setAttribute("aria-label", pkg.title + " release details");
  meta.append(info);
  item.append(name, el("p", display[pkg.name]?.[1] || pkg.description), meta);
  const pick = action("", "pick", () => toggle(pkg.name));
  article.append(badge, item, pick);
  pkg.article = article;
  pkg.pick = pick;
  return article;
}
function toggle(name) {
  if (!selected.delete(name)) selected.add(name);
  refresh();
}
function refresh() {
  const names = engines.filter(p => selected.has(p.name)).map(p => p.name);
  for (const pkg of engines) {
    const on = selected.has(pkg.name);
    pkg.article.classList.toggle("chosen", on);
    pkg.pick.replaceChildren(icon(on ? "done" : "add"), on ? "Added" : "Add");
    pkg.pick.setAttribute("aria-label", "Select " + pkg.title);
    pkg.pick.setAttribute("aria-pressed", String(on));
  }
  $("all").disabled = !engines.length;
  $("all").textContent = names.length === engines.length ? "Clear all" : "Select all";
  $("selection").replaceChildren();
  if (!names.length) $("selection").textContent = "Choose one or more engines";
  for (const name of names) {
    const chip = action(name + " ×", "", () => toggle(name));
    chip.setAttribute("aria-label", "Remove " + name + " from selection");
    $("selection").append(chip);
  }
  $("compose").setAttribute("aria-pressed", String(mode === "compose"));
  $("cli").setAttribute("aria-pressed", String(mode === "cli"));
  const compose = mode === "compose";
  const command = compose ? "docker compose run --rm engine install " + names.join(" ")
    : ["slim repo add official " + registry, ...names.map(n => "slim install " + n + " --repo official")].join("\n");
  $("command").textContent = names.length ? command : "Choose an engine to get started.";
  $("copy").disabled = !names.length;
  $("hint").textContent = compose
    ? "Run in your Slimference Compose directory. Review the presets, then run docker compose up -d serve."
    : "Register the repository once. Each install adds a package to the local store. Model weights are separate.";
  $("feedback").textContent = "";
}
function filter() {
  const words = $("search").value.toLowerCase().trim().split(/\s+/);
  let count = 0;
  for (const pkg of engines) {
    const text = [pkg.title, pkg.name, pkg.description, pkg.article.textContent].join(" ").toLowerCase();
    pkg.article.hidden = !words.every(w => text.includes(w));
    if (!pkg.article.hidden) count++;
  }
  $("count").textContent = count;
  $("empty").hidden = count > 0;
}
$("all").addEventListener("click", () => {
  if (selected.size === engines.length) selected.clear();
  else engines.forEach(pkg => selected.add(pkg.name));
  refresh();
});
for (const id of ["compose", "cli"]) {
  $(id).addEventListener("click", () => { mode = id; refresh(); });
}
$("copy").addEventListener("click", async () => {
  clearTimeout(copyReset);
  try {
    await navigator.clipboard.writeText($("command").textContent);
    $("feedback").textContent = "Copied to clipboard.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("command"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $("feedback").textContent = "Copy the selected text using your device’s copy command.";
  }
  copyReset = setTimeout(() => { $("feedback").textContent = ""; }, 4000);
});
$("details").addEventListener("click", event => {
  if (event.target === $("details")) $("details").close();
});
async function load() {
  const response = await fetch("index.json", {cache: "no-cache"});
  if (!response.ok) throw Error(response.status);
  const index = await response.json();
  if (index.schema !== 1) throw Error("Unexpected schema");
  for (const pkg of index.packages) {
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(pkg.name)) throw Error("Invalid package name");
    for (const v of pkg.versions) {
      if (!/^[0-9][0-9A-Za-z.+-]*$/.test(v.version) ||
          v.manifest !== pkg.name + "/" + v.version + "/slim.toml" ||
          !/^[0-9a-f]{64}$/.test(v.manifest_sha256)) throw Error("Invalid release metadata");
    }
    pkg.versions.reverse();
    pkg.current = pkg.versions.find(v => !v.yanked);
    if (!pkg.current) continue;
    pkg.title = display[pkg.name]?.[0] || pkg.name;
    engines.push(pkg);
  }
  const empty = el("p", "No matching engines.", "empty");
  empty.id = "empty";
  $("rows").replaceChildren(...engines.map(row), empty);
  if (engines.length) selected.add(engines[0].name);
  $("search").addEventListener("input", filter);
  refresh();
  filter();
}
load().catch(() => {
  const error = el("p", "Couldn’t load the catalog. ", "empty");
  error.append(action("Retry", "text", () => location.reload()), " or ", link("view releases", github));
  $("rows").replaceChildren(error);
});
