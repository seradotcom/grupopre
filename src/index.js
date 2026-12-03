import { categoryPath, walkCategories } from './traversal.js';

const alphabeticalOrder = new Intl.Collator('es');

function isActiveLeaf(entry) {
  return entry.branchActive && entry.children.length === 0;
}

/** Returns alphabetically sorted paths to active leaves in active branches. */
export function getActiveLeafPaths(structure) {
  const paths = [];
  for (const entry of walkCategories(structure)) {
    if (isActiveLeaf(entry)) {
      paths.push(categoryPath(entry));
    }
  }
  return paths.sort(alphabeticalOrder.compare);
}

/** Returns the matching node and its location, or null if the ID is absent. */
export function findCategoryById(structure, id) {
  for (const entry of walkCategories(structure)) {
    if (entry.node.id === id) {
      return {
        node: entry.node,
        path: categoryPath(entry),
        depth: entry.depth,
        parentId: entry.parent?.node.id ?? null,
        isLeaf: entry.children.length === 0,
      };
    }
  }
  return null;
}

/** Summarizes accepted categories and reports anomalies in traversal order. */
export function analyzeStructure(structure) {
  const activeLeafPaths = [];
  const anomalies = [];
  let totalNodes = 0;
  let activeNodes = 0;
  let maxDepth = 0;

  for (const entry of walkCategories(structure, (anomaly) => anomalies.push(anomaly))) {
    totalNodes += 1;
    if (entry.node.active) activeNodes += 1;
    maxDepth = Math.max(maxDepth, entry.depth);

    if (isActiveLeaf(entry)) {
      activeLeafPaths.push(categoryPath(entry));
    }
  }

  return {
    activeLeafPaths: activeLeafPaths.sort(alphabeticalOrder.compare),
    totalNodes,
    activeNodes,
    inactiveNodes: totalNodes - activeNodes,
    maxDepth,
    anomalies,
  };
}
