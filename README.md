# Prueba técnica de backend

Operaciones de dominio para trabajar con un árbol de categorías. El punto de entrada es `src/index.js`.

## Ejecución

Con Node.js 22 o posterior, ejecutar `node --test` desde la raíz. También funciona `npm test`. El proyecto usa los módulos y el ejecutor de pruebas de Node.js, sin dependencias externas.

## Fases completadas

1. `getActiveLeafPaths(structure)` devuelve las rutas de las hojas activas en ramas activas.

## Decisiones

- La entrada es una categoría raíz. Las rutas incluyen su nombre, usan `/` como separador y se ordenan con la configuración regional española.
- El recorrido es recursivo. Al llegar a una categoría inactiva, se omiten también sus descendientes.
