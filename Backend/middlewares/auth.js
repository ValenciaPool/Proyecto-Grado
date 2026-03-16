import { verifyToken as rbacVerifyToken, requireRoles } from './rbac.js'
import { catchAsyncErrors } from "./catchAsyncErrors.js"
import ErrorHandler from "./errorMiddleware.js";
import logger from '../utils/logger.js'

// Legacy compatibility wrappers: use RBAC verifyToken and requireRoles under the hood
// so existing route imports keep working while we migrate routes to authorize(permission).

// Verifica que el usuario esté autenticado y tenga rol de Admin
export const isAdminAuthenticated = catchAsyncErrors(async (req, res, next) => {
    // require token and role Admin
    await rbacVerifyToken(req, res, (err) => { if (err) return next(err) })
    if (!req.user) {
        logger.warn('isAdminAuthenticated - no user attached after verifyToken')
        return next(new ErrorHandler('Usuario no autenticado.', 401))
    }
    if (req.user.role !== 'Admin') {
        logger.info('isAdminAuthenticated - role mismatch', { userId: req.user._id, role: req.user.role })
        return next(new ErrorHandler('Usuario no autorizado (requiere Admin).', 403))
    }
    return next()
})

// Verifica que el usuario esté autenticado y tenga rol de Patient
export const isPatientAuthenticated = catchAsyncErrors(async (req, res, next) => {
    await rbacVerifyToken(req, res, (err) => { if (err) return next(err) })
    if (!req.user) {
        logger.warn('isPatientAuthenticated - no user attached after verifyToken')
        return next(new ErrorHandler('Usuario no autenticado.', 401))
    }
    if (req.user.role !== 'Patient') {
        logger.info('isPatientAuthenticated - role mismatch', { userId: req.user._id, role: req.user.role })
        return next(new ErrorHandler('Usuario no autorizado (requiere Patient).', 403))
    }
    return next()
})

// Verifica que el usuario esté autenticado y tenga rol de Doctor
export const isDoctorAuthenticated = catchAsyncErrors(async (req, res, next) => {
    await rbacVerifyToken(req, res, (err) => { if (err) return next(err) })
    if (!req.user) {
        logger.warn('isDoctorAuthenticated - no user attached after verifyToken')
        return next(new ErrorHandler('Usuario no autenticado.', 401))
    }
    if (req.user.role !== 'Doctor') {
        logger.info('isDoctorAuthenticated - role mismatch', { userId: req.user._id, role: req.user.role })
        return next(new ErrorHandler('Usuario no autorizado (requiere Doctor).', 403))
    }
    return next()
})

// Verifica que el usuario esté autenticado y tenga rol de Admin o Doctor
export const isAdminOrDoctorAuthenticated = catchAsyncErrors(async (req, res, next) => {
    await rbacVerifyToken(req, res, (err) => { if (err) return next(err) })
    if (!req.user) {
        logger.warn('isAdminOrDoctorAuthenticated - no user attached after verifyToken')
        return next(new ErrorHandler('Usuario no autenticado.', 401))
    }
    if (req.user.role !== 'Admin' && req.user.role !== 'Doctor') {
        logger.info('isAdminOrDoctorAuthenticated - role mismatch', { userId: req.user._id, role: req.user.role })
        return next(new ErrorHandler('Usuario no autorizado (requiere Admin o Doctor).', 403))
    }
    return next()
})