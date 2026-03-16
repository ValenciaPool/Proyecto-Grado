/**
 * @swagger
 * tags:
 *   - name: Authentication
 *     description: Endpoints de autenticación y gestión de sesiones
 *   - name: Users
 *     description: Gestión de usuarios (Admins, Doctores, Pacientes)
 *   - name: Appointments
 *     description: Gestión de citas médicas
 *   - name: Messages
 *     description: Gestión de mensajes de contacto
 *   - name: Video
 *     description: Gestión de videollamadas y reuniones
 */

/**
 * @swagger
 * /api/v1/user/patient/register:
 *   post:
 *     summary: Registrar nuevo paciente
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - phone
 *               - identificacion
 *               - dob
 *               - gender
 *               - documentType
 *               - regimen
 *               - eps
 *               - address
 *               - city
 *               - department
 *               - password
 *               - confirmPassword
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Juan
 *               lastName:
 *                 type: string
 *                 example: Pérez
 *               email:
 *                 type: string
 *                 format: email
 *                 example: juan.perez@example.com
 *               phone:
 *                 type: string
 *                 example: "3001234567"
 *               identificacion:
 *                 type: string
 *                 example: "1234567890"
 *               dob:
 *                 type: string
 *                 format: date
 *                 example: "1990-05-15"
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Other]
 *                 example: Male
 *               documentType:
 *                 type: string
 *                 enum: [CC, CE, TI, PEP, RUT, NIT, PAS]
 *                 example: CC
 *               regimen:
 *                 type: string
 *                 enum: [Contributivo, Subsidiado]
 *                 example: Contributivo
 *               eps:
 *                 type: string
 *                 example: NUEVA EPS S.A.
 *               address:
 *                 type: string
 *                 example: Calle 123 #45-67
 *               city:
 *                 type: string
 *                 example: Bogotá
 *               department:
 *                 type: string
 *                 example: Cundinamarca
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Password123!
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *                 example: Password123!
 *     responses:
 *       200:
 *         description: Paciente registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 *       400:
 *         description: Datos inválidos o faltantes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/v1/user/login:
 *   post:
 *     summary: Iniciar sesión en el sistema
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - confirmPassword
 *               - role
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@systemips.co
 *               password:
 *                 type: string
 *                 format: password
 *                 example: AdminPass123!
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *                 example: AdminPass123!
 *               role:
 *                 type: string
 *                 enum: [Admin, Doctor, Patient]
 *                 example: Admin
 *     responses:
 *       200:
 *         description: Login exitoso
 *         headers:
 *           Set-Cookie:
 *             schema:
 *               type: string
 *               example: adminToken=abc123; Path=/; HttpOnly
 *       400:
 *         description: Credenciales inválidas
 *       401:
 *         description: No autorizado
 */

/**
 * @swagger
 * /api/v1/user/admin/logout:
 *   get:
 *     summary: Cerrar sesión de administrador
 *     tags: [Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Sesión cerrada exitosamente
 */

/**
 * @swagger
 * /api/v1/user/doctor/logout:
 *   get:
 *     summary: Cerrar sesión de doctor
 *     tags: [Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Sesión cerrada exitosamente
 */

/**
 * @swagger
 * /api/v1/user/patient/logout:
 *   get:
 *     summary: Cerrar sesión de paciente
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Sesión cerrada exitosamente
 */

/**
 * @swagger
 * /api/v1/user/admin/me:
 *   get:
 *     summary: Obtener perfil del administrador autenticado
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Perfil del administrador
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: No autenticado
 */

/**
 * @swagger
 * /api/v1/user/doctor/me:
 *   get:
 *     summary: Obtener perfil del doctor autenticado
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Perfil del doctor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */

/**
 * @swagger
 * /api/v1/user/patient/me:
 *   get:
 *     summary: Obtener perfil del paciente autenticado
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Perfil del paciente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */

/**
 * @swagger
 * /api/v1/user/doctors:
 *   get:
 *     summary: Obtener lista de todos los doctores
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Lista de doctores
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 doctors:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 */

/**
 * @swagger
 * /api/v1/user/patients:
 *   get:
 *     summary: Obtener lista de todos los pacientes
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de pacientes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 patients:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 */

/**
 * @swagger
 * /api/v1/user/admin/addnew:
 *   post:
 *     summary: Agregar nuevo administrador
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: Administrador creado exitosamente
 *       403:
 *         description: Sin permisos suficientes
 */

/**
 * @swagger
 * /api/v1/user/doctor/addnew:
 *   post:
 *     summary: Agregar nuevo doctor
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: '#/components/schemas/User'
 *               - type: object
 *                 properties:
 *                   specialty:
 *                     type: string
 *                     enum: [Medicina General, Psicologia, Nutricion]
 *                   professionalCard:
 *                     type: string
 *                   doctrDptmnt:
 *                     type: string
 *                     enum: [Medicina General, Psicologia, Nutricion]
 *     responses:
 *       200:
 *         description: Doctor creado exitosamente
 */

/**
 * @swagger
 * /api/v1/user/patient/addnew:
 *   post:
 *     summary: Agregar nuevo paciente (Admin)
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: Paciente creado exitosamente
 */

/**
 * @swagger
 * /api/v1/user/doctor/{id}:
 *   get:
 *     summary: Obtener información de un doctor específico
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del doctor
 *     responses:
 *       200:
 *         description: Información del doctor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *   put:
 *     summary: Actualizar información de un doctor
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: Doctor actualizado exitosamente
 *   delete:
 *     summary: Eliminar un doctor
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Doctor eliminado exitosamente
 */

/**
 * @swagger
 * /api/v1/user/patient/{id}:
 *   get:
 *     summary: Obtener información de un paciente específico
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Información del paciente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *   put:
 *     summary: Actualizar información de un paciente
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: Paciente actualizado exitosamente
 *   delete:
 *     summary: Eliminar un paciente
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paciente eliminado exitosamente
 */

/**
 * @swagger
 * /api/v1/user/admin/user/{id}/password:
 *   post:
 *     summary: Cambiar contraseña de cualquier usuario (Admin)
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *                 format: password
 *                 example: NewPassword123!
 *     responses:
 *       200:
 *         description: Contraseña actualizada exitosamente
 *       403:
 *         description: No autorizado
 */

/**
 * @swagger
 * /api/v1/user/admin/user/{id}/permissions:
 *   post:
 *     summary: Agregar o remover permisos de usuario (Admin)
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               add:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["appointments:create", "appointments:read"]
 *               remove:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["appointments:delete"]
 *     responses:
 *       200:
 *         description: Permisos actualizados exitosamente
 */

/**
 * @swagger
 * /api/v1/appointment/post:
 *   post:
 *     summary: Crear nueva cita médica
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Appointment'
 *     responses:
 *       200:
 *         description: Cita creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 appointment:
 *                   $ref: '#/components/schemas/Appointment'
 */

/**
 * @swagger
 * /api/v1/appointment/getall:
 *   get:
 *     summary: Obtener todas las citas (Admin)
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de todas las citas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 appointments:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Appointment'
 */

/**
 * @swagger
 * /api/v1/appointment/my:
 *   get:
 *     summary: Obtener mis citas (Paciente)
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de citas del paciente autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 appointments:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Appointment'
 */

/**
 * @swagger
 * /api/v1/appointment/doctor/my:
 *   get:
 *     summary: Obtener citas asignadas (Doctor)
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de citas del doctor autenticado
 */

/**
 * @swagger
 * /api/v1/appointment/doctor/availability:
 *   get:
 *     summary: Verificar disponibilidad de doctor
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Disponibilidad del doctor
 */

/**
 * @swagger
 * /api/v1/appointment/search:
 *   get:
 *     summary: Buscar citas por número de identificación
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: identificacion
 *         required: true
 *         schema:
 *           type: string
 *         example: "1234567890"
 *     responses:
 *       200:
 *         description: Citas encontradas
 */

/**
 * @swagger
 * /api/v1/appointment/update/{id}:
 *   put:
 *     summary: Actualizar estado de cita
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Pending, Accepted, Rejected, Finished]
 *     responses:
 *       200:
 *         description: Cita actualizada exitosamente
 */

/**
 * @swagger
 * /api/v1/appointment/doctor/observations/{id}:
 *   put:
 *     summary: Agregar observaciones médicas a una cita
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - motivoConsulta
 *               - observaciones
 *             properties:
 *               motivoConsulta:
 *                 type: string
 *                 example: Dolor de cabeza persistente
 *               observaciones:
 *                 type: string
 *                 example: Paciente presenta cefalea tensional. Se recomienda analgésicos.
 *     responses:
 *       200:
 *         description: Observaciones agregadas exitosamente
 */

/**
 * @swagger
 * /api/v1/appointment/complete/{id}:
 *   put:
 *     summary: Marcar cita como completada
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cita marcada como completada
 */

/**
 * @swagger
 * /api/v1/appointment/delete/{id}:
 *   delete:
 *     summary: Eliminar cita
 *     tags: [Appointments]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cita eliminada exitosamente
 */

/**
 * @swagger
 * /api/v1/message/send:
 *   post:
 *     summary: Enviar mensaje de contacto (público)
 *     tags: [Messages]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Message'
 *     responses:
 *       200:
 *         description: Mensaje enviado exitosamente
 */

/**
 * @swagger
 * /api/v1/message/getall:
 *   get:
 *     summary: Obtener todos los mensajes (Admin)
 *     tags: [Messages]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de mensajes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 messages:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Message'
 */

/**
 * @swagger
 * /api/v1/message/delete/{id}:
 *   delete:
 *     summary: Eliminar mensaje (Admin)
 *     tags: [Messages]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Mensaje eliminado exitosamente
 */

/**
 * @swagger
 * /api/v1/video/get-token:
 *   get:
 *     summary: Obtener token para videollamadas
 *     tags: [Video]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Token de video obtenido exitosamente
 */

/**
 * @swagger
 * /api/v1/video/create:
 *   post:
 *     summary: Crear reunión de video para una cita
 *     tags: [Video]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               appointmentId:
 *                 type: string
 *                 description: ID de la cita médica
 *     responses:
 *       200:
 *         description: Reunión creada exitosamente
 */

/**
 * @swagger
 * /api/v1/video/resolve:
 *   get:
 *     summary: Resolver token de reunión
 *     tags: [Video]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: t
 *         required: true
 *         schema:
 *           type: string
 *         description: Token de la reunión
 *     responses:
 *       200:
 *         description: MeetingId resuelto exitosamente
 */

/**
 * @swagger
 * /metrics:
 *   get:
 *     summary: Métricas de Prometheus
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Métricas del sistema
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 */
