import express from "express";
import { config } from "dotenv";
import fs from 'fs'
import path from 'path'
import cors from "cors"
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import { dbConnection } from "./database/dbConnection.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import userRouter from "./router/userRouter.js"
import messageRouter from "./router/messageRouter.js"
import appointmentRouter from "./router/appointmentRouter.js"
import videoRouter from "./router/videoRouter.js"
import client from 'prom-client'
import { swaggerUi, swaggerSpec } from './config/swagger.js'

// Configuración de métricas básicas de Prometheus
const collectDefaultMetrics = client.collectDefaultMetrics
collectDefaultMetrics({ timeout: 5000 })

// Contador de peticiones HTTP para Prometheus
const httpRequestCounter = new client.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'code']
})

// Middleware que incrementa el contador de peticiones HTTP cuando se completa la respuesta
function metricsMiddleware(req, res, next) {
    res.on('finish', () => {
        try { httpRequestCounter.inc({ method: req.method, route: req.route ? req.route.path : req.path, code: res.statusCode }) } catch (e) { }
    })
    next()
}

const app = express();

// Carga la configuración desde el archivo .env según la ubicación del proceso
const configPath = path.join(process.cwd(), 'Backend', 'config', 'config.env')
if (fs.existsSync(configPath)) {
    config({ path: configPath })
} else {
    config({ path: './config/config.env' })
}

// Construye la lista de orígenes permitidos desde variables de entorno
const allowedOrigins = (process.env.FRONTEND_ORIGINS || "").split(',').map(s => s.trim()).filter(Boolean);
if (process.env.FRONTEND_ADMIN && !allowedOrigins.includes(process.env.FRONTEND_ADMIN)) allowedOrigins.push(process.env.FRONTEND_ADMIN);
if (process.env.FRONTEND_PATIENT && !allowedOrigins.includes(process.env.FRONTEND_PATIENT)) allowedOrigins.push(process.env.FRONTEND_PATIENT);
if (process.env.FRONTEND_DOCTOR && !allowedOrigins.includes(process.env.FRONTEND_DOCTOR)) allowedOrigins.push(process.env.FRONTEND_DOCTOR);

// Configura CORS para permitir solo orígenes específicos
app.use(cors({
    origin: function (origin, callback) {
        // Permite peticiones sin origen (curl, postman, etc.)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            return callback(null, true);
        } else {
            return callback(new Error('CORS policy: origin not allowed'), false);
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true
}));

// Middlewares para parseo de cookies, JSON y datos de formularios
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(metricsMiddleware)

// Endpoint que expone las métricas para Prometheus
app.get('/metrics', async (req, res) => {
    try {
        res.set('Content-Type', client.register.contentType)
        res.end(await client.register.metrics())
    } catch (ex) {
        res.status(500).end(ex)
    }
})

// Middleware para manejo de archivos subidos
app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: '/tmp/'
}))

// Endpoint para la documentación Swagger de la API
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'SystemIPS API Docs'
}))

// Routers de las diferentes rutas de la API
app.use("/api/v1/message", messageRouter)
app.use("/api/v1/user", userRouter)
app.use("/api/v1/appointment", appointmentRouter)
app.use("/api/v1/video", videoRouter)

// Endpoint de verificación de salud del servicio
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'System IPS Backend',
        version: '1.0.0'
    });
});

// Establece la conexión con la base de datos
dbConnection();

// Middleware global para manejo de errores
app.use(errorMiddleware)

export default app;