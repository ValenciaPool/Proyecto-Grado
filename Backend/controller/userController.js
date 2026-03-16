import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { User } from "../models/userSchema.js";
import { generateToken } from "../utils/jwtToken.js";
import cloudinary from "cloudinary";
import { validateCedula } from "../utils/cedulaValidator.js";
import logger from "../utils/logger.js";

export const patientRegister = catchAsyncErrors(async (req, res, next) => {
  const {
    firstName,
    secondName,
    lastName,
    secondLastName,
    documentType,
    identificacion,
    dob,
    gender,
    regimen,
    eps,
    address,
    city,
    department,
    phone,
    email,
    password,
  } = req.body;

  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !password ||
    !gender ||
    !identificacion ||
    !dob ||
    !documentType ||
    !regimen ||
    !eps ||
    !address ||
    !city ||
    !department
  ) {
    return next(new ErrorHandler("Por favor completa todo el formulario.", 400));
  }

  let user = await User.findOne({ email });
  if (user) {
    return next(new ErrorHandler("Ya existe un usuario registrado con ese correo.", 400));
  }

  // Validate identificacion format and checksum (if enabled)
  const cedulaCheck = validateCedula(identificacion);
  if (!cedulaCheck.valid) {
    return next(new ErrorHandler(cedulaCheck.message, 400));
  }
  const existingById = await User.findOne({ identificacion });
  if (existingById) {
    return next(new ErrorHandler("Ya existe un usuario registrado con esa identificación.", 400));
  }

  const newUser = await User.create({
    firstName,
    secondName,
    lastName,
    secondLastName,
    documentType,
    identificacion,
    dob,
    gender,
    regimen,
    eps,
    address,
    city,
    department,
    email,
    phone,
    password,
    role: "Patient",
    isActive: false,
  });
  res.status(201).json({ success: true, message: "Paciente registrado correctamente. Espere activación por un administrador.", user: newUser });
});

export const login = catchAsyncErrors(async (req, res, next) => {
  const { email, password, confirmPassword, role } = req.body;
  if (!email || !password || !role) {
    return next(new ErrorHandler("Por favor proporciona todos los datos.", 400));
  }
  if (confirmPassword !== undefined && confirmPassword !== "" && password !== confirmPassword) {
    return next(
      new ErrorHandler("La contraseña y su confirmación no coinciden.", 400)
    );
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new ErrorHandler("Correo o contraseña inválidos.", 400));
  }

  const isPasswordMatched = await user.comparePassword(password);

  if (!isPasswordMatched) {
    return next(new ErrorHandler("Correo o contraseña inválidos.", 400));
  }

  if (role !== user.role) {
    return next(new ErrorHandler("Usuario con este rol no encontrado.", 400));
  }
  // Block login if account is inactive
  if (user.isActive === false) {
    return next(new ErrorHandler("Cuenta inactiva. Contacte al administrador.", 403));
  }
  // If the client asks to avoid cookies (useCookie: false), return token in JSON
  // and do not set httpOnly cookies. This allows per-tab (sessionStorage) sessions.
  const useCookie = req.body.useCookie === undefined ? true : Boolean(req.body.useCookie);
  if (!useCookie) {
    const token = user.generateJsonWebToken();
    return res.status(200).json({ success: true, message: "Inicio de sesión correcto", user, token });
  }

  // Default behavior: set cookie per-role (legacy)
  generateToken(user, "Inicio de sesión correcto", 200, res);
});

export const addNewAdmin = catchAsyncErrors(async (req, res, next) => {
  const { firstName, lastName, email, phone, password, gender, identificacion, dob, isActive } =
    req.body;
  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !password ||
    !gender ||
    !identificacion ||
    !dob
  ) {
    return next(new ErrorHandler("Por favor completa todo el formulario.", 400));
  }

  const isRegisterd = await User.findOne({ email });
  if (isRegisterd) {
    return next(
      new ErrorHandler(
        `Ya existe ${isRegisterd.role} con este correo.`,
        400
      )
    );
  }

  const cedulaCheckAdmin = validateCedula(identificacion);
  if (!cedulaCheckAdmin.valid) {
    return next(new ErrorHandler(cedulaCheckAdmin.message, 400));
  }
  const existingByIdAdmin = await User.findOne({ identificacion });
  if (existingByIdAdmin) {
    return next(new ErrorHandler(`${existingByIdAdmin.role} ya registrado con esa identificación.`, 400));
  }

  const newAdmin = await User.create({
    firstName,
    lastName,
    email,
    phone,
    password,
    gender,
    identificacion,
    dob,
    role: "Admin",
    isActive: isActive === undefined ? true : isActive,
  });
  res.status(200).json({
    success: true,
    message: "Administrador registrado correctamente.",
    admin: newAdmin,
  });
});

export const getAllDoctors = catchAsyncErrors(async (req, res, next) => {
  const doctors = await User.find({ role: "Doctor" });
  res.status(200).json({
    success: true,
    doctors,
  });
});

export const getUserDetails = catchAsyncErrors(async (req, res, next) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    user,
  });
});

export const logoutAdmin = catchAsyncErrors(async (req, res, next) => {
  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now()),
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production'
  };

  res
    .status(200)
    .cookie("adminToken", "", cookieOptions)
    .json({
      success: true,
      message: "Administrador desconectado correctamente.",
    });
});

export const logoutPatient = catchAsyncErrors(async (req, res, next) => {
  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now()),
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production'
  };

  // Clear patient cookie unconditionally to support logout even when token is missing or invalid
  res
    .status(200)
    .cookie("patientToken", "", cookieOptions)
    .json({
      success: true,
      message: "Paciente desconectado correctamente.",
    });
});

export const logoutDoctor = catchAsyncErrors(async (req, res, next) => {
  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now()),
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production'
  };

  res
    .status(200)
    .cookie("doctorToken", "", cookieOptions)
    .json({
      success: true,
      message: "Doctor desconectado correctamente.",
    });
});

export const addNewDoctor = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Se requiere avatar del médico.", 400));
  }
  const { doctrAvatar } = req.files;

  const allowedFormats = ["image/png", "image/jpeg", "image/webp"];
  if (!allowedFormats.includes(doctrAvatar.mimetype)) {
    return next(new ErrorHandler("Formato de archivo no soportado.", 400));
  }

  const {
    firstName,
    secondName,
    lastName,
    secondLastName,
    documentType,
    identificacion,
    dob,
    gender,
    regimen,
    eps,
    address,
    city,
    department,
    phone,
    email,
    password,
    doctrDptmnt,
    specialty,
    professionalCard,
    isActive,
  } = req.body;
  // Validate required fields and return which are missing for easier debugging
  const requiredFields = [
    'firstName',
    'lastName',
    'email',
    'phone',
    'password',
    'gender',
    'identificacion',
    'dob',
    'doctrDptmnt',
    'documentType',
    'regimen',
    'eps',
    'address',
    'city',
    'department',
    'specialty',
    'professionalCard'
  ];

  const missing = requiredFields.filter((f) => {
    if (f === 'email' || f === 'password' || f === 'phone') {
      // presence check only
      return !req.body[f];
    }
    return !req.body[f];
  });

  if (missing.length) {
    return next(new ErrorHandler(`Faltan campos obligatorios: ${missing.join(', ')}`, 400));
  }

  const isRegistered = await User.findOne({ email });
  if (isRegistered) {
    return next(
      new ErrorHandler(
        `${isRegistered.role} ya registrado con este correo.`,
        400
      )
    );
  }

  const cedulaCheckDoctor = validateCedula(identificacion);
  if (!cedulaCheckDoctor.valid) {
    return next(new ErrorHandler(cedulaCheckDoctor.message, 400));
  }
  const existingByIdDoctor = await User.findOne({ identificacion });
  if (existingByIdDoctor) {
    return next(new ErrorHandler(`${existingByIdDoctor.role} ya registrado con esa identificación.`, 400));
  }

  const cloudinaryResponse = await cloudinary.uploader.upload(
    doctrAvatar.tempFilePath
  );
  if (!cloudinaryResponse || cloudinaryResponse.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponse.error || "Unknown Cloudinary Error"
    );
  }

  const doctor = await User.create({
    firstName,
    secondName,
    lastName,
    secondLastName,
    documentType,
    identificacion,
    dob,
    gender,
    regimen,
    eps,
    address,
    city,
    department,
    email,
    phone,
    password,
    role: "Doctor",
    doctrDptmnt,
    specialty,
    professionalCard,
    doctrAvatar: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
    // allow admin to set active state when creating
    isActive: !(isActive === 'false' || isActive === false),
  });
  res.status(200).json({
    success: true,
    message: "Médico registrado correctamente.",
    doctor,
  });
});

export const getAllPatients = catchAsyncErrors(async (req, res, next) => {
  const patients = await User.find({ role: "Patient" });
  res.status(200).json({ success: true, patients });
});

export const getSingleDoctor = catchAsyncErrors(async (req, res, next) => {
  const doctor = await User.findById(req.params.id);
  if (!doctor || doctor.role !== "Doctor")
    return next(new ErrorHandler("Médico no encontrado.", 404));
  res.status(200).json({ success: true, doctor });
});

export const getSinglePatient = catchAsyncErrors(async (req, res, next) => {
  const patient = await User.findById(req.params.id);
  if (!patient || patient.role !== "Patient")
    return next(new ErrorHandler("Paciente no encontrado.", 404));
  res.status(200).json({ success: true, patient });
});

export const updateDoctor = catchAsyncErrors(async (req, res, next) => {
  const doctor = await User.findById(req.params.id);
  if (!doctor || doctor.role !== "Doctor")
    return next(new ErrorHandler("Médico no encontrado.", 404));

  // Handle avatar replacement if provided
  try {
    if (req.files?.doctrAvatar) {
    // delete old avatar from cloudinary if exists
    if (doctor.doctrAvatar?.public_id) {
      await cloudinary.uploader.destroy(doctor.doctrAvatar.public_id);
    }
    const cloudResp = await cloudinary.uploader.upload(
      req.files.doctrAvatar.tempFilePath
    );
    doctor.doctrAvatar = {
      public_id: cloudResp.public_id,
      url: cloudResp.secure_url,
    };
  }

  // Update allowed fields
  const updatable = [
    "firstName",
    "secondName",
    "lastName",
    "secondLastName",
    "documentType",
    "identificacion",
    "dob",
    "gender",
    "regimen",
    "eps",
    "address",
    "city",
    "department",
    "email",
    "phone",
    "doctrDptmnt",
    "specialty",
    "professionalCard",
    "isActive",
  ];
  
    // Create update object with only the fields that are present and valid
    const updateFields = {};
    updatable.forEach((field) => {
      const val = req.body[field];
      if (val !== undefined && !(typeof val === 'string' && val.trim() === '')) {
        updateFields[field] = val;
      }
    });

    // If avatar was updated, include it
    if (doctor.doctrAvatar && doctor.doctrAvatar.public_id && doctor.doctrAvatar.url) {
      updateFields.doctrAvatar = doctor.doctrAvatar;
    }

    // Use findByIdAndUpdate to avoid validation issues with missing fields
    const updatedDoctor = await User.findByIdAndUpdate(
      req.params.id, 
      updateFields, 
      { 
        new: true, 
        runValidators: true,
        context: 'query'
      }
    );
    res.status(200).json({ success: true, message: "Médico actualizado.", doctor: updatedDoctor });
  } catch (err) {
    console.error('Error in updateDoctor:', err);
    return next(err);
  }
});

export const deleteDoctor = catchAsyncErrors(async (req, res, next) => {
  const doctor = await User.findById(req.params.id);
  if (!doctor || doctor.role !== "Doctor")
    return next(new ErrorHandler("Médico no encontrado.", 404));

  if (doctor.doctrAvatar?.public_id) {
    await cloudinary.uploader.destroy(doctor.doctrAvatar.public_id);
  }

  await doctor.deleteOne();
  res.status(200).json({ success: true, message: "Médico eliminado correctamente." });
});

export const addNewPatient = catchAsyncErrors(async (req, res, next) => {
  // Ensure patient creation doesn't include doctor-only fields
  const hasDoctorOnlyFieldOnCreate = (req.body.specialty !== undefined && req.body.specialty !== null && typeof req.body.specialty === 'string' && req.body.specialty.trim() !== '') || (req.body.doctrDptmnt !== undefined && req.body.doctrDptmnt !== null && typeof req.body.doctrDptmnt === 'string' && req.body.doctrDptmnt.trim() !== '');
  if (hasDoctorOnlyFieldOnCreate) {
    return next(new ErrorHandler('Los campos `specialty` y `doctrDptmnt` son válidos sólo para usuarios con rol Doctor.', 400));
  }
  const {
    firstName,
    secondName,
    lastName,
    secondLastName,
    documentType,
    identificacion,
    dob,
    gender,
    regimen,
    eps,
    address,
    city,
    department,
    phone,
    email,
    password,
  } = req.body;

  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !password ||
    !gender ||
    !identificacion ||
    !dob ||
    !documentType ||
    !regimen ||
    !eps ||
    !address ||
    !city ||
    !department
  ) {
    return next(new ErrorHandler("Por favor completa todo el formulario.", 400));
  }

  const isRegisterd = await User.findOne({ email });
  if (isRegisterd) {
    return next(new ErrorHandler(`Ya existe ${isRegisterd.role} con este correo.`, 400));
  }

  const cedulaCheckPatient = validateCedula(identificacion);
  if (!cedulaCheckPatient.valid) {
    return next(new ErrorHandler(cedulaCheckPatient.message, 400));
  }
  const existingByIdPatient = await User.findOne({ identificacion });
  if (existingByIdPatient) {
    return next(new ErrorHandler(`${existingByIdPatient.role} ya registrado con esa identificación.`, 400));
  }

  const patient = await User.create({
    firstName,
    secondName,
    lastName,
    secondLastName,
    documentType,
    identificacion,
    dob,
    gender,
    regimen,
    eps,
    address,
    city,
    department,
    email,
    phone,
    password,
    role: "Patient",
    // if an admin is creating a patient and provided isActive, respect it; otherwise default inactive
    isActive: req.body.isActive === undefined ? false : req.body.isActive,
  });

  res.status(200).json({ success: true, message: "Paciente registrado correctamente.", patient });
});

export const updatePatient = catchAsyncErrors(async (req, res, next) => {
  const patient = await User.findById(req.params.id);
  if (!patient || patient.role !== "Patient")
    return next(new ErrorHandler("Paciente no encontrado.", 404));

  // Prevent patient updates from setting doctor-only fields
  const hasDoctorOnlyFieldOnUpdate = (req.body.specialty !== undefined && req.body.specialty !== null && typeof req.body.specialty === 'string' && req.body.specialty.trim() !== '') || (req.body.doctrDptmnt !== undefined && req.body.doctrDptmnt !== null && typeof req.body.doctrDptmnt === 'string' && req.body.doctrDptmnt.trim() !== '');
  if (hasDoctorOnlyFieldOnUpdate) {
    return next(new ErrorHandler('No está permitido establecer `specialty` o `doctrDptmnt` para pacientes.', 400));
  }
  try {
    const updatable = [
    "firstName",
    "secondName",
    "lastName",
    "secondLastName",
    "documentType",
    "identificacion",
    "dob",
    "gender",
    "regimen",
    "eps",
    "address",
    "city",
    "department",
    "email",
    "phone",
    "isActive",
  ];
    
    // Create update object with only the fields that are present and valid
    const updateFields = {};
    updatable.forEach((field) => {
      const val = req.body[field];
      if (val !== undefined && !(typeof val === 'string' && val.trim() === '')) {
        updateFields[field] = val;
      }
    });

    // Use findByIdAndUpdate to avoid validation issues with missing fields
    const updatedPatient = await User.findByIdAndUpdate(
      req.params.id, 
      updateFields, 
      { 
        new: true, 
        runValidators: true,
        context: 'query' // This helps with validation context
      }
    );
    
    res.status(200).json({ success: true, message: "Paciente actualizado.", patient: updatedPatient });
  } catch (err) {
    console.error('Error in updatePatient:', err);
    return next(err);
  }
});

export const deletePatient = catchAsyncErrors(async (req, res, next) => {
  const patient = await User.findById(req.params.id);
  if (!patient || patient.role !== "Patient")
    return next(new ErrorHandler("Paciente no encontrado.", 404));

  await patient.deleteOne();
  res.status(200).json({ success: true, message: "Paciente eliminado correctamente." });
});

// Admin: change a user's password
export const adminChangeUserPassword = catchAsyncErrors(async (req, res, next) => {
  const { password } = req.body;
  if (!password || typeof password !== 'string' || password.trim().length < 6) {
    return next(new ErrorHandler('Se requiere una contraseña válida (mínimo 6 caracteres).', 400));
  }

  const user = await User.findById(req.params.id).select('+password');
  if (!user) return next(new ErrorHandler('Usuario no encontrado.', 404));

  // Update password and let schema pre-save hook hash it
  user.password = password;
  await user.save();

  // Audit log: who performed the change
  const actor = req.user ? `${req.user.email} (${req.user._id})` : 'unknown';
  logger.info('adminChangeUserPassword', { actor, target: user._id.toString() });

  res.status(200).json({ success: true, message: 'Contraseña actualizada correctamente.' });
});

// Admin: update a user's permissions
export const adminUpdateUserPermissions = catchAsyncErrors(async (req, res, next) => {
  const { permissions, add, remove } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorHandler('Usuario no encontrado.', 404));

  // If explicit full permissions array provided, replace
  if (Array.isArray(permissions)) {
    // Validate items are strings
    if (!permissions.every(p => typeof p === 'string')) {
      return next(new ErrorHandler('Formato de permisos inválido.', 400));
    }
    user.permissions = permissions;
  } else {
    // Otherwise treat as incremental
    if (Array.isArray(add)) {
      add.forEach(p => {
        if (typeof p === 'string' && !user.permissions.includes(p)) user.permissions.push(p);
      });
    }
    if (Array.isArray(remove)) {
      user.permissions = user.permissions.filter(p => !remove.includes(p));
    }
  }

  await user.save();

  const actor = req.user ? `${req.user.email} (${req.user._id})` : 'unknown';
  logger.info('adminUpdateUserPermissions', { actor, target: user._id.toString(), permissions: user.permissions });

  res.status(200).json({ success: true, message: 'Permisos actualizados.', permissions: user.permissions });
});
