# Prueba técnica de backend

Operaciones de dominio para trabajar con un árbol de categorías. El punto de entrada es `src/index.js`.

## Ejecución

Con Node.js 22 o posterior, ejecutar `node --test` desde la raíz. También funciona `npm test`. El proyecto usa los módulos y el ejecutor de pruebas de Node.js, sin dependencias externas.

## Fases completadas

1. `getActiveLeafPaths(structure)` devuelve las rutas de las hojas activas en ramas activas.
2. `findCategoryById(structure, id)` devuelve `{ node, path, depth, parentId, isLeaf }` o `null` si no encuentra el ID.

## Decisiones

- La entrada es una categoría raíz. Las rutas incluyen su nombre, usan `/` como separador y se ordenan con la configuración regional española.
- La raíz tiene profundidad `0` y `parentId: null`. La búsqueda incluye categorías inactivas y compara IDs sin convertir tipos. `node` es una referencia al objeto original.
- El listado y la búsqueda recorren el árbol de forma recursiva. La búsqueda se detiene al encontrar el ID.
