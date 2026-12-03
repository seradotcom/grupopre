export function getActiveLeafPaths(root) {
  const paths = [];

  function visit(category, parentPath) {
    if (category.active === false) {
      return;
    }

    let currentPath = category.name;
    if (parentPath !== '') {
      currentPath = parentPath + '/' + category.name;
    }

    if (category.subcategories.length === 0) {
      paths.push(currentPath);
      return;
    }

    for (const child of category.subcategories) {
      visit(child, currentPath);
    }
  }

  visit(root, '');

  paths.sort(function (firstPath, secondPath) {
    return firstPath.localeCompare(secondPath, 'es');
  });

  return paths;
}
