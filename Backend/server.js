import dotenv from "dotenv";
import app from "./app.js";
import cloudinary from "cloudinary";
import logger from "./utils/logger.js";
import * as Sentry from '@sentry/node'

dotenv.config();

if (process.env.SENTRY_DSN) {
    Sentry.init({ dsn: process.env.SENTRY_DSN, environment: process.env.NODE_ENV || 'development' })
    logger.info('Sentry initialized')
}

cloudinary.v2.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
});

// capture unhandled exceptions/rejections
process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason)
    if (process.env.SENTRY_DSN) Sentry.captureException(reason)
})

process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err)
    if (process.env.SENTRY_DSN) Sentry.captureException(err)
    process.exit(1)
})

const PORT = process.env.PORT || 4000;
// Bind to 0.0.0.0 to accept IPv4 connections (avoids cases where Node binds only to IPv6 loopback)
app.listen(PORT, '0.0.0.0', ()=>{
    logger.info(`Server listening on port ${PORT}`)
});