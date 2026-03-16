import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SystemIPS API Documentation',
      version: '1.0.0',
      description: 'API completa para el Sistema de Gestión de IPS - Gestión de Citas Médicas, Usuarios y Videollamadas',
      contact: {
        name: 'SystemIPS',
        email: 'admin@systemips.co'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Servidor de Desarrollo'
      },
      {
        url: 'https://api.systemips.co',
        description: 'Servidor de Producción'
      }
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'adminToken',
          description: 'Token de autenticación almacenado en cookie (adminToken, doctorToken o patientToken)'
        },
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['firstName', 'lastName', 'email', 'phone', 'identificacion', 'dob', 'gender', 'documentType', 'regimen', 'eps', 'address', 'city', 'department', 'password', 'role'],
          properties: {
            _id: {
              type: 'string',
              description: 'ID único del usuario'
            },
            firstName: {
              type: 'string',
              minLength: 3,
              description: 'Primer nombre del usuario'
            },
            secondName: {
              type: 'string',
              description: 'Segundo nombre del usuario (opcional)'
            },
            lastName: {
              type: 'string',
              minLength: 2,
              description: 'Primer apellido del usuario'
            },
            secondLastName: {
              type: 'string',
              description: 'Segundo apellido del usuario (opcional)'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico del usuario'
            },
            documentType: {
              type: 'string',
              enum: ['CC', 'CE', 'TI', 'PEP', 'RUT', 'NIT', 'PAS'],
              description: 'Tipo de documento de identificación'
            },
            phone: {
              type: 'string',
              pattern: '^\\d{10}$',
              description: 'Número de teléfono (10 dígitos)'
            },
            identificacion: {
              type: 'string',
              pattern: '^\\d{10}$',
              description: 'Número de identificación único (10 dígitos)'
            },
            dob: {
              type: 'string',
              format: 'date',
              description: 'Fecha de nacimiento'
            },
            gender: {
              type: 'string',
              enum: ['Male', 'Female', 'Other'],
              description: 'Género del usuario'
            },
            regimen: {
              type: 'string',
              enum: ['Contributivo', 'Subsidiado'],
              description: 'Régimen de salud'
            },
            eps: {
              type: 'string',
              description: 'Entidad Promotora de Salud (EPS)'
            },
            address: {
              type: 'string',
              description: 'Dirección de residencia'
            },
            city: {
              type: 'string',
              description: 'Ciudad de residencia'
            },
            department: {
              type: 'string',
              description: 'Departamento de residencia'
            },
            role: {
              type: 'string',
              enum: ['Admin', 'Patient', 'Doctor'],
              description: 'Rol del usuario en el sistema'
            },
            permissions: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Permisos específicos del usuario'
            },
            specialty: {
              type: 'string',
              enum: ['', 'Medicina General', 'Psicologia', 'Nutricion'],
              description: 'Especialidad médica (solo para doctores)'
            },
            professionalCard: {
              type: 'string',
              description: 'Tarjeta profesional (solo para doctores)'
            },
            doctrDptmnt: {
              type: 'string',
              enum: ['', 'Medicina General', 'Psicologia', 'Nutricion'],
              description: 'Departamento del doctor'
            },
            isActive: {
              type: 'boolean',
              description: 'Estado activo del usuario'
            }
          }
        },
        Appointment: {
          type: 'object',
          required: ['firstName', 'lastName', 'email', 'phone', 'identificacion', 'dob', 'gender', 'appointment_date', 'department', 'doctorId', 'patientId'],
          properties: {
            _id: {
              type: 'string',
              description: 'ID único de la cita'
            },
            firstName: {
              type: 'string',
              minLength: 3,
              description: 'Primer nombre del paciente'
            },
            lastName: {
              type: 'string',
              minLength: 3,
              description: 'Apellido del paciente'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico del paciente'
            },
            phone: {
              type: 'string',
              pattern: '^\\d{10}$',
              description: 'Teléfono del paciente'
            },
            identificacion: {
              type: 'string',
              pattern: '^\\d{10}$',
              description: 'Número de identificación del paciente'
            },
            dob: {
              type: 'string',
              format: 'date',
              description: 'Fecha de nacimiento del paciente'
            },
            gender: {
              type: 'string',
              enum: ['Male', 'Female', 'Others'],
              description: 'Género del paciente'
            },
            appointment_date: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha y hora de la cita médica'
            },
            department: {
              type: 'string',
              description: 'Departamento médico de la cita'
            },
            doctor: {
              type: 'object',
              properties: {
                firstName: {
                  type: 'string',
                  description: 'Primer nombre del doctor'
                },
                lastName: {
                  type: 'string',
                  description: 'Apellido del doctor'
                }
              }
            },
            doctorId: {
              type: 'string',
              description: 'ID del doctor asignado'
            },
            patientId: {
              type: 'string',
              description: 'ID del paciente'
            },
            isForRelative: {
              type: 'boolean',
              description: 'Indica si la cita es para un familiar'
            },
            relative: {
              type: 'object',
              description: 'Información del familiar (si aplica)',
              properties: {
                firstName: { type: 'string' },
                lastName: { type: 'string' },
                email: { type: 'string' },
                phone: { type: 'string' },
                identificacion: { type: 'string' },
                dob: { type: 'string', format: 'date' },
                gender: { type: 'string', enum: ['Male', 'Female', 'Others'] }
              }
            },
            address: {
              type: 'string',
              description: 'Dirección del paciente'
            },
            status: {
              type: 'string',
              enum: ['Pending', 'Accepted', 'Rejected', 'Finished'],
              description: 'Estado actual de la cita'
            },
            hasVisited: {
              type: 'boolean',
              description: 'Indica si el paciente ya ha visitado la IPS'
            },
            meetingUrl: {
              type: 'string',
              description: 'URL de la videollamada (si aplica)'
            },
            meetingId: {
              type: 'string',
              description: 'ID de la reunión virtual'
            },
            observations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  doctor: { type: 'string', description: 'ID del doctor' },
                  motivoConsulta: { type: 'string', description: 'Motivo de la consulta' },
                  observaciones: { type: 'string', description: 'Observaciones médicas' },
                  createdAt: { type: 'string', format: 'date-time' }
                }
              }
            },
            notes: {
              type: 'string',
              description: 'Notas adicionales de la cita'
            }
          }
        },
        Message: {
          type: 'object',
          required: ['firstName', 'lastName', 'email', 'phone', 'message'],
          properties: {
            _id: {
              type: 'string',
              description: 'ID único del mensaje'
            },
            firstName: {
              type: 'string',
              minLength: 3,
              description: 'Primer nombre del remitente'
            },
            lastName: {
              type: 'string',
              minLength: 3,
              description: 'Apellido del remitente'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico del remitente'
            },
            phone: {
              type: 'string',
              pattern: '^\\d{10}$',
              description: 'Teléfono del remitente'
            },
            message: {
              type: 'string',
              minLength: 10,
              description: 'Contenido del mensaje'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Mensaje de error'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              description: 'Mensaje de éxito'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'Endpoints de autenticación y gestión de sesiones'
      },
      {
        name: 'Users',
        description: 'Gestión de usuarios (Admins, Doctores, Pacientes)'
      },
      {
        name: 'Appointments',
        description: 'Gestión de citas médicas'
      },
      {
        name: 'Messages',
        description: 'Gestión de mensajes de contacto'
      },
      {
        name: 'Video',
        description: 'Gestión de videollamadas y reuniones'
      },
      {
        name: 'Health',
        description: 'Endpoints de salud y monitoreo del sistema'
      }
    ]
  },
  apis: ['./config/swagger-definitions.js', './router/*.js', './controller/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerUi, swaggerSpec };
