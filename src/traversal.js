import { categoryName, readCategory } from './validation.js';

export function* walkCategories(root, onAnomaly) {
  const seenIds = new Set();
  const ancestors = new Set();

  function enter(node, parent) {
    function report(code, detail) {
      if (!onAnomaly) return;

      const name = categoryName(node);
      const location = name ? { name, parent } : parent;
      const rawId = node?.id;
      const hasDisplayableId = Number.isFinite(rawId) || typeof rawId === 'string'
        || typeof rawId === 'boolean';
      onAnomaly({
        code,
        id: hasDisplayableId ? rawId : null,
        path: location ? categoryPath(location) : null,
        detail,
      });
    }

    // Check the current branch first so a back edge is reported as a cycle.
    if (ancestors.has(node)) {
      report('CYCLE_DETECTED', 'The category references an ancestor in its branch.');
      return null;
    }

    const category = readCategory(node, parent !== null, report);
    if (!category) return null;

    if (seenIds.has(node.id)) {
      report('DUPLICATE_ID', 'This ID already appeared in the tree.');
      return null;
    }

    seenIds.add(node.id);
    ancestors.add(node);
    return {
      node,
      parent,
      name: category.name,
      children: category.children,
      depth: parent ? parent.depth + 1 : 0,
      branchActive: node.active && (!parent || parent.branchActive),
      nextChildIndex: 0,
    };
  }

  const rootEntry = enter(root, null);
  if (!rootEntry) return;
  const stack = [rootEntry];
  yield rootEntry;

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    if (current.nextChildIndex === current.children.length) {
      ancestors.delete(current.node);
      stack.pop();
      continue;
    }

    const child = current.children[current.nextChildIndex];
    current.nextChildIndex += 1;
    const childEntry = enter(child, current);
    if (!childEntry) continue;
    stack.push(childEntry);
    yield childEntry;
  }
}

export function categoryPath(entry) {
  const names = [];
  for (let current = entry; current; current = current.parent) {
    names.push(current.name);
  }
  return names.reverse().join('/');
}
