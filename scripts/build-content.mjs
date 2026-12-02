import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { toText } from 'hast-util-to-text';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { tsImport } from 'tsx/esm/api';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';

const [{ CHARACTER_ROSTER }, { BONDS, DISTRICTS, EXTENDED_SPOTS, KEY_LANDMARKS }] = await Promise.all([
  tsImport('../src/data/characters.ts', import.meta.url),
  tsImport('../src/data/sandboxData.ts', import.meta.url),
]);

const repository = fileURLToPath(new URL('..', import.meta.url));
const contentDir = resolve(repository, 'content');
const generatedDir = resolve(repository, 'src/generated');
const staticDir = resolve(repository, 'public/static');
const builtAt = Date.now();
const lockMarker = '🔒 星轨观测锁定';
const entryHeading = /^【\s*(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2})?)?\s*(?:JST)?)[ \t]*[|｜]\s*(.+?)\s*】$/s;
const chapterGroups = new Set(['chronicles', 'diary']);
const bandColors = { 'MyGO!!!!!': '#67a5dc', 'Ave Mujica': '#b83c4c', sumimi: '#eb8b6c', CRYCHIC: '#9ca9c6' };
const graphLandmarks = [
  ...KEY_LANDMARKS,
  ...EXTENDED_SPOTS,
  ...DISTRICTS.map(district => ({ id: district.code, name: district.name, color: district.border })),
  { id: 'lm_mejiro', name: '目白公寓', color: '#d6b267' },
  { id: 'lm_kanda_bridge', name: '神田川天桥', color: '#8bc4cd' },
  { id: 'off-map', name: '都外漫游指示区', color: '#9ca9c6' },
];
const nativeMapRoute = '/?mode=map';
const mapRoute = id => `${nativeMapRoute}&landmark=${encodeURIComponent(id)}`;
const routeWithSection = (route, id) => id ? `${route}${route.includes('?') ? '&' : '?'}section=${encodeURIComponent(id)}` : route;
const text = value => ({ type: 'text', value });
const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const root = children => ({ type: 'root', children });
const hasClass = (node, className) => node.type === 'element' && node.properties.className?.includes(className);
const isGate = node => node.tagName === 'div' && hasClass(node, 'time-gate');
const headingDepth = node => /^h[1-6]$/.test(node.tagName ?? '') ? Number(node.tagName[1]) : 0;
const wikiPattern = () => /\[\[([^\]\n]+?)\]\]/g;

const markdown = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(() => adaptLegacyMarkup)
  .use(rehypeSanitize, {
    ...defaultSchema,
    attributes: {
      ...defaultSchema.attributes,
      blockquote: [...defaultSchema.attributes.blockquote ?? [], 'dataCallout'],
      div: [...defaultSchema.attributes.div ?? [], 'className', 'dataUnlock'],
    },
  });

const htmlProcessor = unified().use(rehypeKatex).use(rehypeStringify);
const headingProcessor = unified().use(rehypeSlug).freeze();

function adaptLegacyMarkup(tree) {
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName === 'iframe' && node.properties.src === '/static/sandbox/' && parent && index !== undefined) {
      const title = String(node.properties.title ?? '打开东京全景沙盘');
      parent.children[index] = element('a', { href: `#${nativeMapRoute}` }, [text(title)]);
      return SKIP;
    }

    if (node.tagName === 'a') {
      const href = node.properties.href;
      if (href === '/static/sandbox/') node.properties.href = `#${nativeMapRoute}`;
      if (href === '/导览') node.properties.href = '#/atlas';
      if (href === './') node.properties.href = '#/';
    }

    if (node.tagName === 'blockquote') {
      const type = toText(node).match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i)?.[1];
      if (type) node.properties.dataCallout = type.toLowerCase();
    }
  });
}

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.isFile() && /\.md$/i.test(entry.name) ? [path] : [];
  }));
  return groups.flat().sort();
}

function normalize(value) {
  return String(value).normalize('NFC').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '').replace(/\.md$/i, '').toLowerCase();
}

function fields(value) {
  if (value == null) return [];
  return (Array.isArray(value) ? value : [value]).map(String);
}

function findCharacter(value) {
  const key = normalize(value);
  return CHARACTER_ROSTER.find(character => [
    character.id, character.nameZh, character.nameEn, character.stageName,
    character.sandbox.name, character.wikiSlug, basename(character.wikiSlug), ...character.aliases,
  ].filter(Boolean).some(alias => normalize(alias) === key));
}

function classify(slug) {
  const name = basename(slug);
  const character = CHARACTER_ROSTER.find(candidate => candidate.wikiSlug === slug);
  if (character) return { group: 'members', route: `/members/${character.id}` };
  if (slug === '导览') return { group: 'atlas', route: '/atlas' };
  if (slug.startsWith('01-乐团世界书/') && name.endsWith('_World_Info')) return { group: 'world', route: '/world' };
  if (slug.startsWith('02-主世界编年史/')) {
    const volume = name.match(/(\d{4})年(\d{1,2})月卷/)?.slice(1);
    if (volume) {
      const [year, month] = volume;
      return { group: 'chronicles', route: `/chronicles/${year}-${month.padStart(2, '0')}` };
    }
    if (name === '编年史卷宗索引') return { group: 'chronicles', route: '/chronicles' };
    return { group: 'chronicles', route: `/chronicles/${encodeURIComponent(name)}` };
  }
  if (slug === '03-乐团共享日记/乐团共享日记本') return { group: 'diary', route: '/diary' };
  if (slug === '05-创作者随想/创作者世界观随想笔记') return { group: 'creator', route: '/creator' };
  if (slug === '06-全景沙盘/未来演进计划与版本发布日志') return { group: 'sandbox-log', route: '/sandbox-log' };
  return { group: 'document', route: `/doc/${encodeURIComponent(slug)}` };
}

async function loadPage(path) {
  const slug = relative(contentDir, path).split(sep).join('/').replace(/\.md$/i, '');
  const raw = await readFile(path, 'utf8');
  const { data, content } = matter(raw);
  const tree = await markdown.run(markdown.parse(content));
  const firstHeading = tree.children.find(node => headingDepth(node) === 1);
  const title = data.title != null ? String(data.title) : firstHeading ? toText(firstHeading) : basename(slug);

  return {
    slug, ...classify(slug), title, tags: fields(data.tags), aliases: fields(data.aliases), raw,
    tree, body: content, targets: new Set(), backlinks: [],
  };
}

function wikiLabel(value) {
  return value.replace(wikiPattern(), (_, token) => parseWiki(token).label);
}

function parseWiki(token) {
  const separator = token.indexOf('|');
  const address = (separator < 0 ? token : token.slice(0, separator)).trim();
  const anchor = address.indexOf('#');
  const target = anchor < 0 ? address : address.slice(0, anchor);
  const section = anchor < 0 ? '' : address.slice(anchor + 1);
  const label = (separator < 0 ? section || basename(target) : token.slice(separator + 1)).trim();
  return { target, section, label };
}

function addHeadingIds(page) {
  // Slug the rendered labels once so TOCs, wiki anchors and extracted slices share IDs.
  const shadowTree = structuredClone(page.tree);
  visit(shadowTree, 'text', node => { node.value = wikiLabel(node.value); });
  headingProcessor.runSync(shadowTree);

  page.toc = [];
  visit(shadowTree, 'element', node => {
    const depth = headingDepth(node);
    if (depth) page.toc.push({ id: node.properties.id, text: toText(node), depth });
  });
  let index = 0;
  visit(page.tree, 'element', node => {
    if (headingDepth(node)) node.properties.id = page.toc[index++].id;
  });
}

function createResolver(pages) {
  const paths = new Map(pages.map(page => [normalize(page.slug), page]));
  const lookup = new Map();
  const resolutions = new Map();

  const shortest = [...pages].sort((left, right) => (
    left.slug.split('/').length - right.slug.split('/').length ||
    left.slug.length - right.slug.length || left.slug.localeCompare(right.slug)
  ));
  for (const page of shortest) {
    for (const name of [basename(page.slug), page.title, ...page.aliases]) {
      const key = normalize(name);
      if (key && !lookup.has(key)) lookup.set(key, page);
    }
  }
  for (const character of CHARACTER_ROSTER) {
    const page = paths.get(normalize(character.wikiSlug));
    if (!page) continue;
    for (const name of [character.id, character.nameEn, character.stageName, character.sandbox.name, ...character.aliases]) {
      if (name) lookup.set(normalize(name), page);
    }
  }
  for (const [key, page] of [...lookup, ...paths]) resolutions.set(key, page.route);

  const world = pages.find(page => page.route === '/world');
  const geography = world?.toc.find(heading => heading.text.includes('地理空间'))?.id;
  const history = world?.toc.find(heading => heading.text.includes('关键历史事件'))?.id;
  const bandTerms = Object.entries(bandColors).map(([name]) => [normalize(name), {
    id: `band:${name}`, page: world, route: world ? routeWithSection(world.route, history) : '/members',
  }]);
  const placeTerms = graphLandmarks.map(landmark => [normalize(landmark.name), {
    id: `landmark:${landmark.id}`, page: world,
    route: world ? routeWithSection(world.route, geography) : mapRoute(landmark.id),
  }]);
  const terms = new Map([...bandTerms, ...placeTerms]);
  const moon = terms.get(normalize('月之森女子学园'));
  if (moon) terms.set(normalize('月森女子学园'), moon);
  for (const [key, term] of terms) {
    if (!resolutions.has(key)) resolutions.set(key, term.route);
  }

  return {
    resolutions,
    link(source, token) {
      const { target, section, label } = parseWiki(token);
      const key = normalize(target);
      const page = target ? paths.get(key) ?? lookup.get(key) ?? shortest.find(candidate => normalize(candidate.slug).endsWith(`/${key}`)) : source;
      const term = terms.get(key);
      if (!page && !term) return null;

      const destination = page ?? term.page;
      const heading = page?.toc.find(candidate => normalize(candidate.text) === normalize(section) || candidate.id === section);
      const route = page ? routeWithSection(page.route, heading?.id) : term.route;
      resolutions.set(token, route);
      if (target) resolutions.set(target, page?.route ?? term.route);

      if (destination) source.targets.add(destination.slug);
      if (!page && term) source.targets.add(term.id);
      return element('a', { href: `#${route}`, className: ['wikilink'], dataWiki: destination?.slug ?? target }, [text(label)]);
    },
  };
}

function addWikilinks(page, resolver) {
  function rewrite(node) {
    if (!node.children) return;
    if (['a', 'code', 'pre', 'script', 'style'].includes(node.tagName)) return;
    node.children = node.children.flatMap(child => {
      if (child.type !== 'text') {
        rewrite(child);
        return [child];
      }
      const parts = [];
      let from = 0;
      for (const match of child.value.matchAll(wikiPattern())) {
        const link = resolver.link(page, match[1]);
        if (!link) continue;
        if (match.index > from) parts.push(text(child.value.slice(from, match.index)));
        parts.push(link);
        from = match.index + match[0].length;
      }
      if (from === 0) return [child];
      if (from < child.value.length) parts.push(text(child.value.slice(from)));
      return parts;
    });
  }
  rewrite(page.tree);
}

function parseEntryDate(timestamp) {
  const match = timestamp.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2})(?::(\d{2}))?)?/);
  if (!match) return null;
  const [, day, time = '00:00', seconds = '00'] = match;
  const value = `${day}T${time}:${seconds}+09:00`;
  return Number.isNaN(Date.parse(value)) ? null : value;
}

function serialize(children) {
  const withMath = htmlProcessor.runSync(structuredClone(root(children)));
  return htmlProcessor.stringify(withMath);
}

function findGate(children) {
  let gate;
  visit(root(children), 'element', node => {
    if (isGate(node) && !gate) gate = node;
  });
  return gate;
}

function compilePage(page) {
  const children = page.tree.children;
  const starts = [];
  if (chapterGroups.has(page.group)) {
    for (const [index, node] of children.entries()) {
      if (headingDepth(node) !== 3) continue;
      const match = toText(node).match(entryHeading);
      if (!match) continue;
      const [_, timestamp, title] = match;
      starts.push({ node, index, timestamp: timestamp.trim(), title });
    }
  }

  const intro = children.slice(0, starts[0]?.index ?? children.length);
  const searchable = [...intro];
  const rendered = [...intro];
  const entries = starts.map(({ node, index, timestamp, title }, order) => {
    const next = starts[order + 1];
    const date = parseEntryDate(timestamp);
    const original = children.slice(index, next?.index ?? children.length);
    const gate = findGate(original);
    const future = date && Date.parse(date) > builtAt;
    const unlock = gate?.properties.dataUnlock ?? (future ? date : null);
    const chapter = !gate && future
      ? [node, element('div', { className: ['time-gate'], dataUnlock: date }, original.slice(1))]
      : original;
    rendered.push(...chapter);
    if (!gate && !future) searchable.push(...chapter);

    return {
      id: node.properties.id, timestamp, title, date,
      author: page.group === 'diary' ? findCharacter(title)?.id ?? null : null,
      unlock, html: serialize(chapter),
      raw: page.body.slice(node.position.start.offset, next?.node.position.start.offset),
    };
  });

  const { tree, body, targets, group, ...result } = page;
  return {
    page: { ...result, html: serialize(rendered), introHtml: serialize(intro), entries, outgoing: [...targets] },
    searchable,
  };
}

function removeSealedNodes(nodes) {
  return nodes.filter(node => !isGate(node) && !hasClass(node, 'time-gate-badge')).map(node => (
    node.children ? { ...node, children: removeSealedNodes(node.children) } : node
  ));
}

function buildGraph(pages) {
  const characterNode = id => `character:${id}`;
  const nodes = [
    ...pages.map(page => ({ id: page.slug, label: page.title, route: page.route, type: 'page' })),
    ...CHARACTER_ROSTER.map(character => ({
      id: characterNode(character.id), label: character.nameZh, type: 'character', route: `/members/${character.id}`,
      avatar: character.assets.avatar.path, color: character.colors.accent,
    })),
    ...Object.entries(bandColors).map(([band, color]) => ({
      id: `band:${band}`, label: band, type: 'band', color, route: '/members',
    })),
    ...graphLandmarks.map(landmark => ({
      id: `landmark:${landmark.id}`, label: landmark.name, type: 'landmark', route: mapRoute(landmark.id), color: landmark.color ?? '#d6b267',
    })),
  ];
  const nodeIds = new Set(nodes.map(node => node.id));
  const edgeKeys = new Set();
  const edges = [];
  const add = (source, target) => {
    const key = JSON.stringify([source, target].sort());
    if (source === target || !nodeIds.has(source) || !nodeIds.has(target) || edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ source, target });
  };

  const world = pages.find(page => page.route === '/world');
  for (const page of pages) {
    for (const target of page.targets) add(page.slug, target);
    const character = CHARACTER_ROSTER.find(candidate => candidate.wikiSlug === page.slug);
    if (character) add(page.slug, characterNode(character.id));
    else if (world) add(world.slug, page.slug);
  }
  for (const character of CHARACTER_ROSTER) {
    for (const band of character.bands) add(characterNode(character.id), `band:${band}`);
    const school = character.sandbox.school.replace('月森', '月之森');
    const landmark = KEY_LANDMARKS.find(candidate => candidate.name === school);
    if (landmark) add(characterNode(character.id), `landmark:${landmark.id}`);
  }
  for (const id of ['sakiko', 'tomori', 'soyo', 'taki', 'mutsumi']) add(characterNode(id), 'band:CRYCHIC');
  for (const bond of BONDS) add(characterNode(bond.from), characterNode(bond.to));
  for (const spot of EXTENDED_SPOTS) {
    for (const name of spot.chars) add(`landmark:${spot.id}`, characterNode(findCharacter(name)?.id));
  }
  if (world) {
    for (const landmark of graphLandmarks) add(world.slug, `landmark:${landmark.id}`);
  }
  return { nodes, edges };
}

const sources = await markdownFiles(contentDir);
const pages = await Promise.all(sources.map(loadPage));
pages.forEach(addHeadingIds);
const resolver = createResolver(pages);
pages.forEach(page => addWikilinks(page, resolver));

const pagesBySlug = new Map(pages.map(page => [page.slug, page]));
for (const page of pages) {
  for (const target of page.targets) {
    if (target !== page.slug) pagesBySlug.get(target)?.backlinks.push(page.slug);
  }
}

const compiled = pages.map(compilePage);
const searchIndex = Object.fromEntries(compiled.map(({ page, searchable }) => {
  const visible = toText(root(removeSealedNodes(searchable))).split(lockMarker, 1)[0].trim();
  page.preview = Array.from(visible.replace(/\s+/g, ' ')).slice(0, 140).join('');
  return [page.slug, { title: page.title, aliases: page.aliases, tags: page.tags, route: page.route, content: visible }];
}));

const searchJson = JSON.stringify(searchIndex);
if (searchJson.includes(lockMarker)) throw new Error('Sealed observation text reached the search index');

const archiveDir = join(generatedDir, 'archives');
const archiveModules = {};
const catalog = compiled.map(({ page }, index) => {
  const { raw, html, introHtml, entries, ...metadata } = page;
  const file = `page-${index}.json`;
  archiveModules[page.slug] = file;
  return {
    file, html, introHtml, entries: entries.map(({ raw, ...entry }) => entry),
    metadata: {
      ...metadata, entryCount: entries.length,
      chronology: page.route.startsWith('/chronicles/')
        ? entries.map(({ id, title, date, unlock }) => ({ id, title, date, unlock }))
        : [],
    },
  };
});
const loaders = Object.entries(archiveModules).map(([slug, file]) =>
  `  ${JSON.stringify(slug)}: () => import('./archives/${file}').then(module => module.default),`
);

await Promise.all([mkdir(archiveDir, { recursive: true }), mkdir(staticDir, { recursive: true })]);
await Promise.all([
  writeFile(join(generatedDir, 'content-bundle.json'), JSON.stringify({
    pages: compiled.map(record => record.page), resolution: Object.fromEntries(resolver.resolutions),
  })),
  writeFile(join(generatedDir, 'content-catalog.json'), JSON.stringify({
    pages: catalog.map(({ metadata }) => metadata), resolution: Object.fromEntries(resolver.resolutions),
  })),
  writeFile(join(generatedDir, 'load-pages.ts'), `export const archiveLoaders = {\n${loaders.join('\n')}\n}\n`),
  ...catalog.map(({ file, metadata, ...archive }) => writeFile(join(archiveDir, file), JSON.stringify({
    ...archive,
    // Diary and volume views already render every entry from its own slice.
    html: archive.entries.length ? '' : archive.html,
  }))),
  writeFile(join(generatedDir, 'graph-data.json'), JSON.stringify(buildGraph(pages))),
  writeFile(join(staticDir, 'contentIndex.json'), searchJson),
]);

console.log(`Compiled ${compiled.length} pages and ${compiled.reduce((total, { page }) => total + page.entries.length, 0)} journal and chronicle entries`);
