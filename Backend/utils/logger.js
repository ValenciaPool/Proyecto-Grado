import winston from 'winston'
import path from 'path'
import DailyRotateFile from 'winston-daily-rotate-file'

const { combine, timestamp, printf, json, colorize } = winston.format

const logFormat = printf(({ level, message, timestamp, ...meta }) => {
  const base = `${timestamp} [${level}] : ${message}`
  if (Object.keys(meta).length) return `${base} ${JSON.stringify(meta)}`
  return base
})

const transports = []
transports.push(new winston.transports.Console({ format: combine(colorize(), timestamp(), logFormat) }))

// daily rotate files
transports.push(new DailyRotateFile({
  filename: path.join('logs', 'application-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  zippedArchive: true,
  maxSize: '20m',
  maxFiles: '14d',
  format: combine(timestamp(), json()),
}))

// separate errors file
transports.push(new DailyRotateFile({
  filename: path.join('logs', 'error-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  level: 'error',
  zippedArchive: true,
  maxSize: '20m',
  maxFiles: '30d',
  format: combine(timestamp(), json()),
}))

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  transports,
  exitOnError: false,
})

export default logger
