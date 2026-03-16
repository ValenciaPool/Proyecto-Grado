import mongoose from "mongoose"
import validator from "validator"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const userSchema = new mongoose.Schema({
    firstName:{
        type: String,
        required: true,
        minLength:[3, "First Name must contain atleast 3 characters!"]
    },
    secondName:{
        type: String,
        default: ''
    },
    lastName:{
        type: String,
        required: true,
        minLength:[2, "Last Name must contain atleast 2 characters!"]
    },
    secondLastName:{
        type: String,
        default: ''
    },
    email:{
        type: String,
        required: true,
        validate : [validator.isEmail, "Please provide a valid Email!"]
    },
    documentType: {
        type: String,
        required: true,
        enum: ["CC","CE","TI","PEP","RUT","NIT","PAS"]
    },
    phone:{
        type: String,
        required: true,
        maxLength:[10, "Phone number must contain exact 10 digits!"],
        minLength:[10, "Phone number must contain exact 10 digits!"]
    },
    identificacion:{
        type: String,
        required: true,
        unique: true,
        index: true,
        validate: {
            validator: function(v){
                return /^\d{10}$/.test(v);
            },
            message: "Número de identificación debe contener exactamente 10 dígitos!"
        }
    },
    dob:{
        type: Date,
        required: [true, "Date of Birth is required!"]
    },
    gender:{
        type: String,
        required : true,
        enum: ["Male", "Female", "Other"]
    },
    regimen: {
        type: String,
        required: true,
        enum: ["Contributivo","Subsidiado"]
    },
    eps: {
        type: String,
        required: true,
        enum: [
            "ADRES",
            "ALIANZA MEDELLIN ANTIOQUIA EPS S.A.S.(SAVIA SALUD",
            "ARP COLMENA",
            "ASEGURADORA SOLIDARIA DE COLOM",
            "ASMET SALUD EPS SAS",
            "ASOCIACION INDIGENA DEL CAUCA AIC - EPSI",
            "AXA COLPATRIA SEGUROS DE VIDA S.A.",
            "AXA COLPATRIA SEGUROS S.A.",
            "CAJACOPI",
            "CAPITAL SALUD EPS-S",
            "COLMENA RIESGOS PROFESIONALES",
            "COMFENALCO VALLE EPS",
            "COMPAÑIA DE SEGUROS COLSANITAS S.A",
            "COMPAÑIA DE SEGUROS DE VIDA AURORA S.A.",
            "COMPAÑIA MUNDIAL DE SEGUROS S.A",
            "COMPENSAR EPS",
            "COMPENSAR EPS PGP CONTRIBUTIVO",
            "COMPENSAR EPS PGP SUBSIDIADO",
            "COOSALUD",
            "COOSALUD CONTRIBUTIVO",
            "COSMITET LTDA VALLE",
            "DIRECCION GRAL DE SANIDAD MILITAR",
            " DISPENSARIO MEDICO DE CALI",
            "EMSSANAR",
            "EMSSANAR EPS S.A.S.",
            "EPS FAMISANAR S.A.S",
            "EPS MALLAMAS EPSI",
            "EPS SANITAS EN INTERVENCION BAJO LA MEDIDA DE TOMA",
            "EPS SURA",
            "FIDEICOMISOS PATRIMONIOS AUTONOMOS FIDUPREVISORA S",
            "HDI SEGUROS COLOMBIA S.A.",
            "HOSPITAL BENJAMIN BARNEY",
            "LA EQUIDAD SEGUROS (SOAT)",
            "LA EQUIDAD SEGUROS DE VIDA O.C.",
            "LA PREVISORA S.A",
            "LIBERTY SEGUROS S.A. - (SOAT)",
            "MAPFRE COLOMBIA SEGUROS GENERALES S.A.",
            "MUTUAL SER EPS",
            "NUEVA EPS S.A.",
            "PARTICULAR",
            "PIJAO SALUD EPS-I",
            "POSITIVA COMPAÑIA DE SEGUROS",
            "POSITIVA VIDA AP ESCOLARES",
            "REGIONAL DE ASEGURAMIENTO EN SALUD",
            "S.O.S. EVENTO SUBSIDIADO",
            "SALUD TOTAL EPS-S S.A.",
            "SALUD TOTAL EPS-S S.A. (SUBSIDIADO)",
            "SECRETARIA DPTAL DE SALUD",
            "SEGUROS BOLIVAR",
            "SEGUROS COMERCIALES BOLIVAR S.A.",
            "SEGUROS DE VIDA ALFA S.A",
            "SEGUROS DE VIDA DEL ESTADO",
            "SEGUROS DE VIDA SURAMERICANA S.A.",
            "SEGUROS DEL ESTADO",
            "SEGUROS GENERALES SURAMERICANA S.A.",
            "SOS EVENTO FLORIDA CONTRIBUTIVO",
            "SOS EVENTO FLORIDA SUBSIDIADO",
            "SOS GESTION POR GRUPO DE RIESGO CONTRIBUTIVO",
            "SOS PGP MIR Y COR CONTRIBUTIVO",
            "SOS PGP MIR Y COR SUBSIDIADO",
            "SOS PLANES COMPLEMENTARIOS",
            "SOS RECUPERACION Y REHABILITACION CONTRIBUTIVO",
            "UNIDAD PRESTADORA DE SALUD VALLE DEL CAUCA",
            "ZLS ASEGURADORA DE COLOMBIA S.A."
        ]
    },
    address: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    password:{
        type: String,
        required:true,
        minLength: [8, "Password must contain atleat 8 characters!"],
        select: false
    },
    role:{
        type: String,
        required: true,
        enum: ["Admin", "Patient", "Doctor"]
    },
    // Optional explicit permissions array for more granular RBAC. If empty,
    // permissions will be derived from the `role` using `getPermissionsForRole()`.
    permissions: {
        type: [String],
        default: []
    },
    specialty: {
        type: String,
        enum: ['', "Medicina General", "Psicologia", "Nutricion"],
        default: ''
    },
    professionalCard: {
        type: String,
        default: ''
    },
    doctrDptmnt:{
        type: String,
        enum: ['', "Medicina General", "Psicologia", "Nutricion"],
        default: ''
    },
    doctrAvatar:{
        public_id: String,
        url: String
    }
    ,
    isActive: {
        type: Boolean,
        default: true
    }
})

// Middleware que hashea la contraseña antes de guardar si fue modificada
userSchema.pre("save", async function(next){
    if(!this.isModified("password")){
        next()
    }
    this.password = await bcrypt.hash(this.password,10)
})

// Compara la contraseña ingresada con la hasheada almacenada
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword,this.password)
}

// Genera un token JWT con el ID del usuario
userSchema.methods.generateJsonWebToken = function(){
    return jwt.sign({id: this._id}, process.env.JWT_SECRET_KEY, {
         expiresIn: process.env.JWT_EXPIRES,
        })
}

// Retorna los permisos predeterminados según el rol del usuario
userSchema.statics.getPermissionsForRole = function(role){
    const base = {
        Admin: [
            'users:create','users:read','users:update','users:delete',
            'doctors:create','doctors:read','doctors:update','doctors:delete',
            'patients:create','patients:read','patients:update','patients:delete',
            'appointments:read','appointments:update','appointments:delete','appointments:observations','appointments:complete',
            'messages:read','messages:delete','videos:manage'
        ],
        Doctor: [
            'appointments:read','appointments:create','appointments:update','appointments:observations',
            'patients:read','messages:read','videos:access'
        ],
        Patient: [
            'appointments:create','appointments:read','appointments:update','appointments:complete',
            'messages:create','messages:read','videos:access'
        ]
    }
    return base[role] || []
}

// Obtiene los permisos efectivos del usuario (explícitos o derivados del rol)
userSchema.methods.getEffectivePermissions = function(){
    if (Array.isArray(this.permissions) && this.permissions.length > 0) return this.permissions
    return this.constructor.getPermissionsForRole(this.role)
}

export const User = mongoose.model("User",userSchema)