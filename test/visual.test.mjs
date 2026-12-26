import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { makeContainer, serialize } from '../dist/core.js';

const { window } = new JSDOM('<div id="app"></div>', { url: 'https://example.test/', pretendToBeVisual: true });
globalThis.window = window;
globalThis.self = window;
for (const key of ['document', 'HTMLElement', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'MutationObserver']) {
  globalThis[key] = window[key];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.HTMLElement.prototype.scrollIntoView = () => {};
const { createRoot } = await import('react-dom/client');
const { act, createElement } = await import('react');
const { DiscordMessageBuilder } = await import('../dist/react.js');

const button = name => [...document.querySelectorAll('button')].find(b => b.title === name || b.textContent.trim() === name);
async function click(target) {
  const element = typeof target === 'string' ? button(target) : target;
  assert.ok(element, 'Missing ' + target);
  await act(async () => element.click());
}

test('visual layout follows editor width even in a compact viewport', async t => {
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  let measure;
  const previous = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(callback) { this.callback = callback; }
    observe(element) {
      if (element.classList.contains('dbx-studio')) {
        measure = width => act(async () => this.callback([{ contentRect: { width } }]));
      }
    }
    disconnect() {}
  };
  const root = createRoot(document.getElementById('app'));
  t.after(async () => {
    await act(async () => root.unmount());
    if (previous) globalThis.ResizeObserver = previous;
    else delete globalThis.ResizeObserver;
  });
  await act(async () => root.render(createElement(DiscordMessageBuilder, {
    editor: 'visual', value: { components: [makeContainer()] }, onChange() {},
  })));
  const message = document.querySelector('.dbx-workspace').firstElementChild;
  const settings = document.querySelector('.dbx-side');
  await measure(898);
  await click('Container 1');
  assert.equal(message.hidden, false);
  assert.equal(settings.hidden, false);
  await measure(340);
  assert.equal(settings.hidden, true);
  await click('Container 1');
  assert.equal(message.hidden, true);
  await measure(898);
  assert.equal(message.hidden, false);
  assert.equal(settings.hidden, false);
  await measure(340);
  assert.equal(message.hidden, false);

  // The dialog may be much narrower than both device sizes.
  await click('Preview');
  const preview = document.querySelector('.dbx-test');
  assert.equal(button('Mobile').getAttribute('aria-pressed'), 'true');
  assert.equal(preview.style.width, '340px');
  await click('PC');
  assert.equal(preview.style.width, '768px');
  assert.equal(Number(preview.style.zoom), 340 / 768);
  await click('View at actual size');
  assert.equal(Number(preview.style.zoom), 1);
  await click('Fit preview to width');
  assert.equal(Number(preview.style.zoom), 340 / 768);
  await click('View at actual size');
  await click('Mobile');
  await click('PC');
  assert.equal(Number(preview.style.zoom), 340 / 768);
  await measure(898);
  assert.equal(preview.style.width, '768px');
  assert.equal(Number(preview.style.zoom), 1);
  assert.equal(button('View at actual size'), undefined);
  await click('Mobile');
  assert.equal(preview.style.width, '390px');
  await measure(300);
  assert.equal(preview.style.width, '300px');
});

test('compact structural inserts keep the canvas visible and settings have a visible way back', async t => {
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  const root = createRoot(document.getElementById('app'));
  t.after(() => act(async () => root.unmount()));
  let value = { components: [makeContainer()] };
  const render = () => root.render(createElement(DiscordMessageBuilder, {
    editor: 'visual', value, onChange: next => { value = next; render(); },
  }));
  await act(async () => render());
  const message = document.querySelector('.dbx-workspace').firstElementChild;
  const settings = document.querySelector('.dbx-side');
  await click('Container');
  assert.equal(message.hidden, false);
  assert.equal(settings.hidden, true);
  assert.equal(value.components.length, 2);
  assert.ok(button('Container 2 · Settings'));
  await click('Container 2 · Settings');
  assert.equal(message.hidden, true);
  assert.equal(settings.hidden, false);
  assert.equal(document.activeElement, button('Back to message'));
  await click('Back to message');
  assert.equal(message.hidden, false);
  assert.equal(document.activeElement, button('Container 2 · Settings'));
  assert.equal(value.components.length, 2);
  await click('Separator');
  assert.equal(message.hidden, false);
  assert.equal(settings.hidden, true);
  await click('Separator · Settings');
  await click('Undo');
  assert.equal(message.hidden, false);
  assert.equal(settings.hidden, true);
});

for (const compact of [false, true]) {
  test('visual edits survive switching to classic (' + (compact ? 'compact' : 'desktop') + ')', async t => {
    window.matchMedia = () => ({ matches: compact, addEventListener() {}, removeEventListener() {} });
    const container = makeContainer();
    container.children[0].content = '## Welcome %name%';
    let value = { components: [container] };
    const root = createRoot(document.getElementById('app'));
    t.after(() => act(async () => root.unmount()));
    let editor;
    const render = () => root.render(createElement(DiscordMessageBuilder, {
      value, editor, onChange: next => { value = next; render(); },
      watermark: 'Test footer', watermarkPosition: 'last-container',
      variables: [{ name: 'name', sample: 'Wyatt' }],
    }));
    await act(async () => render());
    assert.ok(!button('Undo'));
    assert.equal(document.querySelector('input[type=color]'), null);
    editor = 'visual';
    await act(async () => render());
    assert.ok(document.body.textContent.includes('## Welcome %name%'));
    assert.equal(document.querySelectorAll('[role=textbox]').length, 1);
    assert.ok(!button('Done'));
    assert.ok(!button('Bold'));
    assert.ok(document.querySelector('.dbx-outside'));
    await act(async () => document.querySelector('[aria-label="Edit Text display"]').focus());
    await click(document.querySelector('[aria-label="Edit Text display"]'));
    const field = document.querySelector('[role=textbox]');
    assert.equal(document.activeElement, field);
    const text = '# Heading\n## Smaller\n### Tiny\nNormal\n-# %name%';
    await act(async () => {
      field.textContent = text;
      field.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    assert.equal(value.components[0].children[0].content, text);
    if (compact) await click(document.querySelector('.dbx-sheet-toggle'));
    await click('Variables');
    await click(document.querySelector('button[title] .font-mono') ?? document.querySelector('.dbx-side .font-mono'));
    assert.equal(value.components[0].children[0].content.length, text.length + 6);
    await click('Undo');
    assert.equal(value.components[0].children[0].content, text);
    await click('Preview');
    await click('Mobile');
    assert.ok(document.body.textContent.includes('Wyatt'));
    assert.ok(!document.body.textContent.includes('##'));
    assert.ok(!button('Undo'));
    await click('Edit');
    await click('Action row');
    if (compact) await click(document.querySelector('[aria-label="Back to message"]'));
    await click('Add button');
    assert.equal(value.components[0].children[1].buttons.length, 2);
    const position = [...document.querySelectorAll('select')].find(s => s.textContent.includes('Outside containers'));
    await act(async () => {
      position.value = 'root';
      position.dispatchEvent(new window.Event('change', { bubbles: true }));
    });
    assert.equal(value.components[1]?.type, 'action_row');
    assert.ok(button('Container 1').parentElement.parentElement.textContent.includes('Test footer'));
    await click('Undo');
    const before = serialize(value);
    assert.ok(!JSON.stringify(before).includes('Test footer'));
    if (compact) await click(document.querySelector('[aria-label="Back to message"]'));
    await click('Container 1');
    await click('Custom color');
    assert.equal(document.querySelector('input[type=color]'), null);
    const hex = document.querySelector('[aria-label="Hex color"]');
    assert.ok(hex);
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(hex, '#0123ab');
      hex.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    assert.equal(value.components[0].accentColor, 0x0123ab);
    await click('None');
    assert.equal(value.components[0].accentColor, null);
    await click('Green');
    assert.equal(value.components[0].accentColor, 0x57f287);
    await click('Custom color');
    const plane = document.querySelector('.react-colorful__saturation .react-colorful__interactive');
    plane.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
    const mouse = (el, type, x) => act(async () => {
      el.dispatchEvent(new window.MouseEvent(type, { bubbles: true, clientX: x, clientY: 40, buttons: 1 }));
    });
    await mouse(plane, 'pointerdown', 10);
    await mouse(plane, 'mousedown', 10);
    const first = value.components[0].accentColor;
    await mouse(window, 'mousemove', 60);
    await mouse(window, 'mouseup', 60);
    assert.notEqual(value.components[0].accentColor, first);
    await click('Undo');
    assert.equal(value.components[0].accentColor, 0x57f287);
    await click('Undo');
    await click('Undo');
    await click('Undo');
    assert.deepEqual(serialize(value), before);
    await click('Remove Container');
    assert.equal(value.components.length, 0);
    await click('Undo');
    assert.deepEqual(serialize(value), before);
    await click('Redo');
    assert.equal(value.components.length, 0);
    await click('Undo');
    editor = 'classic';
    await act(async () => render());
    assert.deepEqual(serialize(value), before);
    assert.equal(document.querySelector('[role=textbox]').textContent, text);
  });
}

test('template additions stay above the footer and moving them outside preserves the text', async t => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const container = makeContainer();
  container.children[0].content = '## Title';
  container.children.push(
    { type: 'separator', id: 'separator', divider: true, spacing: 'small' },
    { type: 'text', id: 'footer', content: '-# %branding%' },
  );
  let value = { components: [container] };
  const root = createRoot(document.getElementById('app'));
  t.after(() => act(async () => root.unmount()));
  const render = () => root.render(createElement(DiscordMessageBuilder, {
    value, editor: 'visual', onChange: next => { value = next; render(); },
    templateView: { server: false, switchTo() {}, footerToken: '%branding%' },
  }));
  await act(async () => render());
  assert.ok(button('Template') && button('Server') && button('Preview'));
  await click('Text display');
  const children = value.components[0].children;
  assert.deepEqual(children.map(n => n.type), ['text', 'text', 'separator', 'text']);
  assert.equal(children.at(-1).id, 'footer');
  const handles = document.querySelectorAll('.dbx-container .dbx-grip');
  const target = document.querySelector('.dbx-outside');
  const drag = (el, type) => act(async () => {
    const event = new window.Event(type, { bubbles: true, cancelable: true });
    event.dataTransfer = { setData() {}, setDragImage() {} };
    el.dispatchEvent(event);
  });
  await drag(handles[0], 'dragstart');
  await drag(target, 'dragover');
  await drag(target, 'drop');
  assert.equal(value.components[1].content, '## Title');
  assert.equal(value.components[0].children.at(-1).id, 'footer');
  await click('Undo');
  assert.equal(value.components[0].children[0].content, '## Title');
});

test('admin places a dynamic group, fixes it to the bottom and keeps it there on the server', async t => {
  window.matchMedia = () => ({ matches:false, addEventListener(){}, removeEventListener(){} });
  const root = createRoot(document.getElementById('app'));
  t.after(() => act(async () => root.unmount()));
  let value = { components: [makeContainer()] };
  let server = false;
  const sources = [{ key:'test', label:'Categories', required:true, overflow:true,
    actions: Array.from({length:6}, (_, i) => ({label:'Topic '+i, style:1, custom_id:String(i)})) }];
  const render = () => root.render(createElement(DiscordMessageBuilder, {
    key:String(server), editor:'visual', value, sources, onChange:next => {value=next;render();},
    templateView:{allowPins:true, server, switchTo:v => {server=v;render();}},
  }));
  await act(async () => render());
  assert.ok(!button('Place Categories'));
  await click(document.querySelector('.dbx-source-name'));
  assert.equal(value.components.length,1);
  assert.ok(button('Undo').disabled);
  const position = document.querySelector('.dbx-position select');
  await act(async () => {
    position.value = value.components[0].id;
    position.dispatchEvent(new window.Event('change', {bubbles:true}));
  });
  await click('Buttons + ⋯');
  await click('2');
  const pin = document.querySelector('[aria-label="Server permissions"]');
  await act(async () => {
    pin.value = 'bottom';
    pin.dispatchEvent(new window.Event('change', {bubbles:true}));
  });
  assert.equal(value.components[0].children.at(-1).pin,'bottom');
  await click('Server');
  await click('Text display');
  assert.equal(value.components[0].children.at(-1).pin,'bottom');
  assert.equal(document.querySelectorAll('[aria-label="Locked"]').length,1);
  assert.equal(document.querySelector('.dbx-rights'),null);
  await click('Preview');
  assert.equal(document.querySelectorAll('.dbx-source').length,1);
  assert.equal(document.querySelectorAll('.dbx-options > div').length,4);
});

for (const compact of [false, true]) {
  test('select and move automatic categories directly on a server (' + (compact ? 'compact' : 'desktop') + ')', async t => {
    window.matchMedia = () => ({ matches:compact, addEventListener(){}, removeEventListener(){} });
    const root = createRoot(document.getElementById('app'));
    t.after(() => act(async () => root.unmount()));
    let value = { components: [makeContainer()] };
    const original = value;
    const render = () => root.render(createElement(DiscordMessageBuilder, {
      editor:'visual', value, onChange: next => { value = next; render(); },
      sources: [{ key:'tickets.topics', label:'Ticket categories', required:true, overflow:true,
        actions:[{label:'Support', style:1, custom_id:'support'}],
        select:{custom_id:'pick',placeholder:'Pick a ticket'} }],
    }));
    const back = async () => { if (compact) await click(document.querySelector('[aria-label="Back to message"]')); };
    const heading = () => document.querySelector('.dbx-heading strong')?.textContent;
    await act(async () => render());
    assert.ok(!button('Place Ticket categories'));
    assert.equal(document.querySelectorAll('.dbx-source').length,1);
    await click(document.querySelector('.dbx-container'));
    assert.equal(heading(),'Container');
    assert.match(document.querySelector('.dbx-inspector').textContent,/Accent color/);
    await back();
    await click(document.querySelector('[aria-label="Edit Text display"]'));
    assert.equal(heading(),'Text');
    await click(document.querySelector('.dbx-source-row span'));
    assert.equal(heading(),'Ticket categories');
    assert.equal(value,original);
    assert.ok(!document.querySelector('.dbx-rights'));
    await click('Move up');
    assert.equal(value.components[0].source,'tickets.topics');
    await click('Undo');
    assert.equal(value,original);
    await click('Dropdown');
    assert.equal(value.components[1].layout,'select');
    await click('Undo');
    assert.equal(value,original);
    if (compact) {
      const field = document.querySelector('.dbx-position select');
      await act(async () => {
        field.value = value.components[0].id;
        field.dispatchEvent(new window.Event('change',{bubbles:true}));
      });
      await back();
    } else {
      const drag = (target, type) => act(async () => {
        const event = new window.Event(type,{bubbles:true,cancelable:true});
        event.dataTransfer = {setData(){}, setDragImage(){}};
        target.dispatchEvent(event);
      });
      const block = document.querySelector('.dbx-source').closest('.dbx-block');
      assert.equal(block.draggable,true);
      await drag(block,'dragstart');
      const target = document.querySelector('.dbx-container');
      await drag(target,'dragover');
      await drag(target,'drop');
    }
    assert.equal(value.components[0].children.at(-1).source,'tickets.topics');
    assert.equal(document.querySelectorAll('.dbx-source').length,1);
    await click(document.querySelector('.dbx-box'));
    assert.equal(heading(),'Container');
    await back();
    await click(document.querySelector('.dbx-container .dbx-source-name'));
    assert.equal(heading(),'Ticket categories');
    await click('Reset placement and style');
    assert.equal(document.querySelectorAll('.dbx-source').length,1);
    assert.ok(!document.querySelector('.dbx-container .dbx-source'));
    await click('Text display');
    assert.ok(!JSON.stringify(serialize(value)).includes('dbx.slot'));
  });
}

for (const compact of [false,true]) {
  test('Collapsible can be added inside and outside, previewed and reopened in Classic (' + (compact ? 'compact' : 'desktop') + ')', async t => {
    window.matchMedia = () => ({ matches:compact, addEventListener(){}, removeEventListener(){} });
    let editor = 'visual';
    const root = createRoot(document.getElementById('app'));
    t.after(() => act(async () => root.unmount()));
    let value = {components:[makeContainer()]};
    const render = () => root.render(createElement(DiscordMessageBuilder,{value, editor,
      onChange: next => {value = next; render();}}));
    const back = async () => { if(compact) await click(document.querySelector('[aria-label="Back to message"]')); };
    const pill = scope => [...document.querySelectorAll(scope + ' button')].find(b => b.textContent.trim() === 'Collapsible');
    await act(async () => render());
    await click(pill('.dbx-container .dbx-add-in'));
    assert.equal(value.components[0].children.at(-1).type,'collapsible');
    assert.ok(!pill('.dbx-fold-settings .dbx-add-in'));
    assert.equal(document.querySelectorAll('.dbx-fold-settings input').length,1);
    await click('Add description');
    await click('Remove description');
    assert.equal(document.querySelectorAll('.dbx-fold-settings input').length,1);
    await click('Add description');
    const [label, description] = document.querySelectorAll('.dbx-fold-settings input');
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(description,'Quick guide');
      description.dispatchEvent(new window.Event('input',{bubbles:true}));
    });
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(label,'Need help?');
      label.dispatchEvent(new window.Event('input',{bubbles:true}));
    });
    const text = document.querySelector(compact ? '.dbx-fold-settings [role=textbox]' : '[aria-label="Edit item text"]');
    await act(async () => {
      text.textContent = 'Here is the answer';
      text.dispatchEvent(new window.Event('input',{bubbles:true}));
    });
    await click('Add item');
    assert.equal(value.components[0].children.at(-1).items.length,2);
    await click('Remove Item 2');
    await back();
    await click(pill('.dbx-add'));
    assert.equal(value.components.at(-1).type,'collapsible');
    await click('Undo');
    await back();
    await click('Preview');
    const details = document.querySelector('.dbx-fold details');
    assert.equal(details.open,false);
    assert.equal(details.querySelector('summary').textContent,'Need help?Quick guide');
    await click(details.querySelector('summary'));
    assert.equal(details.open,true);
    assert.match(details.textContent,/Here is the answer/);
    assert.equal(serialize(value).components[0].components.at(-1).items[0].expanded,false);
    editor='classic';
    await act(async () => render());
    assert.ok(document.querySelector('.dbx-fold-settings'));
    assert.equal([...document.querySelectorAll('button')].filter(b => b.textContent.trim() === 'Collapsible').length >= 2,true);
    assert.equal(document.querySelector('.dbx-fold-settings input').value,'Need help?');
    assert.equal(document.querySelectorAll('.dbx-fold-settings input')[1].value,'Quick guide');
    assert.equal(serialize(value).components[0].components.at(-1).items[0].components[0].content,'Here is the answer');
  });
}

for (const footer of ['watermark','locked','next block']) {
  test('drop ticket categories immediately after Bug Report before ' + footer, async t => {
    window.matchMedia = () => ({ matches:false, addEventListener(){}, removeEventListener(){} });
    const root = createRoot(document.getElementById('app'));
    t.after(() => act(async () => root.unmount()));
    const container = makeContainer();
    container.children = [
      {type:'slot', id:'categories', source:'tickets.topics'},
      {type:'text', id:'report', content:'### **Bug Report**\nPlease use /bugreport.'},
    ];
    if (footer !== 'watermark') container.children.push({type:'text',id:'footer',content:'Footer',
      pin:footer === 'locked' ? 'bottom' : undefined});
    let value = {components:[container]};
    const order = () => value.components[0].children.map(n => n.id);
    const original = order();
    const render = () => root.render(createElement(DiscordMessageBuilder, {
      editor:'visual', value, onChange: next => {value=next;render();},
      watermark:footer === 'watermark' ? 'Powered by GuildOtter' : undefined, watermarkPosition:'last-container',
      sources:[{key:'tickets.topics',label:'Ticket categories',required:true,actions:[{custom_id:'help',label:'Help',style:1}]}],
    }));
    await act(async () => render());
    const find = id => document.querySelector('[data-block-id="'+id+'"]');
    const drag = (el, type, clientY) => act(async () => {
      const event = new window.MouseEvent(type, {clientY,bubbles:true,cancelable:true});
      event.dataTransfer = {setData(){},setDragImage(){}};
      el.dispatchEvent(event);
    });
    const layout = () => order().forEach((id,i) => {
      find(id).getBoundingClientRect = () => ({top:i*100,height:90});
    });
    layout();
    const report = find('report').querySelector('[role=textbox]');
    await drag(find('categories'),'dragstart',40);
    await drag(report,'dragover',165);
    const marker = document.querySelector('[data-insert]');
    assert.equal(marker.dataset.blockId,footer === 'watermark' ? 'report' : 'footer');
    assert.equal(marker.dataset.insert,footer === 'watermark' ? 'after' : 'before');
    await drag(report,'drop',165);
    assert.deepEqual(order(),['report','categories',...original.slice(2)]);
    assert.ok(!document.querySelector('[data-insert]'));
    assert.equal(document.querySelectorAll('.dbx-source').length,1);
    await click('Undo');
    assert.deepEqual(order(),original);
    await click('Redo');
    layout();
    await drag(find('categories'),'dragstart',145);
    await drag(find('report'),'dragover',15);
    assert.equal(find('report').dataset.insert,'before');
    await drag(find('report'),'drop',15);
    assert.deepEqual(order(),original);
    layout();
    const gap = footer === 'locked' ? find('footer') : document.querySelector('.dbx-container');
    await drag(find('categories'),'dragstart',45);
    await drag(gap,'dragover',footer === 'locked' ? 270 : 195);
    await drag(gap,'drop',footer === 'locked' ? 270 : 195);
    assert.deepEqual(order(),['report','categories',...original.slice(2)]);
  });
}

for (const compact of [false, true]) {
  test('visual embeds keep text, fields, rich drafts and button rows (' + (compact ? 'compact' : 'desktop') + ')', async t => {
    window.matchMedia = () => ({ matches: compact, addEventListener() {}, removeEventListener() {} });
    let value = { components: [{ type: 'text', id: 'initial', content: 'Draft' }] };
    const root = createRoot(document.getElementById('app'));
    t.after(() => act(async () => root.unmount()));
    const render = () => root.render(createElement(DiscordMessageBuilder, {
      value, editor: 'visual', formats: ['components', 'embeds'], integrations: { allowDropdowns: true },
      onChange: next => { value = next; render(); },
    }));
    async function write(label, text) {
      const field = [...document.querySelectorAll('[role=textbox][aria-label="' + label + '"]')].at(-1);
      assert.ok(field, label);
      await act(async () => field.focus());
      await act(async () => {
        field.textContent = text;
        field.dispatchEvent(new window.Event('input', { bubbles: true }));
      });
    }
    await act(async () => render());
    await click('Embeds');
    assert.equal(value.content, 'Draft');
    await write('Title', 'Welcome');
    await write('Description', 'Description here');
    await click('+ Author');
    await write('Author', 'Staff');
    await click('+ Footer');
    await write('Footer', 'Server');
    await click('+ Field');
    await write('Field name', 'First');
    await write('Field value', 'Hello');
    await click('+ Field');
    await write('Field name', 'Second');
    if (compact) await click(document.querySelector('.dbx-sheet-toggle'));
    await click('Move up');
    assert.equal(value.embeds[0].fields[0].name, 'Second');
    await click('Undo');
    assert.equal(value.embeds[0].fields[0].name, 'First');
    await click('Redo');
    assert.equal(value.embeds[0].fields[0].name, 'Second');
    if (compact) await click(document.querySelector('[aria-label="Back to message"]'));
    await click('Embed');
    assert.equal(value.embeds.length, 2);
    await click('Undo');
    assert.equal(value.embeds.length, 1);
    await click('Action row');
    assert.equal(serialize(value).components[0].components[0].type, 2);
    if (compact) await click(document.querySelector('[aria-label="Back to message"]'));
    await click('Dropdown');
    assert.equal(serialize(value).components[1].components[0].type, 3);
    await click('Preview');
    await click('Mobile');
    assert.equal(document.querySelector('[role=textbox]'), null);
    assert.ok(document.body.textContent.includes('Welcome'));
    await click('Components');
    assert.equal(value.components[0].content, 'Draft');
    await click('Embeds');
    const raw = serialize(value);
    assert.equal(raw.embeds[0].author.name, 'Staff');
    assert.equal(raw.embeds[0].footer.text, 'Server');
    assert.equal(raw.content, 'Draft');
    assert.equal(raw.components.length, 2);
    assert.equal(raw.flags, undefined);
  });
}

test('host can request plain text without an embed or format switch', async t => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const root = createRoot(document.getElementById('app'));
  t.after(() => act(async () => root.unmount()));
  let value = { components: [] };
  const render = () => root.render(createElement(DiscordMessageBuilder, {
    value, formats: ['text'], onChange: next => { value = next; render(); },
  }));
  await act(async () => render());
  assert.equal(document.querySelectorAll('[role=textbox]').length, 1);
  assert.ok(!button('Embeds') && !button('Components') && !button('Embed') && !button('Action row'));
  const box = document.querySelector('[role=textbox]');
  await act(async () => {
    box.focus();
    box.textContent = 'Only text';
    box.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
  assert.deepEqual(serialize(value), { content: 'Only text', embeds: [], components: [] });
});
