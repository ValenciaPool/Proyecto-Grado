import jwt from 'jsonwebtoken'
import { User } from '../models/userSchema.js'
import ErrorHandler from './errorMiddleware.js'
import { catchAsyncErrors } from './catchAsyncErrors.js'
import logger from '../utils/logger.js'

// Verifica el token JWT y adjunta el usuario autenticado a req.user
export const verifyToken = catchAsyncErrors(async (req, res, next) => {
    let token = req.cookies?.adminToken || req.cookies?.doctorToken || req.cookies?.patientToken || null
    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
        logger.warn('verifyToken: no token provided')
        return next(new ErrorHandler('Token no proporcionado. Inicia sesión.', 401))
    }

    let decoded
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)
    } catch (err) {
        logger.warn('verifyToken - token verify error', { message: err.message })
        return next(new ErrorHandler('Token inválido o expirado.', 401))
    }

    const user = await User.findById(decoded.id)
    if (!user) {
        logger.warn('verifyToken - user not found', { id: decoded.id })
        return next(new ErrorHandler('Usuario no encontrado.', 404))
    }
    if (user.isActive === false) {
        logger.warn('verifyToken - account inactive', { id: decoded.id })
        return next(new ErrorHandler('Cuenta inactiva.', 403))
    }

    req.user = user
    next()
})

// Verifica si el usuario tiene el permiso específico requerido (formato 'recurso:accion')
export const authorize = (permission) => catchAsyncErrors(async (req, res, next) => {
    if (!req.user) {
        logger.warn('authorize - no req.user present for permission check', { permission })
        return next(new ErrorHandler('Autenticación requerida antes de autorizar.', 401))
    }

    const perms = req.user.getEffectivePermissions()
    if (perms.includes(permission)) return next()

    // Also allow wildcard patterns: resource:* or *:action or *
    const [resPart, actPart] = permission.split(':')
    if (perms.includes(`${resPart}:*`) || perms.includes(`*:${actPart}`) || perms.includes('*')) return next()

    logger.info('authorize - permission denied', { userId: req.user._id, permission, userPermissions: perms })
    return next(new ErrorHandler('Usuario no autorizado para esta acción.', 403))
})

// Verifica si el usuario tiene uno de los roles especificados en el array
export const requireRoles = (roles = []) => catchAsyncErrors(async (req, res, next) => {
    if (!req.user) {
        logger.warn('requireRoles - no req.user present', { roles })
        return next(new ErrorHandler('Autenticación requerida antes de autorizar.', 401))
    }
    if (roles.includes(req.user.role)) return next()
    logger.info('requireRoles - role denied', { userId: req.user._id, roles, userRole: req.user.role })
    return next(new ErrorHandler('Usuario no autorizado para este recurso (rol).', 403))
})

export default { verifyToken, authorize, requireRoles }
