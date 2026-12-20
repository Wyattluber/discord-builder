import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROOT_BLOCK_KINDS, CHILD_BLOCK_KINDS, ITEM_BLOCK_KINDS, countComponents, countRendered,
  deserialize, serialize, makeBlock, validate, resolveSlots } from '../dist/core.js';
import { preparePayload, sendComponentsMessage } from '../dist/runtime.js';

const text = content => ({type:10,content});
const fold = {type:24,items:[
  {label:'When?', description:'For %user%', expanded:false, components:[text('## Hello %user%')]},
  {label:'Help', expanded:true, components:[
    {type:14, divider:true, spacing:1},
    {type:1,components:[{type:2,style:5,label:'Read more',url:'https://example.com'}]},
  ]},
]};

test('both Add menus contain all supported message layouts and items cannot nest', () => {
  const ordinary = ['text','section','separator','media_gallery','file','action_row'];
  assert.deepEqual(ROOT_BLOCK_KINDS,['container', ...ordinary,'collapsible']);
  assert.deepEqual(CHILD_BLOCK_KINDS,[...ordinary,'collapsible']);
  assert.deepEqual(ITEM_BLOCK_KINDS,ordinary);
  const model = deserialize([{type:24,items:[{label:'No nesting',components:[fold,{type:17,components:[]},text('OK')]}]}]);
  assert.deepEqual(serialize(model).components[0].items[0].components,[text('OK')]);
});

test('native collapsibles round-trip and are sent inside a container and at the root', async () => {
  const components = [fold,{type:17,components:[fold]}];
  const model = deserialize({components});
  assert.deepEqual(validate(model),[]);
  assert.equal(countComponents(model.components),11);
  assert.equal(countRendered(components),11);
  const stored = serialize(model);
  assert.deepEqual(stored.components,components);
  const result = preparePayload(stored,{user:'Wyatt'});
  const client = {rest:{post:async (_, {body}) => body}};
  const sent = await sendComponentsMessage(client,'123',result.components);
  assert.equal(sent.flags,32768);
  assert.equal(sent.components[0].items[0].description,'For Wyatt');
  assert.equal(sent.components[1].components[0].items[0].components[0].content,'## Hello Wyatt');
  assert.equal(sent.components[1].components[0].items[1].components[1].components[0].url,'https://example.com');
  assert.throws(() => resolveSlots(Array(9).fill(fold),[]), /max 40/);
});

test('an optional answer can disappear without leaving invalid empty items', () => {
  const components = [{type:17,components:[
    {type:24,items:[{label:'Optional', components:[text('%empty%')]}]},
    {type:24,items:[{label:'%long%', description:'%empty%', components:[text('Answer')]}, {label:'Empty',components:[text(' ')]}]},
  ]}];
  const result = preparePayload({components},{empty:'',long:'x'.repeat(150)});
  assert.deepEqual(result.components[0].components,[{type:24, items:[{label:'x'.repeat(100),components:[text('Answer')]}]}]);
});

test('invalid collapsible labels, item counts and missing content are reported', () => {
  const block = makeBlock('collapsible');
  const errors = () => validate({components:[block]}).filter(i => i.level === 'error' && i.block === 'collapsible');
  assert.equal(errors().length,1);
  block.items[0].children[0].content = 'Answer';
  assert.equal(errors().length,0);
  block.items[0].label = ' ';
  block.items[0].description = 'x'.repeat(101);
  assert.equal(errors().length,2);
  block.items = Array(11).fill(block.items[0]);
  assert.match(errors()[0].message,/1 to 10/);
});
