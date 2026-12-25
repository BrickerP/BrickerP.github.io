import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RESUME_VARIANTS, assertAccessibleResume } from './verify-resume.mjs';
import { escapeHtml, readPublicProfile } from './generate-about.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const HTTP_ORIGIN = process.env.URL;
const publicProfile = await readPublicProfile();

async function read(relativePath) {
  return readFile(path.join(DIST, relativePath), 'utf8');
}

function assertPng(buffer, name) {
  assert.equal(buffer.subarray(1, 4).toString('ascii'), 'PNG', `${name}: invalid PNG signature`);
  assert.equal(buffer.readUInt32BE(16), 1200, `${name}: width must be 1200px`);
  assert.equal(buffer.readUInt32BE(20), 630, `${name}: height must be 630px`);
}

const POSITIONING = escapeHtml(publicProfile.summary);

/** Visible text of an HTML document: tags are removed until none remain, then whitespace collapses. */
function visibleText(html) {
  let text = html;
  let previous;
  do {
    previous = text;
    text = text.replace(/<[^>]*>/g, '');
  } while (text !== previous);
  return text.replace(/\s+/g, ' ');
}

const home = await read('index.html');
assert.match(home, /<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/["']/i, 'dist landing canonical');
assert.ok(visibleText(home).includes(POSITIONING), 'dist landing must carry the one-line positioning');
assert.match(home, /"@type"\s*:\s*"WebSite"/, 'dist landing WebSite JSON-LD');
// Dist landing may load the hashed double-pendulum chunk only — never the film bundle.
const homeScriptSrcs = [...home.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map((m) => m[1]);
assert.ok(homeScriptSrcs.length === 1, `dist landing must load exactly one module script, got ${homeScriptSrcs.join(', ') || '(none)'}`);
assert.match(homeScriptSrcs[0], /(?:\.?\.?\/)?assets\/[^"']+\.js$/i, 'dist landing script must be a built assets/*.js chunk');
assert.match(home, /id=["']pendulum-outer["']/i, 'dist landing must keep the double-pendulum outer bob');
assert.match(home, /id=["']pendulum-twin-outer["']/i, 'dist landing must keep the twin pendulum');
assert.match(home, /id=["']pendulum-reset["']/i, 'dist landing must keep the pendulum reset control');
assert.match(home, /id=["']pendulum-delta["']/i, 'dist landing must keep the Δθ control');
assert.doesNotMatch(home, /id=["']orbit-body["']|src\/orbit\.ts/i, 'dist landing must not keep the Kepler orbit');
const homeChunkPath = path.join(DIST, homeScriptSrcs[0].replace(/^\//, '').replace(/^\.\//, ''));
const homeChunk = await readFile(homeChunkPath, 'utf8');
assert.doesNotMatch(homeChunk, /WebGLRenderer|REVISION.*three/i, 'dist landing chunk must not be the Three.js film runtime');
assert.match(homeChunk, /prefers-reduced-motion/, 'dist landing chunk must still honor reduced motion');
// The landing module is the pendulum plus the living-notebook pieces (paper, margins, pens): a few
// tens of kilobytes at most. The film runtime is ~700 KB, so this still catches it leaking in.
assert.ok(homeChunk.length < 32_000, `dist landing chunk too large (${homeChunk.length} bytes)`);
assert.match(home, /<a\b[^>]*href=["']\/beijing-loop\/["']/i, 'dist landing must keep the film reachable');
assert.match(
  home,
  /<h3><a href=["']https:\/\/brickerp\.github\.io\/ai-usage-report\/["']>The[\s\S]*?Compute Ledger[\s\S]*?<\/a><\/h3>/i,
  'dist landing must expose The Compute Ledger at its canonical public URL',
);
assert.match(home, /id=["']contact["']/i, 'dist landing must keep #contact');

const film = await read('beijing-loop/index.html');
assert.match(film, /<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/beijing-loop\/["']/i, 'dist film canonical');
assert.match(film, /"@type"\s*:\s*"CreativeWork"/, 'dist film CreativeWork JSON-LD');
assert.match(film, /<script\b[^>]*type=["']module["'][^>]*src=["'](?:\.\.\/|\/)assets\/[^"']+\.js["']/i, 'dist film must load the built runtime bundle');

const hire = await read('hire/index.html');
for (const page of [home, hire]) {
  assert.ok(page.includes('href="https://brickerp.github.io/agent-tool-sense/"'), 'dist must link the Agent Tool Sense report');
  assert.ok(page.includes('href="https://github.com/BrickerP/agent-tool-sense"'), 'dist must link Agent Tool Sense open data');
}
assert.match(hire, /name=["']robots["'][^>]*content=["']index,follow["']/i, 'dist hire robots');
assert.match(hire, /<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/hire\/["']/i, 'dist hire canonical');
assert.match(hire, /property=["']og:url["'][^>]*content=["']https:\/\/brickerp\.github\.io\/hire\/["']/i, 'dist hire og:url');
assert.match(hire, /property=["']og:image["'][^>]*content=["']https:\/\/brickerp\.github\.io\/hire\/og\.png["']/i, 'dist hire og:image');
assert.match(hire, /name=["']twitter:image["'][^>]*content=["']https:\/\/brickerp\.github\.io\/hire\/og\.png["']/i, 'dist hire twitter:image');
assert.doesNotMatch(hire, /noindex/i, 'dist hire must be indexable');
assert.doesNotMatch(hire, /http-equiv=["']refresh["']/i, 'dist hire must not redirect');
assert.doesNotMatch(hire, /location\.replace\(/, 'dist hire must not script-redirect');
assert.match(hire, /US Permanent Resident/, 'dist hire must state work authorization');
assert.ok(hire.includes('href="https://www.linkedin.com/in/yupeng-lu-41b269454/"'), 'built hiring page must link to the current LinkedIn profile');
assert.doesNotMatch(hire, /tel:/i, 'dist hire must not publish a phone number');
assert.match(home, /href=["']\/hire\/["']/i, 'dist landing must link the recruiter page');

const about = await read('about/index.html');
assert.match(about, /<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/about\/["']/i, 'dist about canonical');
assert.match(about, /(?:property=["']og:image["'][^>]*content|content)=["']https:\/\/brickerp\.github\.io\/profile-preview\.png["']/i, 'dist about profile image');
assert.match(about, /"@type"\s*:\s*"ProfilePage"/, 'dist about ProfilePage JSON-LD');

const sheet = await read('work/quant/index.html');
assert.match(sheet, /<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/work\/quant\/["']/i, 'dist technical sheet canonical');
assert.match(sheet, /"@type"\s*:\s*"TechArticle"/, 'dist technical sheet TechArticle JSON-LD');
assert.match(sheet, /<!-- PROGRAMME:STYLE:START -->\s*<style>/, 'dist technical sheet must inline the programme stylesheet');
assert.match(sheet, /href=["']\/work\/quant\/architecture\/["']/i, 'dist technical sheet must link the architecture hub');

const architecture = await read('work/quant/architecture/index.html');
assert.match(architecture, /<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/work\/quant\/architecture\/["']/i, 'dist architecture hub canonical');
assert.match(architecture, /"@type"\s*:\s*"TechArticle"/, 'dist architecture hub TechArticle JSON-LD');
assert.match(architecture, /<!-- PROGRAMME:STYLE:START -->\s*<style>/, 'dist architecture hub must inline the programme stylesheet');
assert.match(architecture, /quant-trading\/blob\/develop\/docs\/architecture\/README\.md/, 'dist architecture hub must link the source README');
assert.match(architecture, /href=["']fig-01-92d444f\.png["']/, 'dist architecture hub must link Fig.01');
assert.match(architecture, /href=["']fig-06-cfa3bc9\.png["']/, 'dist architecture hub must link Fig.06');

const leanSheet = await read('work/lean-ledger/index.html');
assert.match(leanSheet, /<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/work\/lean-ledger\/["']/i, 'dist lean-ledger sheet canonical');
assert.match(leanSheet, /"@type"\s*:\s*"TechArticle"/, 'dist lean-ledger sheet TechArticle JSON-LD');
assert.match(leanSheet, /<!-- PROGRAMME:STYLE:START -->\s*<style>/, 'dist lean-ledger sheet must inline the programme stylesheet');
assert.match(leanSheet, /href=["']https:\/\/github\.com\/BrickerP\/ai-usage-report["']/i, 'dist lean-ledger sheet must link ai-usage-report');

const redirect = await read('poe2/guides/classes-explained.html');
assert.match(redirect, /name=["']robots["'][^>]*content=["']noindex,follow["']/i, 'nested redirect robots');
assert.match(redirect, /rel=["']canonical["'][^>]*href=["']https:\/\/brickerp\.github\.io\/poe2-build-lab\/guides\/classes-explained\.html["']/i, 'nested redirect canonical');
assert.match(redirect, /http-equiv=["']refresh["'][^>]*content=["']0; url=https:\/\/brickerp\.github\.io\/poe2-build-lab\/guides\/classes-explained\.html["']/i, 'nested redirect refresh');

assert.doesNotMatch(film, /name=["']robots["']/i, 'film page must be indexable, not a redirect stub');
assert.doesNotMatch(film, /http-equiv=["']refresh["']/i, 'film page must not redirect');

for (const image of ['social-preview.png', 'profile-preview.png', 'hire/og.png', 'work/lean-ledger/og.png']) {
  assertPng(await readFile(path.join(DIST, image)), `dist/${image}`);
}
for (const variant of RESUME_VARIANTS) {
  const relative = path.relative('public', variant.output);
  assertAccessibleResume(await readFile(path.join(DIST, relative)), `dist/${relative}`, variant);
}

if (HTTP_ORIGIN) {
  const cases = [
    { pathname: '/', type: /^text\/html\b/i, body: /"WebSite"/, positioning: true },
    {
      pathname: '/hire/',
      type: /^text\/html\b/i,
      body: /index,follow[\s\S]*https:\/\/brickerp\.github\.io\/hire\/[\s\S]*\/hire\/og\.png[\s\S]*US Permanent Resident/,
      absent: /noindex|http-equiv=["']refresh["']|tel:/i,
    },
    { pathname: '/about/', type: /^text\/html\b/i, body: /profile-preview\.png/ },
    { pathname: '/work/quant/', type: /^text\/html\b/i, body: /"TechArticle"[\s\S]*Cron removed/ },
    { pathname: '/work/quant/architecture/', type: /^text\/html\b/i, body: /Fig\.01[\s\S]*fig-06-cfa3bc9\.png/ },
    { pathname: '/work/lean-ledger/', type: /^text\/html\b/i, body: /"TechArticle"[\s\S]*3901d7e/ },
    { pathname: '/work/lean-ledger/og.png', type: /^image\/png\b/i, png: true },
    {
      pathname: '/beijing-loop/',
      type: /^text\/html\b/i,
      body: /"CreativeWork"[\s\S]*https:\/\/brickerp\.github\.io\/beijing-loop\//,
    },
    {
      pathname: '/poe2/guides/classes-explained.html',
      type: /^text\/html\b/i,
      body: /noindex,follow[\s\S]*poe2-build-lab\/guides\/classes-explained\.html/,
    },
    { pathname: '/social-preview.png', type: /^image\/png\b/i, png: true },
    { pathname: '/profile-preview.png', type: /^image\/png\b/i, png: true },
    ...RESUME_VARIANTS.map((variant) => ({
      pathname: `/${path.relative('public', variant.output)}`,
      type: /^application\/pdf\b/i,
      resume: variant,
    })),
  ];
  for (const definition of cases) {
    const response = await fetch(new URL(definition.pathname, HTTP_ORIGIN));
    assert.equal(response.status, 200, `${definition.pathname}: expected HTTP 200`);
    assert.match(response.headers.get('content-type') ?? '', definition.type, `${definition.pathname}: wrong content type`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (definition.png) assertPng(bytes, definition.pathname);
    if (definition.resume) assertAccessibleResume(bytes, definition.pathname, definition.resume);
    if (definition.positioning) assert.ok(visibleText(bytes.toString('utf8')).includes(POSITIONING), `${definition.pathname}: positioning drift`);
    if (definition.body) assert.match(bytes.toString('utf8'), definition.body, `${definition.pathname}: response body contract`);
    if (definition.absent) assert.doesNotMatch(bytes.toString('utf8'), definition.absent, `${definition.pathname}: forbidden text`);
  }
}

if (HTTP_ORIGIN && process.env.VERIFY_LAYOUT === '1') {
  const { chromium } = await import('playwright');
  let browser;
  try {
    browser = process.env.PW_CHANNEL
      ? await chromium.launch({ channel: process.env.PW_CHANNEL })
      : await chromium.launch();
  } catch {
    browser = await chromium.launch({ channel: 'chrome' });
  }
  try {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 320, height: 568 },
    ]) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
      await page.goto(new URL('/about/', HTTP_ORIGIN).href, { waitUntil: 'networkidle' });
      const result = await page.evaluate(() => ({
        innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        proofTargets: [...document.querySelectorAll('.proof-link')].map((link) => {
          const box = link.getBoundingClientRect();
          return { width: box.width, height: box.height };
        }),
      }));
      assert.equal(result.scrollWidth, result.innerWidth, `${viewport.width}px about page overflow`);
      assert.equal(result.proofTargets.length, publicProfile.publicProof.length, `${viewport.width}px proof target count`);
      for (const [index, box] of result.proofTargets.entries()) {
        assert.ok(box.width >= 44 && box.height >= 44, `${viewport.width}px proof target ${index + 1} is smaller than 44px`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

console.log(`Dist integrity verified${HTTP_ORIGIN ? ` over ${HTTP_ORIGIN}` : ' on disk'}: landing, film, hire, profile, redirects, previews, ${RESUME_VARIANTS.length} resumes${process.env.VERIFY_LAYOUT === '1' ? ', and mobile proof targets' : ''}.`);
