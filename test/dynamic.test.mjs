import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serialize, deserialize, resolveSlots, countRendered, applyTemplatePins } from '../dist/core.js';
import { preparePayload, sendComponentsMessage } from '../dist/runtime.js';

const source = (size = 5) => ({
  key: 'items', label: 'Items', required: true, overflow: true,
  select: { custom_id: 'pick', placeholder: 'Choose' },
  actions: Array.from({ length: size }, (_, i) => ({
    custom_id: 'open:' + i, value: String(i), label: 'Item ' + i, style: 1, key: 'item' + i,
  })),
});
const marker = { type: 'dbx.slot', source: 'items', layout: 'overflow', visible: 2 };
const text = { type: 10, content: 'hello' };
const box = (...components) => ({ type: 17, components });

test('placements round trip without granting actions, unknowns or duplicates', async () => {
  const raw = { components: [box(text, { ...marker, custom_id: 'fake' }), marker, { ...marker, source:'other' }] };
  const saved = serialize(deserialize(raw));
  assert.deepEqual(saved.components[0].components[1], marker);
  assert.deepEqual(preparePayload(saved, {}).components, [box(text)]);
  const deferred = preparePayload(saved, {}, {deferSlots:true});
  await assert.rejects(sendComponentsMessage({rest:{}}, 'channel', deferred.components), /Unresolved/);
  const {components} = preparePayload(saved, {}, { sources:[source()] });
  assert.equal(components.length, 1);
  assert.equal(countRendered(components), 9);
  const buttons = components[0].components[1].components;
  assert.deepEqual(buttons.map(b => b.type), [2,2,25]);
  assert.deepEqual(buttons[2].groups[0].components.map(i => i.custom_id), ['open:2','open:3','open:4']);
  assert.ok(!JSON.stringify(components).includes('dbx.'));
  assert.equal(resolveSlots([text], [source()])[1].components.length, 5);
});

test('zero, eight and larger lists keep every option exactly once', () => {
  assert.deepEqual(resolveSlots([box(marker)], [source(0)]), []);
  const menu = resolveSlots([{...marker,visible:0}], [source(8)])[0].components[0];
  assert.equal(menu.groups[0].components.length, 8);
  assert.equal(resolveSlots([], [source(30)])[0].components[0].type, 3);
  const rows = resolveSlots([marker], [source(30)]);
  assert.deepEqual(rows.slice(1).map(r => r.components[0].options.length), [25,3]);
  assert.deepEqual(rows.slice(1).map(r => r.components[0].custom_id), ['pick','pick:1']);
  assert.throws(() => resolveSlots(Array(39).fill(text), [source()]), /max 40/);
});

test('trusted text and action pins survive a deleted container and a forged server payload', () => {
  const trustedTemplate = { components: [
    {...text, dbx_pin:'top', content:'%owner%' }, box({...marker, dbx_pin:'bottom'}),
  ]};
  const copy = { components: [{ ...text, content:'forged', dbx_pin:'bottom' }, marker, text] };
  const merged = applyTemplatePins(copy.components, trustedTemplate.components);
  assert.deepEqual(applyTemplatePins(merged, trustedTemplate.components), merged);
  assert.deepEqual(serialize(deserialize({components: merged})).components, merged);
  const rendered = preparePayload(copy, {owner:'Wyatt'}, {trustedTemplate, sources:[source()]});
  assert.equal(rendered.components[0].content,'Wyatt');
  assert.equal(rendered.components[1].content,'hello');
  assert.equal(rendered.components[2].components[0].components[2].type,25);
  assert.doesNotMatch(JSON.stringify(rendered), /dbx|forged/);
});

test('host opts into appearance overrides, IDs and disabled state stay with the host', () => {
  const spec = source(1);
  spec.actions[0].disabled = true;
  const slot = {...marker, overrides:{item0:{custom_id:'fake',label:'Press',style:3,disabled:false}}};
  assert.equal(resolveSlots([slot], [spec])[0].components[0].label,'Item 0');
  spec.customize = true;
  assert.deepEqual(resolveSlots([slot], [spec])[0].components[0],
    { type:2, label:'Press', style:3, disabled:true, custom_id:'open:0' });
});
