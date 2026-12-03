import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyzeStructure, findCategoryById, getActiveLeafPaths } from '../src/index.js';
import { makeCatalog } from './fixtures/catalog.js';

test('counts nodes by their own activity flag and filters paths by branch', () => {
  const catalog = makeCatalog();
  catalog.subcategories[0].active = false;

  assert.deepEqual(analyzeStructure(catalog), {
    activeLeafPaths: ['Electrónica/Accesorios', 'Electrónica/Celulares'],
    totalNodes: 6,
    activeNodes: 4,
    inactiveNodes: 2,
    maxDepth: 2,
    anomalies: [],
  });
});

test('reports malformed children and keeps processing siblings', () => {
  const catalog = {
    id: 1,
    name: ' Catalog ',
    active: true,
    subcategories: [
      null,
      undefined,
      42,
      { id: '2', name: 'Strings', active: true, subcategories: [] },
      { id: 3, name: ' ', active: true, subcategories: [] },
      { id: 4, name: 'Unknown', active: 'true', subcategories: [] },
      { id: 5, name: ' Missing ', active: true },
      { id: 6, name: 'Invalid', active: true, subcategories: {} },
      { id: 7, name: ' Valid ', active: true, subcategories: [] },
    ],
  };
  const report = analyzeStructure(catalog);

  assert.equal(report.totalNodes, 4);
  assert.deepEqual(report.activeLeafPaths, ['Catalog/Invalid', 'Catalog/Missing', 'Catalog/Valid']);
  assert.deepEqual(report.anomalies.map(({ code, id, path }) => [code, id, path]), [
    ['NULL_CHILD', null, 'Catalog'],
    ['NULL_CHILD', null, 'Catalog'],
    ['INVALID_NODE', null, 'Catalog'],
    ['INVALID_ID', '2', 'Catalog/Strings'],
    ['INVALID_NAME', 3, 'Catalog'],
    ['INVALID_ACTIVE', 4, 'Catalog/Unknown'],
    ['INVALID_SUBCATEGORIES', 5, 'Catalog/Missing'],
    ['INVALID_SUBCATEGORIES', 6, 'Catalog/Invalid'],
  ]);
  assert.ok(report.anomalies.every(({ detail }) => typeof detail === 'string' && detail.length > 0));
  assert.deepEqual(getActiveLeafPaths(catalog), report.activeLeafPaths);
  assert.equal(findCategoryById(catalog, 5).isLeaf, true);
  assert.equal(findCategoryById(catalog, 7).path, 'Catalog/Valid');
  assert.equal(catalog.subcategories[6].name, ' Missing ');
  assert.equal(catalog.subcategories[6].subcategories, undefined);
});

test('reports an invalid root with no usable path', () => {
  const report = analyzeStructure(null);

  assert.equal(report.totalNodes, 0);
  assert.equal(report.maxDepth, 0);
  assert.deepEqual(report.activeLeafPaths, []);
  assert.equal(report.anomalies[0].code, 'INVALID_NODE');
  assert.equal(report.anomalies[0].path, null);
});

test('a declared child keeps its parent from being a leaf even if the child is invalid', () => {
  const catalog = { id: 1, name: 'Catalog', active: true, subcategories: [null] };

  assert.deepEqual(getActiveLeafPaths(catalog), []);
  assert.equal(findCategoryById(catalog, 1).isLeaf, false);
});

test('reports a cycle without counting the repeated ancestor', () => {
  const catalog = makeCatalog();
  catalog.subcategories[0].subcategories.push(catalog);

  const report = analyzeStructure(catalog);

  assert.equal(report.totalNodes, 6);
  assert.deepEqual(report.anomalies.map(({ code, id, path }) => [code, id, path]), [
    ['CYCLE_DETECTED', 1, 'Electrónica/Computadoras/Electrónica'],
  ]);
  assert.equal(findCategoryById(catalog, 4).node.id, 4);
});

test('keeps the first occurrence of an ID and distinguishes shared objects from cycles', () => {
  const catalog = makeCatalog();
  catalog.subcategories.push(
    { id: 3, name: 'Duplicate', active: true, subcategories: [] },
    catalog.subcategories[0].subcategories[0],
  );

  const report = analyzeStructure(catalog);

  assert.equal(report.totalNodes, 6);
  assert.deepEqual(report.anomalies.map(({ code, id, path }) => [code, id, path]), [
    ['DUPLICATE_ID', 3, 'Electrónica/Duplicate'],
    ['DUPLICATE_ID', 5, 'Electrónica/Laptops'],
  ]);
  assert.equal(findCategoryById(catalog, 3).path, 'Electrónica/Celulares');
  assert.equal(report.activeLeafPaths.length, 3);
});

test('handles a chain of 20,000 categories without recursion', () => {
  const depth = 19_999;
  let root = { id: depth, name: 'End', active: true, subcategories: [] };
  for (let id = depth - 1; id >= 0; id -= 1) {
    root = { id, name: 'Level', active: true, subcategories: [root] };
  }

  const report = analyzeStructure(root);
  const result = findCategoryById(root, depth);

  assert.equal(report.totalNodes, 20_000);
  assert.equal(report.maxDepth, depth);
  assert.deepEqual(report.anomalies, []);
  assert.deepEqual(report.activeLeafPaths, ['Level/'.repeat(depth) + 'End']);
  assert.equal(result.depth, depth);
  assert.equal(result.parentId, depth - 1);
});
