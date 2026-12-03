import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findCategoryById } from '../src/index.js';
import { makeCatalog } from './fixtures/catalog.js';

test('returns the node and its location for a nested category', () => {
  const catalog = makeCatalog();
  const result = findCategoryById(catalog, 5);

  assert.deepEqual(result, {
    node: catalog.subcategories[0].subcategories[0],
    path: 'Electrónica/Computadoras/Laptops',
    depth: 2,
    parentId: 2,
    isLeaf: true,
  });
  assert.equal(result.node, catalog.subcategories[0].subcategories[0]);
});

test('the root has depth zero and no parent', () => {
  const catalog = makeCatalog();

  assert.deepEqual(findCategoryById(catalog, 1), {
    node: catalog,
    path: 'Electrónica',
    depth: 0,
    parentId: null,
    isLeaf: false,
  });
});

test('finds inactive categories as well', () => {
  assert.equal(findCategoryById(makeCatalog(), 6).path, 'Electrónica/Computadoras/Desktops');
});

test('returns null when the ID is missing', () => {
  assert.equal(findCategoryById(makeCatalog(), 99), null);
  assert.equal(findCategoryById(makeCatalog(), '5'), null);
});
