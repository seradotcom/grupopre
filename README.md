# Prueba técnica de backend

Operaciones de dominio para trabajar con un árbol de categorías. El punto de entrada es `src/index.js`.

## Ejecución

Con Node.js 22 o posterior, ejecutar `node --test` desde la raíz. También funciona `npm test`. El proyecto usa los módulos y el ejecutor de pruebas de Node.js, sin dependencias externas.

## Fases completadas

1. `getActiveLeafPaths(structure)` devuelve las rutas de las hojas activas en ramas activas.
2. `findCategoryById(structure, id)` devuelve `{ node, path, depth, parentId, isLeaf }` o `null` si no encuentra el ID.
3. `analyzeStructure(structure)` devuelve `{ activeLeafPaths, totalNodes, activeNodes, inactiveNodes, maxDepth, anomalies }`. Cada anomalía incluye `{ code, id, path, detail }`.

## Decisiones

- La entrada es una categoría raíz. Las rutas incluyen su nombre, usan `/` como separador y se ordenan con la configuración regional española.
- La raíz tiene profundidad `0` y `parentId: null`. La búsqueda incluye categorías inactivas y compara IDs sin convertir tipos. `node` es una referencia al objeto original.
- El recorrido usa una pila explícita. Cada entrada conserva un enlace a su padre para construir una ruta cuando hace falta devolverla.
- Los IDs son enteros seguros, los nombres necesitan algún carácter distinto de espacios y `active` es un booleano. Se recortan espacios en los extremos del nombre al construir rutas y se conserva el dato original.
- Se descarta la rama de un nodo con identidad o actividad inválida, una referencia a un ancestro o un ID repetido. El primer nodo aceptado para cada ID gana en orden de profundidad, de izquierda a derecha. Una lista `subcategories` inválida o ausente se reporta y se lee como vacía. Si la lista existe y contiene entradas inválidas, el padre sigue contando como categoría con hijos.
- El análisis cuenta el valor de `active` de cada nodo aceptado, incluso dentro de una rama inactiva. Para incluir una ruta, la hoja y todos sus ancestros deben estar activos. Si no hay nodos aceptados, `maxDepth` vale `0`.
- En una anomalía, `path` llega hasta el último nombre disponible e `id` recoge el valor cuando es número finito, texto o booleano. Si no se pueden informar, se devuelve `null` en el campo correspondiente.

## Complejidad

Sea `n` la cantidad de entradas visitadas, incluidos los hijos inválidos, y `h` la profundidad máxima. Con nombres de tamaño acotado, el recorrido cuesta O(n) y usa O(h) para la pila y el conjunto de ancestros, además de O(n) para recordar IDs. La búsqueda se detiene al encontrar el ID y arma una sola ruta en O(h).

El listado y el análisis también pagan el costo de armar las rutas que devuelven. Es proporcional al tamaño de esas rutas y, para el análisis, al de las rutas parciales de las anomalías. Ordenar `k` rutas hace O(k log k) comparaciones, cuyo costo depende de la longitud de las cadenas. El reporte y las rutas ocupan espacio proporcional a su salida.

La pila avanza un hijo a la vez y no usa recursión de JavaScript. Guardar enlaces a los padres evita copiar la ruta completa en cada nivel. Hay una prueba con 20 000 categorías en una sola rama.
