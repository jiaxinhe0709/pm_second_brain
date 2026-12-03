import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const code = await readFile(new URL('../assets/prototype-einvoicing/figma-prototipos.js', import.meta.url), 'utf8');

// Exercise the complete generator with a small Figma API double. This does not
// replace checking presentation and layout in the Figma editor.
function environment({ template = false, missingSegoe = false, missingButtonFont = false } = {}) {
  let nextId = 1;
  const nodes = new Map();
  const loadedFonts = new Set();
  const messages = [];
  const errors = [];
  const fontKey = font => `${font.family}/${font.style}`;

  class Node {
    constructor(type, name = type) {
      this.id = `generated:${nextId++}`;
      this.type = type;
      this.name = name;
      this.children = [];
      this.parent = null;
      this.x = this.y = 0;
      this.width = this.height = 100;
      this.fontName = { family: 'Inter', style: 'Regular' };
      nodes.set(this.id, this);
    }
    set characters(value) {
      assert.ok(loadedFonts.has(fontKey(this.fontName)), `Font must be loaded: ${fontKey(this.fontName)}`);
      this._characters = value;
    }
    get characters() { return this._characters || ''; }
    appendChild(node) {
      if (node.parent) node.parent.children = node.parent.children.filter(child => child !== node);
      node.parent = this;
      this.children.push(node);
    }
    resize(width, height) {
      assert.notEqual(this.type, 'PAGE', 'Pages cannot be resized');
      assert.ok(Number.isFinite(width) && width > 0);
      assert.ok(Number.isFinite(height) && height > 0);
      this.width = width;
      this.height = height;
    }
    findAll(predicate) {
      return this.children.flatMap(child => [...(predicate(child) ? [child] : []), ...child.findAll(predicate)]);
    }
    findOne(predicate) { return this.findAll(predicate)[0] || null; }
    getStyledTextSegments() { return [{ fontName: this.fontName }]; }
    async setReactionsAsync(reactions) {
      for (const reaction of reactions) for (const action of reaction.actions) {
        if (action.type === 'NODE') assert.ok(nodes.has(action.destinationId), 'Reaction target must exist');
      }
      this.reactions = reactions;
    }
    clone() {
      const copy = new Node(this.type, this.name);
      for (const key of Object.keys(this)) {
        if (!['id', 'children', 'parent'].includes(key)) copy[key] = this[key];
      }
      for (const child of this.children) copy.appendChild(child.clone());
      return copy;
    }
    remove() {
      this.parent.children = this.parent.children.filter(child => child !== this);
      this.removed = true;
    }
  }

  const page = new Node('PAGE', 'Current page');
  page.flowStartingPoints = [];
  let parent = page;
  if (template) {
    parent = new Node('FRAME', 'Original container');
    page.appendChild(parent);
    nodes.set('37733:143112', parent);
    const source = new Node('FRAME', 'Original company maintenance');
    source.resize(1179, 900);
    parent.appendChild(source);
    nodes.set('37733:144229', source);
  }
  if (missingButtonFont) {
    const button = new Node('COMPONENT', 'Library button');
    const label = new Node('TEXT', 'Label');
    label.fontName = { family: 'Unavailable library font', style: 'Regular' };
    button.appendChild(label);
    nodes.set('23:596', button);
  }
  const figma = {
    currentPage: page,
    async getNodeByIdAsync(id) { return nodes.get(id) || null; },
    async setCurrentPageAsync(node) { this.currentPage = node; },
    async loadFontAsync(font) {
      if ((missingSegoe && font.family === 'Segoe UI') || font.family === 'Unavailable library font') throw Error('Font unavailable');
      loadedFonts.add(fontKey(font));
    },
    createFrame() { return new Node('FRAME'); },
    createText() { return new Node('TEXT'); },
    viewport: { scrollAndZoomIntoView() {} },
    closePlugin(message) { messages.push(message); },
  };
  return { figma, page, parent, nodes, messages, errors, console: { error: error => errors.push(error) } };
}

for (const [name, options] of [
  ['new Figma file', {}],
  ['new file without Segoe UI', { missingSegoe: true }],
  ['original template', { template: true }],
  ['library button with unavailable font', { template: true, missingButtonFont: true }],
]) {
  test(`generates all flows in ${name} and safely replaces a previous board`, async () => {
    const env = environment(options);
    await vm.runInNewContext(code, { figma: env.figma, console: env.console });
    assert.deepEqual(env.errors, []);
    assert.match(env.messages.at(-1), /^eInvoicing proposals added to /);
    assert.equal(env.page.flowStartingPoints.length, 3);
    const firstBoard = env.parent.children.find(node => node.name === 'Sage 50 - eInvoicing onboarding');
    assert.ok(firstBoard.findAll(node => node.type === 'FRAME').length > 100);
    const source = env.nodes.get('37733:144229');
    const originalSize = source && [source.width, source.height];

    await vm.runInNewContext(code, { figma: env.figma, console: env.console });
    assert.deepEqual(env.errors, []);
    assert.ok(firstBoard.removed);
    assert.equal(env.page.flowStartingPoints.length, 3);
    assert.equal(env.parent.children.filter(node => node.name === firstBoard.name).length, 1);
    if (source) {
      assert.ok(!source.removed);
      assert.deepEqual([source.width, source.height], originalSize);
    }
  });
}

test('explains how to run the plugin when opened outside Figma', () => {
  const errors = [];
  vm.runInNewContext(code, { console: { error: message => errors.push(message) } });
  assert.match(errors[0], /Import plugin from manifest/);
});
