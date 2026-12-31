#!/usr/bin/env node
// uuu lint: measures a rendered page for the tells that can be measured.
// Every result is a lead, not a verdict. Read the rule's "Leave it when" before changing anything.

import { execFileSync } from "node:child_process";
import { accessSync, constants, existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HELP = `Usage: node lint.mjs <url | file.html> [options]

  --mode <m>      operate, persuade, read or experience. Sets the limits for T1 and first-screen rows
  --json          print only JSON
  --quiet         print only the flags and one line of counts. Ignored with --json
  --no-interact   do not touch the page's filters (skips B9)
  --static        do not open a browser, read the source only
  --help          show this text

A local file is served on 127.0.0.1 while the check runs, so relative assets and history.pushState work.
B9 uses one filter on the page (a select, tab, toggle or search box), then reloads. Nothing else is clicked.
Browser: any installed playwright-core, playwright, puppeteer-core or puppeteer, plus Chrome or Chromium.
Set NODE_PATH or CHROME_PATH to point at a specific one. With neither, it falls back to --static.

Exit codes: 0 the check ran, whatever it found. 1 the page could not be read. 2 wrong usage.`;

const MODES = ["operate", "persuade", "read", "experience"];
const DESKTOP = { width: 1440, height: 900 };
const NARROW = { width: 320, height: 800 };
const MIN_ROWS = 5;
const HYPE = [
  "seamless(?:ly)?", "effortless(?:ly)?", "game[- ]chang(?:er|ing)", "supercharg(?:e|es|ed|ing)", "elevat(?:e|es|ing)",
  "cutting[- ]edge", "unlock (?:your|the (?:power|potential))", "unleash(?:es|ed|ing)?", "empower(?:s|ed|ing)?",
  "revolutioni[sz](?:e|es|ed|ing)", "transform the way", "next[- ]gen(?:eration)?", "world[- ]class", "best[- ]in[- ]class",
  "robust", "powerful", "magic(?:al|ally)?", "delightful(?:ly)?", "all in one place", "to the next level", "reimagined?", "AI[- ]powered",
  "say goodbye to",
].join("|");

const SCROLL_CUE = "scroll(?:\\s+(?:down|for more|to (?:explore|discover|see more|continue)))?";

const isPurple = ({ h, s, l }) => h >= 250 && h <= 305 && s >= 0.25 && l >= 0.18 && l <= 0.85;

// ---------------------------------------------------------------- arguments

function usageError(message) {
  console.error(`${message}\n\n${HELP}`);
  process.exit(2);
}

function parseArgs(argv) {
  const options = { target: null, mode: null, json: false, quiet: false, interact: true, static: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") { console.log(HELP); process.exit(0); }
    else if (arg === "--json") options.json = true;
    else if (arg === "--quiet") options.quiet = true;
    else if (arg === "--no-interact") options.interact = false;
    else if (arg === "--static") options.static = true;
    else if (arg === "--mode") options.mode = argv[++i] ?? "";
    else if (arg.startsWith("--mode=")) options.mode = arg.slice(7);
    else if (arg.startsWith("-")) usageError(`Unknown option: ${arg}`);
    else if (options.target) usageError(`One page at a time. Extra argument: ${arg}`);
    else options.target = arg;
  }
  if (!options.target) usageError("No page given.");
  if (options.mode !== null && !MODES.includes(options.mode)) usageError(`--mode must be one of: ${MODES.join(", ")}`);
  if (!/^https?:\/\//i.test(options.target)) {
    const file = options.target.startsWith("file:") ? fileURLToPath(options.target) : path.resolve(options.target);
    if (!existsSync(file) || !statSync(file).isFile()) usageError(`No such file: ${file}`);
    options.file = realpathSync(file);
  }
  return options;
}

// ---------------------------------------------------------------- finding a browser

const listDir = (dir) => { try { return readdirSync(dir); } catch { return []; } };

function loadDriver() {
  const require = createRequire(import.meta.url);
  const names = ["playwright-core", "playwright", "puppeteer-core", "puppeteer"];
  // Builds carry inner package.json files with no name, so climb to the one that has both.
  const packageOf = (entry) => {
    for (let dir = path.dirname(entry); dir !== path.dirname(dir); dir = path.dirname(dir)) {
      try {
        const { name, version } = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
        if (name && version) return { name, version };
      } catch { /* keep climbing */ }
    }
    return { name: "browser driver", version: "" };
  };
  const load = (request, options) => {
    try {
      const entry = require.resolve(request, options);
      const lib = require(entry);
      const api = lib.chromium ? lib : lib.default ?? lib;
      if (!api.chromium && !api.launch) return null;
      return { api, kind: api.chromium ? "playwright" : "puppeteer", ...packageOf(entry) };
    } catch { return null; }
  };

  // The usual places: beside this script, the project it runs in, NODE_PATH.
  for (const name of names) {
    const found = load(name, { paths: [path.dirname(fileURLToPath(import.meta.url)), process.cwd()] });
    if (found) return found;
  }

  // Global npm folders, then global pnpm stores, where packages sit under .pnpm/<name>@<version>.
  const home = homedir();
  const prefix = path.resolve(path.dirname(process.execPath), "..");
  const npmRoots = [
    path.join(prefix, "lib/node_modules"), path.join(prefix, "node_modules"), "/usr/lib/node_modules",
    "/usr/local/lib/node_modules", "/opt/homebrew/lib/node_modules", path.join(home, ".local/lib/node_modules"),
    path.join(home, ".npm-global/lib/node_modules"), process.env.APPDATA && path.join(process.env.APPDATA, "npm/node_modules"),
  ];
  const pnpmRoots = [
    process.env.PNPM_HOME && path.join(process.env.PNPM_HOME, "global"), "/usr/local/lib/pnpm", "/usr/local/lib/pnpm/global",
    path.join(home, ".local/share/pnpm/global"), path.join(home, "Library/pnpm/global"),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "pnpm/global"),
  ];
  const search = (roots, stores) => {
    for (const name of names) {
      for (const root of roots) {
        const found = load(path.join(root, name));
        if (found) return found;
      }
      const stored = stores.flatMap((store) => listDir(store)
        .filter((entry) => entry.startsWith(`${name}@`))
        .map((entry) => ({ version: entry.slice(name.length + 1), dir: path.join(store, entry, "node_modules", name) })));
      // Released versions before pre-releases, newest first.
      stored.sort((a, b) => a.version.includes("-") - b.version.includes("-")
        || b.version.localeCompare(a.version, "en", { numeric: true }));
      for (const { dir } of stored) {
        const found = load(dir);
        if (found) return found;
      }
    }
    return null;
  };
  const versions = pnpmRoots.filter(Boolean).flatMap((root) => listDir(root).filter((v) => /^\d+$/.test(v)).map((v) => path.join(root, v)));
  const found = search(
    [...npmRoots.filter(Boolean), ...versions.map((dir) => path.join(dir, "node_modules"))],
    versions.map((dir) => path.join(dir, ".pnpm")),
  );
  if (found) return found;

  for (const [command, args] of [["npm", ["root", "-g"]], ["pnpm", ["root", "-g"]]]) {
    try {
      const root = execFileSync(command, args, { encoding: "utf8", timeout: 5000, stdio: ["ignore", "pipe", "ignore"] }).trim();
      const viaCommand = search([root], [path.join(path.dirname(root), ".pnpm")]);
      if (viaCommand) return viaCommand;
    } catch { /* not installed */ }
  }
  return null;
}

function browserPaths(driver) {
  const canRun = (file) => { try { accessSync(file, constants.X_OK); return true; } catch { return false; } };
  const onPath = (name) => (process.env.PATH ?? "").split(path.delimiter).map((dir) => path.join(dir, name)).find(canRun);
  let bundled = null;
  try {
    bundled = driver.kind === "playwright" ? driver.api.chromium.executablePath() : driver.api.executablePath();
    if (typeof bundled !== "string") bundled = null;
  } catch { /* the -core packages ship without a browser */ }
  const programs = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean);
  return [...new Set([
    process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH, bundled,
    ...["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "microsoft-edge"].map(onPath),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ...programs.map((dir) => path.join(dir, "Google/Chrome/Application/chrome.exe")),
  ].filter((file) => file && canRun(file)))];
}

// One small surface over both libraries: open a page in its own profile, load, evaluate.
async function openBrowser() {
  const driver = loadDriver();
  if (!driver) return { problem: "no playwright or puppeteer package found", advice: "install playwright-core (npm install --global playwright-core) and Chrome" };
  const executables = browserPaths(driver);
  if (!executables.length) return { problem: `${driver.name} found, but no Chrome or Chromium`, advice: "install Chrome, or set CHROME_PATH to it" };
  let browser = null;
  let lastError = null;
  for (const executablePath of executables) {
    // Containers often cannot run Chrome's own sandbox, so that is the second try.
    for (const sandbox of [true, false]) {
      try {
        browser = driver.kind === "playwright"
          ? await driver.api.chromium.launch({ executablePath, headless: true, chromiumSandbox: sandbox })
          : await driver.api.launch({ executablePath, headless: true, args: sandbox ? [] : ["--no-sandbox"] });
        break;
      } catch (error) { lastError = error; }
    }
    if (browser) break;
  }
  if (!browser) return { problem: `Chrome did not start: ${String(lastError?.message).split("\n")[0]}`, advice: "set CHROME_PATH to a Chrome that starts" };

  const settle = async (page) => {
    if (driver.kind === "playwright") await page.waitForLoadState("networkidle", { timeout: 3000 }).catch(() => {});
    else await page.waitForNetworkIdle({ idleTime: 500, timeout: 3000 }).catch(() => {});
    await page.evaluate(async () => {
      await document.fonts?.ready;
      await new Promise((done) => setTimeout(done, 150));
    });
    await page.evaluate(installHelpers, { hype: HYPE, scrollCue: SCROLL_CUE });
  };

  return {
    label: `${driver.name} ${driver.version}`,
    close: () => browser.close(),
    async open(url, viewport) {
      const context = driver.kind === "playwright"
        ? await browser.newContext({ viewport })
        : await (browser.createBrowserContext ?? browser.createIncognitoBrowserContext).call(browser);
      const page = await context.newPage();
      if (driver.kind === "puppeteer") await page.setViewport(viewport);
      page.on("dialog", (dialog) => dialog.dismiss().catch(() => {}));
      // Stylesheets the page may not read itself (another origin) are kept as text for B8.
      const sheets = [];
      page.on("response", (response) => {
        if (response.request().resourceType() === "stylesheet") sheets.push(response.text().catch(() => ""));
      });
      const response = await page.goto(url, { waitUntil: "load", timeout: 30000 });
      if (response && response.status() >= 400) throw new Error(`${url} answered ${response.status()}`);
      await settle(page);
      return {
        run: (fn, arg) => page.evaluate(fn, arg),
        url: () => page.url(),
        css: async () => (await Promise.all(sheets)).join("\n"),
        settle: () => settle(page),
        reload: async () => { await page.reload({ waitUntil: "load", timeout: 30000 }); await settle(page); },
        close: () => context.close(),
      };
    },
  };
}

// ---------------------------------------------------------------- serving a local file

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif",
  ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".wasm": "application/wasm",
};

async function serveFile(file) {
  const root = path.dirname(file);
  const server = createServer((request, response) => {
    let wanted = file;
    try {
      const { pathname } = new URL(request.url, "http://localhost");
      wanted = realpathSync(path.join(root, decodeURIComponent(pathname)));
      if (!wanted.startsWith(root + path.sep) || !statSync(wanted).isFile()) throw new Error("outside the page's folder");
    } catch {
      // A path with no extension is a client-side route: give it the page.
      if (path.extname(new URL(request.url, "http://localhost").pathname)) { response.writeHead(404).end(); return; }
      wanted = file;
    }
    const type = wanted === file ? TYPES[".html"] : TYPES[path.extname(wanted).toLowerCase()] ?? "application/octet-stream";
    response.writeHead(200, { "content-type": type, "cache-control": "no-store" }).end(readFileSync(wanted));
  });
  await new Promise((done, fail) => server.once("error", fail).listen(0, "127.0.0.1", done));
  return {
    url: `http://127.0.0.1:${server.address().port}/${encodeURIComponent(path.basename(file))}`,
    close: () => { server.closeAllConnections?.(); server.close(); },
  };
}

// ---------------------------------------------------------------- code that runs in the page
// Each function below is sent to the browser as text, so it can only use its argument and window.__uuu.

function installHelpers({ hype, scrollCue }) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const colors = new Map();

  function toHsl(r, g, b) {
    const [R, G, B] = [r / 255, g / 255, b / 255];
    const max = Math.max(R, G, B);
    const min = Math.min(R, G, B);
    const d = max - min;
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    const h = d === 0 ? 0 : 60 * (max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4);
    return { h, s, l, chroma: d };
  }

  // Painting the color handles every CSS notation, oklch() and color-mix() included.
  function color(value) {
    if (!colors.has(value)) {
      let result = null;
      if (value && value !== "none" && CSS.supports("color", value)) {
        pen.clearRect(0, 0, 1, 1);
        pen.fillStyle = value;
        pen.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
        const channel = (n) => { const v = n / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        result = {
          a: a / 255, ...toHsl(r, g, b),
          hex: "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join(""),
          luminance: 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b),
        };
      }
      colors.set(value, result);
    }
    return colors.get(value);
  }

  // Splits on commas that are not inside parentheses.
  function layers(value) {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === "(") depth++;
      else if (value[i] === ")") depth--;
      else if (value[i] === "," && depth === 0) { parts.push(value.slice(start, i).trim()); start = i + 1; }
    }
    return [...parts, value.slice(start).trim()];
  }

  const COLOR = /(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|#[0-9a-f]{3,8}\b|\btransparent\b/gi;
  const colorsIn = (value) => (value.match(COLOR) ?? []).map(color).filter(Boolean);

  // Text kept for screen readers sits in a 1px clipped box. It is not on the screen.
  const clippedAway = new WeakMap();
  function isClippedAway(el) {
    if (!el || el === document.documentElement) return false;
    if (!clippedAway.has(el)) {
      const css = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      const tiny = css.overflow !== "visible" && (box.width <= 1 || box.height <= 1);
      const cut = /^inset\((?:50|100)%/.test(css.clipPath) || (/^rect\(/.test(css.clip) && css.position !== "static" && box.width <= 1);
      clippedAway.set(el, tiny || cut || isClippedAway(el.parentElement));
    }
    return clippedAway.get(el);
  }
  function shown(el) {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const box = el.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0 || box.right <= 0 || box.bottom + scrollY <= 0) return false;
    if (box.left >= innerWidth && document.documentElement.scrollWidth <= innerWidth) return false;
    return !isClippedAway(el);
  }

  const words = (el) => (el.innerText ?? el.textContent ?? "").trim().replace(/\s+/g, " ");
  function where(el) {
    const classes = [...el.classList].slice(0, 2).map((name) => "." + name).join("");
    const text = words(el).slice(0, 32);
    return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : classes}${text ? ` "${text}"` : ""}`;
  }

  // The list people came for: the visible table, or repeated full-width siblings, with the most rows.
  function primaryList() {
    const found = [];
    const add = (container, rows, weight) => {
      const seen = rows.filter(shown);
      if (seen.length) found.push({ container, rows: seen, score: seen.length * container.getBoundingClientRect().width * weight });
    };
    for (const table of document.querySelectorAll("table")) {
      if (!shown(table) || table.closest("dialog, [role=dialog]")) continue;
      add(table, [...table.rows].filter((row) => row.parentElement.tagName !== "THEAD" && row.parentElement.tagName !== "TFOOT"
        && row.querySelector("td")), 3);
    }
    for (const grid of document.querySelectorAll("[role=table], [role=grid], [role=treegrid]")) {
      if (grid.tagName === "TABLE" || !shown(grid)) continue;
      add(grid, [...grid.querySelectorAll("[role=row]")].filter((row) => !row.querySelector("[role=columnheader]")), 3);
    }
    if (!found.length) {
      for (const list of document.querySelectorAll("ul, ol, [role=list], [role=feed], main div, main section")) {
        if (list.children.length < 4 || list.closest("nav, header, footer, dialog, [role=dialog], svg")) continue;
        const width = list.getBoundingClientRect().width;
        const kind = (el) => `${el.tagName} ${el.classList[0] ?? ""}`;
        const rows = [...list.children].filter((el) => kind(el) === kind(list.children[1])
          && el.getBoundingClientRect().width > width * 0.8 && words(el));
        const stacked = rows.slice(1).every((el, i) => el.getBoundingClientRect().top >= rows[i].getBoundingClientRect().bottom - 1);
        if (rows.length >= 4 && stacked && width > innerWidth * 0.3) add(list, rows, 1);
      }
    }
    return found.sort((a, b) => b.score - a.score)[0] ?? null;
  }

  // Visible words, one string per block, without code samples. Attributes and font names never get here.
  function textBlocks() {
    const blocks = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      let el = node.parentElement;
      if (!node.data.trim() || el.closest("script, style, noscript, template, code, pre, kbd, samp, textarea, [contenteditable=true]")) continue;
      if (!shown(el)) continue;
      while (el.parentElement && getComputedStyle(el).display === "inline") el = el.parentElement;
      blocks.set(el, (blocks.get(el) ?? "") + node.data);
    }
    return [...blocks].map(([el, text]) => ({ el, text: text.replace(/\s+/g, " ").trim() }));
  }

  window.__uuu = { color, colorsIn, toHsl, layers, shown, words, where, primaryList, textBlocks, hype: new RegExp(`\\b(?:${hype})\\b`, "gi"),
    scrollCue: new RegExp(`^\\P{L}*${scrollCue}\\P{L}*$`, "iu") };
}

function measureDesktop() {
  const { color, colorsIn, toHsl, layers, shown, words, where, primaryList, textBlocks, hype, scrollCue } = window.__uuu;
  const all = [...document.querySelectorAll("html, body, body *")].filter((el) => !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|OPTION)$/.test(el.tagName));
  const visible = new Set(all.filter(shown));
  const sample = (list, limit = 5) => list.slice(0, limit);

  // 1. Colors, 2. gradients and glows
  const used = new Map();
  const effects = [];
  const patterns = [];
  const note = (value, property, el) => {
    const c = color(value);
    if (!c || c.a < 0.2) return;
    const entry = used.get(c.hex) ?? { hex: c.hex, h: c.h, s: c.s, l: c.l, count: 0, visible: 0, at: [], properties: new Set() };
    entry.count++;
    entry.properties.add(property);
    if (visible.has(el)) { entry.visible++; if (entry.at.length < 3 && !entry.at.includes(where(el))) entry.at.push(where(el)); }
    used.set(c.hex, entry);
  };
  const inspect = (el, css, suffix) => {
    const hasText = suffix || [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
    const isShape = el instanceof SVGElement && el.tagName !== "svg" && el.tagName !== "g";
    if (hasText && !isShape) note(css.color, "color", el);
    note(css.backgroundColor, "background-color", el);
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      if (parseFloat(css[`border${side}Width`]) > 0 && css[`border${side}Style`] !== "none") note(css[`border${side}Color`], "border-color", el);
    }
    if (isShape) {
      if (el.tagName === "stop") note(css.stopColor, "stop-color", el);
      else { note(css.fill, "fill", el); note(css.stroke, "stroke", el); }
    }
    const at = where(el) + suffix;
    const seen = visible.has(el);
    if (css.backgroundImage.includes("gradient(")) {
      const stops = colorsIn(css.backgroundImage);
      const clipped = (css.backgroundClip || css.webkitBackgroundClip) === "text";
      const tile = parseFloat(css.backgroundSize);
      const grid = !css.backgroundImage.includes("repeating-") && css.backgroundSize.includes("px") && tile > 0 && tile <= 80
        && css.backgroundRepeat.includes("repeat") && stops.some((c) => c.a === 0) && el.getBoundingClientRect().width > 300;
      const plain = stops.every((c) => c.a < 0.05 || c.chroma < 0.12);
      const value = css.backgroundImage.slice(0, 140);
      for (const c of stops) note(c.hex, "gradient", el);
      if (clipped) effects.push({ rule: "C1", kind: "gradient text", at, value, visible: seen });
      else if (grid) effects.push({ rule: "L7", kind: "grid or dot background", at, value, visible: seen });
      else if (css.backgroundImage.includes("repeating-")) patterns.push({ kind: "hatching", at });
      else if (plain) patterns.push({ kind: "neutral fade", at });
      else effects.push({ rule: "C1", kind: "gradient", at, value, visible: seen });
    }
    if (css.boxShadow !== "none") {
      for (const layer of layers(css.boxShadow)) {
        const c = colorsIn(layer)[0];
        const blur = parseFloat(layer.replace(/(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|#[0-9a-f]+/gi, "").trim().split(/\s+/)[2]);
        if (c && blur >= 12 && c.a >= 0.08 && c.chroma >= 0.2) effects.push({ rule: "C1", kind: "colored glow", at, value: layer, visible: seen });
      }
    }
    const behind = css.backdropFilter ?? css.webkitBackdropFilter ?? "none";
    if (/blur\((?!0px)/.test(behind)) effects.push({ rule: "C1", kind: "glass blur", at, value: behind, visible: seen });
    const blurred = /blur\(([\d.]+)px\)/.exec(css.filter);
    if (blurred && Number(blurred[1]) >= 20) effects.push({ rule: "C1", kind: "blurred blob", at, value: css.filter, visible: seen });
  };
  const generated = [];
  for (const el of all) {
    inspect(el, getComputedStyle(el), "");
    for (const pseudo of ["::before", "::after"]) {
      const css = getComputedStyle(el, pseudo);
      if (css.content === "none" || css.content === "normal" || css.display === "none") continue;
      inspect(el, css, pseudo);
      if (visible.has(el) && /[^\s"]/.test(css.content)) generated.push({ el, text: css.content });
    }
  }
  for (const gradient of document.querySelectorAll("svg linearGradient, svg radialGradient")) {
    effects.push({ rule: "C1", kind: "SVG gradient", at: where(gradient), value: [...gradient.querySelectorAll("stop")].map((s) => color(getComputedStyle(s).stopColor)?.hex).join(" to "), visible: true });
  }
  let unreadableCanvas = 0;
  for (const chart of document.querySelectorAll("canvas")) {
    if (!visible.has(chart) || !chart.width || !chart.height) continue;
    try {
      const small = document.createElement("canvas");
      small.width = Math.min(200, chart.width);
      small.height = Math.min(200, chart.height);
      const pen = small.getContext("2d", { willReadFrequently: true });
      pen.imageSmoothingEnabled = false;
      pen.drawImage(chart, 0, 0, small.width, small.height);
      const { data } = pen.getImageData(0, 0, small.width, small.height);
      const seen = new Map();
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 200) continue;
        const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
        seen.set(key, (seen.get(key) ?? 0) + 1);
      }
      for (const [key, pixels] of seen) {
        if (pixels < 20) continue; // edges and antialiasing
        const rgb = [key >> 16, (key >> 8) & 255, key & 255];
        const { h, s, l } = toHsl(...rgb);
        const hex = "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join("");
        const entry = used.get(hex) ?? { hex, h, s, l, count: 0, visible: 0, at: [], properties: new Set() };
        entry.count++;
        entry.visible++;
        entry.properties.add("canvas");
        if (entry.at.length < 3) entry.at.push(where(chart));
        used.set(hex, entry);
      }
    } catch { unreadableCanvas++; }
  }

  // 3. Font sizes as drawn. Text in a scaled SVG counts at the size people see.
  const sizes = new Map();
  for (const el of visible) {
    const field = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(checkbox|radio|range|color|file|hidden)$/.test(el.type);
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if (!ownText && !field) continue;
    const scale = el instanceof SVGElement ? Math.abs(el.getScreenCTM?.()?.d ?? 1) : 1;
    const px = Math.round(parseFloat(getComputedStyle(el).fontSize) * scale);
    const entry = sizes.get(px) ?? { px, count: 0, at: where(el) };
    entry.count++;
    sizes.set(px, entry);
  }

  // 4. Numeric columns
  const NUMBER = /^[-+−(]?\s*(?:[$€£¥₩]|[A-Z]{3}\s)?\s*\d[\d,. ]*\)?\s*(?:%|[a-zµ]{1,4}|[KMGT]i?B|[€£¥₩]|[A-Z]{3})?$/;
  const NAMES = /\b(?:id|ids|phone|tel|zip|postcode|postal|order|invoice|sku|ref|code|http|status|response|year|version|port|room|no)\b|#/i;
  const measure = document.createElement("canvas").getContext("2d");
  const isMono = (css) => {
    measure.font = `${css.fontWeight} 40px ${css.fontFamily}`;
    return Math.abs(measure.measureText("iiii").width - measure.measureText("WWWW").width) < 0.5;
  };
  const columns = [];
  const namedColumns = [];
  for (const table of document.querySelectorAll("table, [role=table], [role=grid]")) {
    if (!visible.has(table) || (table.tagName !== "TABLE" && table.querySelector("table"))) continue;
    const rows = table.tagName === "TABLE" ? [...table.rows].map((row) => [...row.cells])
      : [...table.querySelectorAll("[role=row]")].map((row) => [...row.querySelectorAll("[role=cell], [role=gridcell], [role=columnheader], [role=rowheader]")]);
    const heads = rows.find((cells) => cells.length && cells.every((c) => c.tagName === "TH" || c.getAttribute("role") === "columnheader")) ?? [];
    const body = rows.filter((cells) => cells !== heads && cells.length && cells.every((c) => (c.colSpan ?? 1) === 1) && cells.some((c) => visible.has(c)));
    const width = Math.max(0, ...body.map((cells) => cells.length));
    for (let i = 0; i < width; i++) {
      const cells = body.map((row) => row[i]).filter((cell) => cell && !/^[\s—–-]*$/.test(words(cell)));
      const numeric = cells.filter((cell) => NUMBER.test(words(cell)));
      if (numeric.length < 2 || numeric.length < cells.length * 0.8) continue;
      const header = heads[i] ? words(heads[i]) : "";
      if (NAMES.test(header)) { namedColumns.push(header); continue; }
      const inner = (cell) => { let el = cell; while (el.children.length === 1 && words(el.children[0]) === words(cell)) el = el.children[0]; return el; };
      const right = numeric.filter((cell) => {
        const css = getComputedStyle(inner(cell));
        const box = cell.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(cell);
        const text = range.getBoundingClientRect();
        const pad = getComputedStyle(cell);
        const gapRight = box.right - parseFloat(pad.paddingRight) - text.right;
        const gapLeft = text.left - box.left - parseFloat(pad.paddingLeft);
        return /^(right|end|-webkit-right)$/.test(css.textAlign) || (gapRight <= 2 && gapLeft > 8);
      });
      const tabular = numeric.filter((cell) => {
        const css = getComputedStyle(inner(cell));
        return css.fontVariantNumeric.includes("tabular-nums") || css.fontFeatureSettings.includes("tnum") || isMono(css);
      });
      columns.push({ table: where(table).slice(0, 40), column: header || `column ${i + 1}`, cells: numeric.length, right: right.length, tabular: tabular.length });
    }
  }

  // 5. Pills in rows, 7. rows on the first screen
  const list = primaryList();
  const backdrop = (el) => {
    for (let up = el; up; up = up.parentElement) {
      const c = color(getComputedStyle(up).backgroundColor);
      if (c && c.a > 0.9) return c;
    }
    return color("#ffffff");
  };
  const contrast = (a, b) => (Math.max(a.luminance, b.luminance) + 0.05) / (Math.min(a.luminance, b.luminance) + 0.05);
  const NORMAL = /^(?:delivered|success(?:ful)?|succeeded|ok|okay|active|completed?|done|paid|healthy|online|normal|on time|enabled|published|live|up|ready|approved|resolved|passed|operational|confirmed|verified|in stock|2\d\d(?: ok)?)$/i;
  let badges = null;
  let firstScreen = null;
  if (list) {
    const isPill = (el) => {
      const text = words(el);
      const box = el.getBoundingClientRect();
      if (!text || text.length > 24 || box.height > 36 || /^(BUTTON|A|INPUT|SELECT|TD|TH|TR|CODE)$/.test(el.tagName) || el.closest("button, select")) return false;
      const css = getComputedStyle(el);
      const fill = color(css.backgroundColor);
      const filled = fill && fill.a > 0.05 && fill.hex !== backdrop(el.parentElement).hex;
      const outlined = ["Top", "Right", "Bottom", "Left"].every((side) => parseFloat(css[`border${side}Width`]) > 0 && color(css[`border${side}Color`])?.a > 0.05);
      return (filled || outlined) && parseFloat(css.borderTopLeftRadius) >= 3 && parseFloat(css.paddingLeft) >= 3;
    };
    const perRow = list.rows.map((row) => {
      const pills = [...row.querySelectorAll("*")].filter((el) => visible.has(el) && isPill(el));
      return pills.filter((el) => !pills.some((other) => other !== el && other.contains(el))).map(words);
    });
    badges = {
      rows: list.rows.length,
      rowsWithPill: perRow.filter((pills) => pills.length).length,
      pills: perRow.flat().length,
      rowsWithNormalPill: perRow.filter((pills) => pills.some((text) => NORMAL.test(text.replace(/^[^\p{L}\p{N}]+/u, "")))).length,
      texts: [...new Set(perRow.flat())].slice(0, 8),
    };

    scrollTo(0, 0);
    const fullyVisible = (row) => {
      const box = row.getBoundingClientRect();
      let [top, bottom] = [0, innerHeight];
      for (let up = row.parentElement; up && up !== document.body && up !== document.documentElement; up = up.parentElement) {
        if (getComputedStyle(up).overflowY === "visible") continue;
        const edge = up.getBoundingClientRect();
        top = Math.max(top, edge.top);
        bottom = Math.min(bottom, edge.bottom);
      }
      if (box.top < top - 1 || box.bottom > bottom + 1) return false;
      // Something may lie on top of it: a sticky bar, a banner, a sticky table head.
      const hit = [box.top + 3, box.bottom - 3].map((y) => document.elementFromPoint(box.left + box.width / 2, y));
      return hit.every((el) => !el || row.contains(el) || el.contains(row));
    };
    const top = list.rows[0].getBoundingClientRect().top;
    firstScreen = {
      list: where(list.container).slice(0, 60), rows: list.rows.length, fullRows: list.rows.filter(fullyVisible).length,
      firstRowTop: Math.round(top), rowHeight: Math.round(list.rows[0].getBoundingClientRect().height),
    };
  }

  // 6. Filled buttons. A selected tab or toggle is a state, not an action.
  const allFilled = [...document.querySelectorAll("button, a[href], input[type=submit], input[type=button], [role=button]")].filter((el) => {
    const box = el.getBoundingClientRect();
    if (!visible.has(el) || el.disabled || box.height < 24 || box.height > 80 || box.width > 480) return false;
    if (el.matches("[role=tab], [aria-pressed], [aria-selected=true], [aria-current], [aria-checked]")) return false;
    const fill = color(getComputedStyle(el).backgroundColor);
    return fill && fill.a > 0.9 && contrast(fill, backdrop(el.parentElement)) >= 3;
  });
  const belowFold = (el) => el.getBoundingClientRect().top >= innerHeight;
  const filled = allFilled.filter((el) => !belowFold(el) && el.getBoundingClientRect().bottom > 0);

  const SECTION = "section, [role=region]";
  const unwrapped = (el) => {
    const children = [...el.children].filter((child) => visible.has(child));
    return children.length === 1 && !children[0].matches(SECTION) ? unwrapped(children[0]) : el;
  };
  const pageBlocks = unwrapped(document.querySelector("main, [role=main]") ?? document.body);
  const sectionOf = (el) => {
    const section = el.closest(SECTION);
    if (section && !section.contains(pageBlocks)) return section;
    if (!pageBlocks.contains(el)) return el.closest("header, footer, nav, aside") ?? el.parentElement;
    let block = el;
    while (block !== pageBlocks && block.parentElement !== pageBlocks) block = block.parentElement;
    return block;
  };
  const filledBySection = new Map();
  for (const el of allFilled) filledBySection.set(sectionOf(el), [...(filledBySection.get(sectionOf(el)) ?? []), el]);
  const crowdedSections = [...filledBySection].filter(([, buttons]) => buttons.length > 1 && buttons.some(belowFold))
    .map(([section, buttons]) => {
      const heading = section.querySelector("h1, h2, h3, h4");
      return { section: heading ? where(heading) : where(section), count: buttons.length, buttons: buttons.slice(0, 6).map(where) };
    });

  const italicRunsByLine = (heading) => {
    const lines = [[]];
    const read = (parent) => {
      for (const node of parent.childNodes) {
        if (node.nodeType === 3 && node.data.trim()) lines.at(-1).push(/italic|oblique/.test(getComputedStyle(parent).fontStyle));
        if (node.nodeType !== 1 || !visible.has(node) && node.tagName !== "BR") continue;
        const block = !/^(inline|contents)/.test(getComputedStyle(node).display);
        if (node.tagName === "BR" || block) lines.push([]);
        read(node);
        if (block) lines.push([]);
      }
    };
    read(heading);
    return lines.filter((line) => line.length);
  };
  const splitHeadlines = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6, [role=heading]")].filter((el) => {
    if (!visible.has(el)) return false;
    const lines = italicRunsByLine(el);
    return lines.some(([startsItalic], i) => i > 0 && startsItalic && lines[i - 1].includes(false));
  });

  // 8. Emoji and sparkles, 9. hype
  const blocks = [...textBlocks(), ...generated];
  const matches = (pattern) => blocks.flatMap(({ el, text }) => (text.match(pattern) ?? []).map((found) => ({ found, at: where(el) })));
  const sparkleIcons = [...document.querySelectorAll('[class*="sparkle" i], [href*="sparkle" i], [data-icon*="sparkle" i]')].filter((el) => visible.has(el));

  // 11. Motion
  const motion = { moving: [], rules: [], reduced: false, unread: 0 };
  const seconds = (value) => Math.max(0, ...value.split(",").map((part) => parseFloat(part) * (part.trim().endsWith("ms") ? 0.001 : 1)));
  for (const el of all) {
    const css = getComputedStyle(el);
    if (css.animationName !== "none" && seconds(css.animationDuration) > 0) motion.moving.push(`${where(el)} animation ${css.animationName}`);
    else if (css.transitionProperty !== "none" && seconds(css.transitionDuration) > 0) motion.moving.push(`${where(el)} transition ${css.transitionProperty}`);
  }
  const walk = (rules, insideReduced) => {
    for (const rule of rules) {
      const reduced = insideReduced || (rule.media?.mediaText ?? "").includes("prefers-reduced-motion");
      if (reduced) motion.reduced = true;
      if (rule.style && !insideReduced) {
        const { style } = rule;
        const animated = style.animationName && !/^(none|initial)?$/.test(style.animationName);
        const moves = style.transitionDuration && seconds(style.transitionDuration) > 0;
        if (animated || moves || style.scrollBehavior === "smooth" || (style.animation || style.transition).includes("var(")) motion.rules.push(rule.selectorText ?? rule.cssText.slice(0, 60));
      }
      if (rule.styleSheet) { try { walk(rule.styleSheet.cssRules, reduced); } catch { motion.unread++; } }
      else if (rule.cssRules && !(rule instanceof CSSKeyframesRule)) walk(rule.cssRules, reduced);
    }
  };
  for (const sheet of [...document.styleSheets, ...(document.adoptedStyleSheets ?? [])]) {
    try { walk(sheet.cssRules, (sheet.media?.mediaText ?? "").includes("prefers-reduced-motion")); } catch { motion.unread++; }
  }
  motion.reducedInScript = [...document.scripts].some((script) => script.textContent.includes("prefers-reduced-motion"));
  motion.moving = [...new Set(motion.moving)];
  motion.rules = [...new Set(motion.rules)];

  return {
    title: document.title,
    colors: [...used.values()].map((entry) => ({ ...entry, properties: [...entry.properties] })),
    effects, patterns: sample(patterns, 8), unreadableCanvas,
    fontSizes: [...sizes.values()].sort((a, b) => a.px - b.px),
    columns, namedColumns, badges, firstScreen,
    filled: filled.map(where), crowdedSections, splitHeadlines: splitHeadlines.map(where),
    scrollCues: blocks.filter(({ text }) => scrollCue.test(text)).map(({ el, text }) => ({ found: text.replace(/^"|"$/g, ""), at: where(el) })),
    emoji: matches(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu).filter(({ found }) => found !== "✨"),
    glyphs: matches(/[✓✔✕✖✗★☆]/gu),
    sparkles: [...matches(/[✨✦✧🪄]/gu), ...sparkleIcons.map((el) => ({ found: "icon", at: where(el) }))],
    hype: matches(hype),
    motion: { ...motion, movingCount: motion.moving.length, moving: sample(motion.moving), ruleCount: motion.rules.length, rules: sample(motion.rules) },
  };
}

function measureOverflow() {
  const { shown, where } = window.__uuu;
  const root = document.documentElement;
  const limit = root.clientWidth;
  const over = Math.max(root.scrollWidth, document.body.scrollWidth) - limit;
  const scrolls = (el) => { // a table that scrolls inside its own box is fine
    for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
      if (getComputedStyle(up).overflowX !== "visible") return true;
    }
    return false;
  };
  const hidden = [root, document.body].some((el) => /hidden|clip/.test(getComputedStyle(el).overflowX));
  const wide = [...document.querySelectorAll("body *")].filter((el) => shown(el) && el.getBoundingClientRect().right > limit + 1 && !scrolls(el));
  const outermost = wide.filter((el) => !wide.includes(el.parentElement));
  return { width: innerWidth, overflow: Math.max(0, over), hidden, culprits: outermost.slice(0, 4).map((el) => `${where(el)} ends at ${Math.round(el.getBoundingClientRect().right)}px`) };
}

// Finds filters, reads their state, or uses one. Keys stay the same across a reload.
function filterControls({ use = null, read = null } = {}) {
  const { words, primaryList } = window.__uuu;
  const list = () => { const found = primaryList(); return { count: found?.rows.length ?? 0, text: found?.rows.map(words).join("\n") ?? "" }; };
  const NOT_FILTERS = /theme|dark|appearance|lang|locale|currency|time ?zone|per page|page size|density|country/i;
  const LIKELY = /filter|status|state|type|categor|endpoint|sort|tag|owner|assignee|priority/i;
  const labelText = (el) => [...(el.labels?.[0]?.querySelectorAll("*") ?? []), el.labels?.[0]].filter((n) => n && !n.contains(el) && !el.contains(n))
    .map((n) => n.textContent.trim()).find(Boolean) ?? [...(el.labels?.[0]?.childNodes ?? [])].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join(" ");
  const label = (el) => [el.id, el.getAttribute("name"), el.getAttribute("aria-label"), labelText(el), el.title].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  const inDataForm = (el) => { const form = el.closest("form"); return form && form.method !== "get" ? true : Boolean(form?.querySelector("input[type=password], input[type=email]")); };
  const usable = (el) => el.checkVisibility() && !el.disabled && !el.closest("dialog, [role=dialog]") && !inDataForm(el);
  const setValue = (el, value) => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, value); // the setter frameworks listen behind
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const controls = [];
  const add = (kind, name, state, act) => { if (!NOT_FILTERS.test(name)) controls.push({ kind, name, key: `${kind}:${name}`, state, act }); };

  for (const el of document.querySelectorAll("select")) {
    const next = [...el.options].find((option) => !option.selected && !option.disabled);
    if (usable(el) && !el.multiple && next) add("select", label(el) || "select", () => el.value, () => setValue(el, next.value));
  }
  const radios = Map.groupBy ? Map.groupBy([...document.querySelectorAll("input[type=radio][name]")].filter(usable), (el) => el.name) : new Map();
  for (const [name, group] of radios) {
    const next = group.find((el) => !el.checked);
    if (group.length > 1 && next) add("radio", name, () => group.find((el) => el.checked)?.value ?? "", () => next.click());
  }
  const isOn = (el) => el.getAttribute("aria-pressed") === "true" || el.getAttribute("aria-selected") === "true"
    || /(?:^|[\s_-])(?:active|selected|current|is-on)(?:$|\s)/.test(el.className);
  const groups = new Set([...document.querySelectorAll("[role=tab], button[aria-pressed], button[data-filter], button[data-status], button")].map((el) => el.parentElement));
  for (const parent of groups) {
    const buttons = [...parent.children].filter((el) => el.matches("button, [role=tab]") && !el.matches("a[href]") && usable(el));
    const marked = buttons.filter((el) => el.matches("[role=tab], [aria-pressed], [data-filter], [data-status]"));
    const startsWithAll = buttons.length > 1 && /^all\b/i.test(words(buttons[0]));
    const next = buttons.find((el) => !isOn(el) && !/^all\b/i.test(words(el))) ?? buttons.find((el) => !isOn(el));
    if (buttons.length < 2 || !next || (marked.length < 2 && !startsWithAll)) continue;
    add("buttons", parent.id || parent.getAttribute("aria-label") || words(buttons[0]), () => buttons.filter(isOn).map(words).join(","), () => next.click());
  }
  for (const el of document.querySelectorAll("input[type=search], input[type=text], input:not([type])")) {
    const name = label(el) || el.placeholder;
    if (!usable(el) || !(el.type === "search" || /search|filter/i.test(`${name} ${el.placeholder}`))) continue;
    // An identifier from the first row: the longest word with a digit in it, else the first word.
    const tokens = (list().text.split("\n")[0] ?? "").split(/\s+/);
    const token = tokens.filter((t) => /\d/.test(t) && /[a-z]/i.test(t)).sort((a, b) => b.length - a.length)[0] ?? tokens[0];
    if (token) add("search", name, () => el.value, () => setValue(el, token));
  }

  const describe = (c) => ({ kind: c.kind, name: c.name, key: c.key, state: c.state() });
  const wanted = controls.find((c) => c.key === (use ?? read));
  if (use && wanted) wanted.act();
  if (use || read) return { ...(wanted ? describe(wanted) : {}), found: Boolean(wanted), list: list(), place: location.pathname + location.search + location.hash };
  const rank = (c) => (c.kind === "search" ? 2 : LIKELY.test(c.name) || c.kind === "buttons" ? 0 : 1);
  return controls.sort((a, b) => rank(a) - rank(b)).map(describe);
}

// ---------------------------------------------------------------- B9, step by step

async function checkFilters(browser, url) {
  const page = await browser.open(url, DESKTOP);
  try {
    const controls = await page.run(filterControls);
    if (!controls.length) return { tested: false, reason: "no filter, tab group or search box found" };
    let best = null;
    for (const control of controls.slice(0, 4)) {
      if (best) await page.reload();
      const before = await page.run(filterControls, { read: control.key });
      let after = null;
      try { after = await page.run(filterControls, { use: control.key }); } catch { /* it navigated */ }
      for (let waited = 0; waited < 1200; waited += 100) {
        await new Promise((done) => setTimeout(done, 100));
        try { after = await page.run(filterControls, { read: control.key }); } catch { await page.settle().catch(() => {}); continue; }
        if (waited >= 300 && after.place !== before.place) break;
      }
      if (!after) continue;
      const listChanged = after.list.text !== before.list.text;
      const attempt = { control, before, after, listChanged, urlChanged: after.place !== before.place };
      if (!best || listChanged) best = attempt;
      if (listChanged) break;
      if (best === attempt && attempt.urlChanged) break;
    }
    if (!best) return { tested: false, reason: "the filter could not be used" };
    const { control, before, after, listChanged, urlChanged } = best;
    if (!listChanged && !urlChanged) return { tested: false, reason: `using "${control.name}" changed neither the list nor the URL` };

    // Same state in the control, and a list that is still filtered.
    const kept = (now) => now.found && now.state === after.state
      && (after.list.count === before.list.count || now.list.count !== before.list.count);
    const link = page.url();
    await page.reload();
    const afterReload = kept(await page.run(filterControls, { read: control.key }));
    // A clean profile proves the URL holds the state, not localStorage or the browser's own form memory.
    const other = await browser.open(link, DESKTOP);
    const afterShare = kept(await other.run(filterControls, { read: control.key }));
    await other.close();
    return {
      tested: true, control: `${control.kind} "${control.name}"`, kind: control.kind, from: before.state, to: after.state,
      rowsBefore: before.list.count, rowsAfter: after.list.count, urlChanged, url: after.place, afterReload, afterShare,
      persisted: urlChanged && afterReload && afterShare,
    };
  } finally { await page.close(); }
}

// ---------------------------------------------------------------- turning measurements into checks

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const check = (id, rule, title, status, summary, evidence = [], data = {}) => ({ id, rule, title, status, summary, evidence, data });
const round2 = (n) => Math.round(n * 100) / 100;

function purpleCheck(colors, seenIn) {
  const purple = colors.filter(isPurple).sort((a, b) => b.visible - a.visible || b.count - a.count);
  return check("purple", "C1", "Purple hues", purple.length ? "flag" : "pass",
    purple.length ? `${plural(purple.length, "purple")}: ${purple.slice(0, 5).map((c) => c.hex).join(", ")}` : `none in ${plural(colors.length, "color")}${seenIn}`,
    purple.slice(0, 8).map((c) => `${c.hex} (hue ${Math.round(c.h)}, saturation ${Math.round(c.s * 100)}%) ${c.properties.join(", ")}, ${c.visible ? `on ${c.at.join("; ")}` : "not visible at load"}`),
    { colors: purple.map((c) => ({ hex: c.hex, hue: Math.round(c.h), saturation: round2(c.s), lightness: round2(c.l), uses: c.count, visibleUses: c.visible, properties: c.properties })) });
}

function textChecks({ emoji, glyphs, sparkles, hype }) {
  const show = (list) => list.slice(0, 6).map(({ found, at }) => `${found} in ${at}`);
  return [
    check("emoji", "K5", "Emoji in UI text", emoji.length ? "flag" : glyphs.length ? "info" : "pass",
      emoji.length ? `${emoji.length} found` : glyphs.length ? `no emoji, ${plural(glyphs.length, "typed glyph")} standing in for icons` : "none",
      show([...emoji, ...glyphs]), { emoji: emoji.length, glyphs: glyphs.length }),
    check("sparkles", "K6", "Sparkles", sparkles.length ? "flag" : "pass", sparkles.length ? `${sparkles.length} found` : "none", show(sparkles), { count: sparkles.length }),
    check("hype", "M3", "Hype words", hype.length ? "flag" : "pass",
      hype.length ? [...new Set(hype.map(({ found }) => found.toLowerCase()))].join(", ") : "none", show(hype), { count: hype.length }),
  ];
}

function sizeCheck(sizes, mode, label) {
  const limit = mode === "operate" || !mode ? 4 : 5;
  if (!sizes.length) return check("font-sizes", "T1", "Font sizes", "skip", `none ${label}`);
  return check("font-sizes", "T1", "Font sizes", sizes.length > limit ? "flag" : "pass",
    `${sizes.length} ${label}: ${sizes.map((s) => s.px).join(", ")}px (limit ${limit})`,
    sizes.length > limit ? sizes.map((s) => `${s.px}px on ${plural(s.count, "element")}, first ${s.at}`) : [],
    { count: sizes.length, sizes: sizes.map(({ px, count }) => ({ px, count })) });
}

function ornamentChecks({ splitHeadlines, scrollCues }) {
  return [
    check("headline-split", "T5", "Italic line in a headline", splitHeadlines.length ? "flag" : "pass",
      splitHeadlines.length ? `${plural(splitHeadlines.length, "headline")} broken so a later line can turn italic` : "none", splitHeadlines.slice(0, 6), { count: splitHeadlines.length }),
    check("scroll-cue", "K11", "Scroll cues", scrollCues.length ? "flag" : "pass", scrollCues.length ? `${scrollCues.length} found` : "none",
      scrollCues.slice(0, 6).map(({ found, at }) => `${found} in ${at}`), { count: scrollCues.length }),
  ];
}

function browserChecks(page, { css, overflow, filters, mode }) {
  const checks = [purpleCheck(page.colors, page.unreadableCanvas ? `, ${plural(page.unreadableCanvas, "canvas", "canvases")} could not be read` : "")];

  const kinds = [...new Set(page.effects.map((e) => e.kind))];
  checks.push(check("effects", "C1", "Gradients and glows", page.effects.length ? "flag" : page.patterns.length ? "info" : "pass",
    page.effects.length ? kinds.map((kind) => `${kind} ×${page.effects.filter((e) => e.kind === kind).length}`).join(", ")
      : page.patterns.length ? `none, apart from ${[...new Set(page.patterns.map((p) => p.kind))].join(" and ")} (allowed for data and scroll edges)` : "none",
    page.effects.length ? page.effects.slice(0, 6).map((e) => `[${e.rule}] ${e.kind} on ${e.at}${e.visible ? "" : ", not visible at load"}: ${e.value}`) : page.patterns.map((p) => `${p.kind} on ${p.at}`),
    { effects: page.effects.length, allowed: page.patterns.length }));

  checks.push(sizeCheck(page.fontSizes, mode, "drawn"));

  const loose = page.columns.filter((c) => c.right < c.cells || c.tabular < c.cells);
  checks.push(check("numeric-cells", "T3", "Numeric columns", !page.columns.length ? "skip" : loose.length ? "flag" : "pass",
    !page.columns.length ? "no numeric column found"
      : loose.length ? `${loose.length} of ${plural(page.columns.length, "column")} off: ${loose.map((c) => c.column).join(", ")}`
        : `${page.columns.map((c) => c.column).join(", ")}: right-aligned, equal-width digits`,
    loose.map((c) => `${c.column}: ${c.right} of ${c.cells} cells right-aligned, ${c.tabular} of ${c.cells} with tabular-nums or a monospace face`),
    { columns: page.columns, treatedAsNames: page.namedColumns }));

  const b = page.badges;
  const badgeFault = b && (b.rowsWithNormalPill >= 2 || (b.rows >= 4 && b.rowsWithPill / b.rows >= 0.8));
  checks.push(check("badges", "K2", "Badges in rows", !b ? "skip" : badgeFault ? "flag" : "pass",
    !b ? "no list found" : `${b.rowsWithPill} of ${plural(b.rows, "row")} carry a pill, ${b.rowsWithNormalPill} of them for a normal state`,
    badgeFault ? [`pill texts: ${b.texts.join(", ")}`] : [], b ?? {}));

  checks.push(check("primary-buttons", "K1", "Filled buttons, first screen", page.filled.length > 1 ? "flag" : "pass",
    plural(page.filled.length, "filled button"), page.filled.length > 1 ? page.filled.slice(0, 6) : [], { count: page.filled.length, buttons: page.filled.slice(0, 12) }));

  const f = page.firstScreen;
  const tooFew = f && f.fullRows < Math.min(MIN_ROWS, f.rows);
  checks.push(check("first-screen-rows", "budget", "Rows on the first screen", !f ? "skip" : !tooFew ? "pass" : mode === "operate" ? "flag" : "info",
    !f ? "no list found" : `${f.fullRows} full of ${f.rows} at 1440×900${tooFew ? `, ${MIN_ROWS} needed on an Operate screen${mode ? "" : " (pass --mode operate to flag it)"}` : ""}`,
    tooFew ? [`${f.list}: first row starts at ${f.firstRowTop}px, rows are ${f.rowHeight}px. Compress header, then KPI strip, then chart height`] : [], f ?? {}));

  checks.push(...textChecks(page));

  const evidence = [];
  if (filters.tested) {
    evidence.push(`${filters.control}: "${filters.from}" to "${filters.to}", list ${filters.rowsBefore} to ${plural(filters.rowsAfter, "row")}`);
    evidence.push(`URL ${filters.urlChanged ? `became ${filters.url}` : "did not change"}, ${filters.afterReload ? "kept" : "lost"} on reload, ${filters.afterShare ? "kept" : "lost"} when the link is opened in a clean profile`);
  }
  const searchOnly = filters.tested && filters.kind === "search" && !filters.persisted;
  checks.push(check("url-state", "B9", "Filter survives reload", !filters.tested ? "skip" : filters.persisted ? "pass" : searchOnly ? "info" : "flag",
    !filters.tested ? filters.reason
      : filters.persisted ? "yes, the URL holds it"
        : searchOnly ? "search text is not in the URL: right for private text, a fault for IDs"
          : filters.urlChanged ? "no, the URL changes but the page does not read it back" : "no, the URL never changes",
    evidence, filters));

  const m = page.motion;
  const cssMoves = /@keyframes|(?:^|[;{\s])(?:animation|transition)(?:-duration)?\s*:(?!\s*(?:none|0s?)\b)/.test(css);
  const moves = m.movingCount > 0 || m.ruleCount > 0 || (m.unread > 0 && cssMoves);
  const reduced = m.reduced || m.reducedInScript || css.includes("prefers-reduced-motion");
  checks.push(check("reduced-motion", "B8", "Reduced motion", !moves || reduced ? "pass" : "flag",
    !moves ? "no CSS animation or transition, so no rule is needed" : reduced ? "motion present, prefers-reduced-motion handled" : "motion present, no prefers-reduced-motion rule",
    moves && !reduced ? [...m.moving, ...m.rules.map((rule) => `rule ${rule}`)].slice(0, 6) : [],
    { hasMotion: moves, handled: reduced, movingElements: m.movingCount, motionRules: m.ruleCount }));

  const wide = overflow.filter((o) => o.overflow > 1);
  const masked = overflow.filter((o) => o.overflow <= 1 && o.hidden && o.culprits.length);
  checks.push(check("overflow", "blocker", "Sideways overflow", wide.length ? "flag" : masked.length ? "info" : "pass",
    wide.length ? wide.map((o) => `${o.overflow}px too wide at ${o.width}px`).join(", ")
      : masked.length ? `none, but overflow-x is hidden at ${masked.map((o) => `${o.width}px`).join(", ")} and content runs past the edge` : "none at 1440px or 320px",
    [...wide, ...masked].flatMap((o) => o.culprits.map((c) => `${o.width}px: ${c}`)),
    { widths: overflow.map(({ width, overflow: px, hidden }) => ({ width, overflow: px, hidden })) }));

  const crowded = page.crowdedSections;
  checks.push(check("section-buttons", "K1", "Filled buttons, per section", crowded.length ? "flag" : "pass",
    crowded.length ? `${plural(crowded.length, "section")} below the fold with more than one` : "no section below the fold has more than one",
    crowded.slice(0, 6).map(({ section, count, buttons }) => `${section}: ${count} filled, ${buttons.join("; ")}`), { sections: crowded }));
  checks.push(...ornamentChecks(page));
  return checks;
}

// ---------------------------------------------------------------- without a browser

function hslOf(text) {
  const hex = /^#([0-9a-f]{3,8})$/i.exec(text)?.[1];
  const numbers = text.match(/[\d.]+/g)?.map(Number) ?? [];
  if (/^hsla?\(/i.test(text)) return numbers.length >= 3 ? { h: numbers[0] % 360, s: numbers[1] / 100, l: numbers[2] / 100 } : null;
  let rgb;
  if (hex) {
    if (hex.length === 5 || hex.length === 7) return null;
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  } else rgb = numbers.slice(0, 3);
  if (rgb.length < 3) return null;
  const [r, g, b] = rgb.map((n) => n / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const d = max - min;
  const l = (max + min) / 2;
  return {
    h: d === 0 ? 0 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4),
    s: d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l,
  };
}

async function staticChecks({ target, file, mode }) {
  let html;
  if (file) html = readFileSync(file, "utf8");
  else {
    const response = await fetch(target);
    if (!response.ok) throw new Error(`${target} answered ${response.status}`);
    html = await response.text();
  }
  let css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
  css += [...html.matchAll(/\sstyle="([^"]*)"/gi)].map((m) => `x{${m[1]}}`).join("\n");
  if (file) {
    for (const [tag] of html.matchAll(/<link\b[^>]*stylesheet[^>]*>/gi)) {
      const href = /href=["']?([^"'\s>]+)/i.exec(tag)?.[1] ?? "";
      const sheet = path.resolve(path.dirname(file), href.replace(/^\//, "").split(/[?#]/)[0]);
      if (!/^(?:https?:)?\/\//.test(href) && existsSync(sheet) && statSync(sheet).isFile()) css += `\n${readFileSync(sheet, "utf8")}`;
    }
  }
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const text = html.replace(/<(script|style|template|noscript|code|pre|textarea|head)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  const found = (pattern) => [...text.matchAll(pattern)].map((m) => ({ found: m[0], at: `"${text.slice(Math.max(0, m.index - 20), m.index + 30).trim()}"` }));

  const markup = html.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript|code|pre|textarea|head)\b[\s\S]*?<\/\1>|&#?\w+;/gi, " ");
  const startsItalic = (line) => /^\s*(?:<\/?span\b[^>]*>\s*)*<(?:em|i)\b[^>]*>\s*[^<\s]/i.test(line);
  const hasUpright = (line) => /\S/.test(line.replace(/<(em|i)\b[\s\S]*?<\/\1>/gi, "").replace(/<[^>]*>/g, ""));
  const splitHeadlines = [...markup.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .filter(([, , inner]) => inner.split(/<br\s*\/?>/i).some((line, i, lines) => i > 0 && startsItalic(line) && hasUpright(lines[i - 1])))
    .map(([, tag, inner]) => `${tag} "${inner.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 32)}"`);
  const scrollCues = [...markup.matchAll(new RegExp(`>([^\\p{L}<>]*${SCROLL_CUE}[^\\p{L}<>]*)<`, "giu"))].map((m) => ({ found: m[1].trim(), at: "the source" }));

  const colors = new Map();
  for (const [value] of css.matchAll(/#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*\)/gi)) {
    const hsl = hslOf(value);
    if (!hsl) continue;
    const entry = colors.get(value) ?? { hex: value, ...hsl, count: 0, visible: 0, at: [], properties: ["stylesheet"] };
    entry.count++;
    colors.set(value, entry);
  }
  const gradients = [...css.matchAll(/(repeating-)?(?:linear|radial|conic)-gradient\(/g)].filter((m) => !m[1]);
  const glass = css.match(/backdrop-filter\s*:\s*blur/g) ?? [];
  const sizes = new Map();
  for (const [, number, unit] of css.matchAll(/(?:font-size\s*:|font\s*:[^;{}]*?\s)\s*([\d.]+)(px|rem)\b/g)) {
    const px = Math.round(Number(number) * (unit === "rem" ? 16 : 1));
    sizes.set(px, { px, count: (sizes.get(px)?.count ?? 0) + 1, at: "the stylesheet" });
  }
  const moves = /(?:^|[;{\s])(?:animation|transition)(?:-duration)?\s*:(?!\s*(?:none|0s?)\b)/.test(css);
  const reduced = html.includes("prefers-reduced-motion") || css.includes("prefers-reduced-motion");
  const effects = gradients.length + glass.length;
  const skip = (id, rule, title) => check(id, rule, title, "skip", "needs a browser");
  return [
    purpleCheck([...colors.values()], " written in the CSS"),
    check("effects", "C1", "Gradients and glows", effects ? "flag" : "pass", effects ? `${plural(gradients.length, "gradient")}, ${glass.length} glass blur, in the CSS` : "none in the CSS", [], { effects }),
    sizeCheck([...sizes.values()].sort((a, b) => a.px - b.px), mode, "written in the CSS"),
    skip("numeric-cells", "T3", "Numeric columns"),
    skip("badges", "K2", "Badges in rows"),
    skip("primary-buttons", "K1", "Filled buttons, first screen"),
    skip("first-screen-rows", "budget", "Rows on the first screen"),
    ...textChecks({ emoji: found(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu).filter((m) => m.found !== "✨"), glyphs: found(/[✓✔✕✖✗★☆]/gu), sparkles: found(/[✨✦✧🪄]/gu), hype: found(new RegExp(`\\b(?:${HYPE})\\b`, "gi")) }),
    skip("url-state", "B9", "Filter survives reload"),
    check("reduced-motion", "B8", "Reduced motion", !moves || reduced ? "pass" : "flag",
      !moves ? "no CSS animation or transition, so no rule is needed" : reduced ? "motion present, prefers-reduced-motion handled" : "motion present, no prefers-reduced-motion rule", [], { hasMotion: moves, handled: reduced }),
    skip("overflow", "blocker", "Sideways overflow"),
    skip("section-buttons", "K1", "Filled buttons, per section"),
    ...ornamentChecks({ splitHeadlines, scrollCues }),
  ];
}

// ---------------------------------------------------------------- output

function printReport(report) {
  const marks = { flag: "FLAG", info: "note", pass: "ok", skip: "skip" };
  console.log(`uuu lint: ${report.target}`);
  console.log(`${report.engine === "browser" ? `1440×900 and 320px, ${report.driver}` : "source only, nothing rendered"}, mode ${report.mode ?? "not given"}, ${(report.durationMs / 1000).toFixed(1)}s\n`);
  for (const c of report.checks) {
    console.log(`${marks[c.status].padEnd(5)} ${c.rule.padEnd(8)} ${c.title.padEnd(29)} ${c.summary}`);
    if (c.status !== "pass") for (const line of c.evidence) console.log(`${" ".repeat(15)}- ${line}`);
  }
  for (const line of report.notes) console.log(`\nNote: ${line}`);
  const { flag, skip } = report.summary;
  console.log(`\n${flag ? `${plural(flag, "lead")} to check on the screen. Read the rule's "Leave it when" first.` : "Nothing flagged. That covers only what a script can measure."}${skip ? ` ${skip} skipped: list them under Not checked.` : ""}`);
}

function printQuiet({ checks, engine, summary }) {
  for (const c of checks.filter(({ status }) => status === "flag")) {
    console.log(`FLAG ${c.rule} ${c.title}: ${c.summary}`);
    for (const line of c.evidence) console.log(`  - ${line}`);
  }
  const rulesOf = (status) => [...new Set(checks.filter((c) => c.status === status).map((c) => c.rule))].join(", ");
  const counts = [`${summary.flag} flagged`, `${summary.pass} ok`];
  if (summary.info) counts.push(`${plural(summary.info, "note")} (${rulesOf("info")})`);
  if (summary.skip) counts.push(`${summary.skip} skipped (${rulesOf("skip")})`);
  if (engine === "static") counts.push("source only, nothing rendered");
  console.log(counts.join(", "));
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const started = Date.now();
  const report = { tool: "uuu-lint", target: options.file ?? options.target, mode: options.mode, engine: "browser", driver: null, durationMs: 0, summary: {}, checks: [], notes: [] };

  const browser = options.static ? { problem: "--static was given" } : await openBrowser();
  if (browser.problem) {
    report.engine = "static";
    report.checks = await staticChecks(options);
    report.notes.push(`${browser.problem}, so only the source was read.${options.static ? "" : ` For the full check, ${browser.advice}.`}`);
  } else {
    report.driver = browser.label;
    let server = null;
    try {
      server = options.file ? await serveFile(options.file) : null;
      const url = server?.url ?? options.target;
      const [desktop, narrow, filters] = await Promise.all([
        browser.open(url, DESKTOP).then(async (page) => ({ overflow: await page.run(measureOverflow), page: await page.run(measureDesktop), css: await page.css() })),
        browser.open(url, NARROW).then((page) => page.run(measureOverflow)),
        options.interact ? checkFilters(browser, url).catch((error) => ({ tested: false, reason: `the filter test stopped: ${String(error.message).split("\n")[0]}` }))
          : { tested: false, reason: "--no-interact was given" },
      ]);
      report.checks = browserChecks(desktop.page, { css: desktop.css, overflow: [desktop.overflow, narrow], filters, mode: options.mode });
    } finally {
      await browser.close().catch(() => {});
      server?.close();
    }
  }
  report.durationMs = Date.now() - started;
  for (const status of ["flag", "info", "pass", "skip"]) report.summary[status] = report.checks.filter((c) => c.status === status).length;
  if (options.json) console.log(JSON.stringify(report, null, 2));
  else if (options.quiet) printQuiet(report);
  else printReport(report);
}

main().catch((error) => {
  console.error(`Could not check the page: ${error.message}`);
  process.exitCode = 1;
});
