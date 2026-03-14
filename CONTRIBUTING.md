# Guia de trabajo colaborativo

Este repositorio usa una estrategia simple de ramas para desarrollo colaborativo en GitHub.

## Ramas principales

- `develop`: rama de integracion de cambios del equipo.
- `preproduction`: rama para validacion interna y QA.
- `production`: rama estable para despliegue.

## Ramas auxiliares

- `feature/nombre-cambio`: nuevas funcionalidades.
- `fix/nombre-error`: correcciones normales.
- `hotfix/nombre-error`: correcciones urgentes desde `production`.
- `docs/nombre-cambio`: documentacion.

## Flujo recomendado

1. Crear una rama desde `develop`.
2. Trabajar y hacer commits pequenos.
3. Subir la rama al remoto.
4. Abrir Pull Request hacia `develop`.
5. Promover `develop` hacia `preproduction`.
6. Promover `preproduction` hacia `production`.

## Ejemplo rapido

```powershell
git checkout develop
git pull origin develop
git checkout -b feature/nueva-funcionalidad
git add .
git commit -m "Add new functionality"
git push -u origin feature/nueva-funcionalidad
```

## Buenas practicas

- No subir `.env`, logs ni archivos generados.
- No trabajar directamente en `production`.
- Hacer Pull Requests pequenos y faciles de revisar.
- Proteger ramas `preproduction` y `production` en GitHub.
