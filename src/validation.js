export function categoryName(node) {
  return typeof node?.name === 'string' ? node.name.trim() : '';
}

export function readCategory(node, isChild, report) {
  if ((node === null || node === undefined) && isChild) {
    report('NULL_CHILD', 'A child is null or undefined.');
    return null;
  }
  if (node === null || typeof node !== 'object' || Array.isArray(node)) {
    report('INVALID_NODE', 'Expected a category object.');
    return null;
  }

  const name = categoryName(node);
  let valid = true;

  if (!Number.isSafeInteger(node.id)) {
    report('INVALID_ID', 'Expected an integer category ID within the safe range.');
    valid = false;
  }
  if (name === '') {
    report('INVALID_NAME', 'Expected a non-empty category name.');
    valid = false;
  }
  if (typeof node.active !== 'boolean') {
    report('INVALID_ACTIVE', 'Expected active to be a boolean.');
    valid = false;
  }

  let children = node.subcategories;
  if (!Array.isArray(children)) {
    report('INVALID_SUBCATEGORIES', 'Expected subcategories to be an array.');
    children = [];
  }

  return valid ? { name, children } : null;
}
