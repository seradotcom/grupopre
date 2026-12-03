import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getActiveLeafPaths } from '../src/index.js';
import { makeCatalog } from './fixtures/catalog.js';

test('lists active leaf paths in alphabetical order', () => {
  assert.deepEqual(getActiveLeafPaths(makeCatalog()), [
    'Electrónica/Accesorios',
    'Electrónica/Celulares',
    'Electrónica/Computadoras/Laptops',
  ]);
});

test('excludes active leaves below an inactive parent', () => {
  const catalog = makeCatalog();
  catalog.subcategories[0].active = false;

  assert.deepEqual(getActiveLeafPaths(catalog), [
    'Electrónica/Accesorios',
    'Electrónica/Celulares',
  ]);
});

test('includes the root when it is an active leaf', () => {
  const catalog = makeCatalog();
  catalog.subcategories = [];

  assert.deepEqual(getActiveLeafPaths(catalog), ['Electrónica']);
});

test('returns no paths when the root is inactive', () => {
  const catalog = makeCatalog();
  catalog.active = false;

  assert.deepEqual(getActiveLeafPaths(catalog), []);
});
