# System IPS

Sistema web de telemedicina para una IPS de nivel I, con modulos de administracion, pacientes, doctores, videollamadas y backend API.

## Modulos

- `Backend`: API Express + MongoDB + metricas Prometheus.
- `Frontend-Admin`: portal administrativo.
- `Frontend-Patient`: portal de pacientes.
- `Frontend-Doctor`: portal de doctores.
- `Frontend-Meetings`: modulo de videollamadas.
- `docker-compose.yml`: orquestacion completa del entorno.

## Tecnologias principales

- Node.js
- Express
- MongoDB
- React / Vite
- Docker / Docker Compose
- VideoSDK
- Prometheus metrics

## Requisitos

- Docker Desktop
- Docker Compose
- Git

## Ejecucion rapida con Docker

1. Clonar el repositorio.
2. Crear el archivo `.env` en la raiz usando como base `.env.example`.
3. Ejecutar:

```powershell
docker compose up -d --build
```

4. Verificar servicios:

```powershell
docker compose ps
```

## URLs del sistema

- Admin: `http://localhost:5173`
- Paciente: `http://localhost:5174`
- Doctor: `http://localhost:5175`
- Meetings: `http://localhost:3000`
- Backend health: `http://localhost:4000/api/v1/health`
- Swagger: `http://localhost:4000/api-docs`
- Metrics: `http://localhost:4000/metrics`

## Variables de entorno

El archivo `.env` en la raiz debe contener al menos:

- `VITE_API_URL`
- `JWT_SECRET_KEY`
- `JWT_EXPIRES`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `VIDEOSDK_TOKEN`
- `FRONTEND_ORIGINS`
- `FRONTEND_ADMIN`
- `FRONTEND_PATIENT`

Usa `.env.example` como plantilla. Si el repositorio sera publico, no subas secretos reales y rota cualquier credencial usada previamente.

## Flujo de ramas

Estrategia recomendada:

- `develop`: integracion de cambios del equipo.
- `preproduction`: validacion interna / QA.
- `production`: rama estable para despliegue.
- `feature/*`: ramas de desarrollo por funcionalidad.
- `hotfix/*`: correcciones urgentes desde produccion.

Flujo sugerido:

1. Crear rama `feature/*` desde `develop`.
2. Abrir Pull Request hacia `develop`.
3. Promover `develop` hacia `preproduction` cuando pase revision.
4. Promover `preproduction` hacia `production` para liberacion.

Guia detallada de colaboracion:

- Ver [CONTRIBUTING.md](c:/Users/USUARIO/Desktop/inicio/Trabajo%20de%20Grado/system_ips/CONTRIBUTING.md)

## Comandos utiles

Levantar entorno:

```powershell
docker compose up -d --build
```

Ver logs:

```powershell
docker compose logs -f backend
```

Detener entorno:

```powershell
docker compose down
```

Pruebas tecnicas:

```powershell
Set-Location Backend
npm run test:technical
```

Generar reporte de validacion:

```powershell
docker compose exec -T backend npm run report:validation
```

Sembrar citas de prueba:

```powershell
docker compose exec -T backend npm run seed:appointments
```

## Notas

- Los archivos `.env`, `Backend/config/config.env`, logs y reportes generados estan excluidos del versionamiento.
- Si vas a publicar el proyecto en GitHub, revisa y rota credenciales ya usadas en desarrollo antes de hacerlo publico.
