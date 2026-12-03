function appendCategoryName(parentPath, name) {
  if (parentPath === '') {
    return name;
  }
  return parentPath + '/' + name;
}

export function getActiveLeafPaths(root) {
  const paths = [];

  function visit(category, parentPath) {
    if (category.active === false) {
      return;
    }

    const currentPath = appendCategoryName(parentPath, category.name);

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

export function findCategoryById(root, id) {
  function visit(category, parentPath, depth, parentId) {
    const currentPath = appendCategoryName(parentPath, category.name);

    if (category.id === id) {
      return {
        node: category,
        path: currentPath,
        depth,
        parentId,
        isLeaf: category.subcategories.length === 0,
      };
    }

    for (const child of category.subcategories) {
      const result = visit(child, currentPath, depth + 1, category.id);
      if (result !== null) {
        return result;
      }
    }

    return null;
  }

  return visit(root, '', 0, null);
}
