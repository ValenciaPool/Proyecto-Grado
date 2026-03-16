import request from 'supertest';
import app from '../app.js';
import { User } from '../models/userSchema.js';
import { dbConnection } from '../database/dbConnection.js';

let server;

beforeAll(async () => {
  await dbConnection();
  // ensure a clean set of test users
  await User.deleteMany({ email: /-test@systemips.co$/ });

  // create admin user
  const admin = await User.create({
    firstName: 'TestAdmin',
    lastName: 'User',
    email: `admin-test@systemips.co`,
    phone: '3000000000',
    identificacion: '1234567890',
    dob: new Date('1990-01-01'),
    gender: 'Male',
    documentType: 'CC',
    regimen: 'Contributivo',
    eps: 'ADRES',
    address: 'test',
    city: 'test',
    department: 'test',
    password: 'adminTestPass',
    role: 'Admin',
    isActive: true,
    permissions: []
  });

  // create patient user
  const patient = await User.create({
    firstName: 'TestPatient',
    lastName: 'User',
    email: `patient-test@systemips.co`,
    phone: '3000000001',
    identificacion: '2234567890',
    dob: new Date('1992-01-01'),
    gender: 'Female',
    documentType: 'CC',
    regimen: 'Contributivo',
    eps: 'ADRES',
    address: 'test',
    city: 'test',
    department: 'test',
    password: 'patientTestPass',
    role: 'Patient',
    isActive: true,
    permissions: []
  });

  // attach ids for tests
  global.__TEST_ADMIN_ID = admin._id.toString();
  global.__TEST_PATIENT_ID = patient._id.toString();
});

afterAll(async () => {
  // clean up test users
  await User.deleteMany({ email: /-test@systemips.co$/ });
  if (server && server.close) server.close();
});

describe('Admin endpoints (basic)', () => {
  test('Admin can change a user password and the user can login with new password', async () => {
    // login admin
    const loginRes = await request(app)
      .post('/api/v1/user/login')
      .send({ email: 'admin-test@systemips.co', password: 'adminTestPass', confirmPassword: 'adminTestPass', role: 'Admin' });
    expect(loginRes.status).toBe(200);
    const adminCookie = loginRes.headers['set-cookie'].find(c => c.startsWith('adminToken='));
    expect(adminCookie).toBeTruthy();

    // change patient's password
    const newPassword = 'NewPatient!23';
    const changeRes = await request(app)
      .post(`/api/v1/user/admin/user/${global.__TEST_PATIENT_ID}/password`)
      .set('Cookie', adminCookie)
      .send({ password: newPassword });
    expect(changeRes.status).toBe(200);

    // attempt login with new password
    const loginPatient = await request(app)
      .post('/api/v1/user/login')
      .send({ email: 'patient-test@systemips.co', password: newPassword, confirmPassword: newPassword, role: 'Patient' });
    expect(loginPatient.status).toBe(200);
  });

  test('Non-admin cannot change another user password (forbidden)', async () => {
    // login patient
    const loginRes = await request(app)
      .post('/api/v1/user/login')
      .send({ email: 'patient-test@systemips.co', password: 'NewPatient!23', confirmPassword: 'NewPatient!23', role: 'Patient' });
    expect(loginRes.status).toBe(200);
    const patientCookie = loginRes.headers['set-cookie'].find(c => c.startsWith('patientToken='));
    expect(patientCookie).toBeTruthy();

    // attempt to change admin password (should be forbidden)
    const changeRes = await request(app)
      .post(`/api/v1/user/admin/user/${global.__TEST_ADMIN_ID}/password`)
      .set('Cookie', patientCookie)
      .send({ password: 'hacked!' });

    expect([401,403]).toContain(changeRes.status);
  });

  test('Admin can add and remove a permission', async () => {
    const loginRes = await request(app)
      .post('/api/v1/user/login')
      .send({ email: 'admin-test@systemips.co', password: 'adminTestPass', confirmPassword: 'adminTestPass', role: 'Admin' });
    expect(loginRes.status).toBe(200);
    const adminCookie = loginRes.headers['set-cookie'].find(c => c.startsWith('adminToken='));

    const perm = 'tests:auto';
    const addRes = await request(app)
      .post(`/api/v1/user/admin/user/${global.__TEST_PATIENT_ID}/permissions`)
      .set('Cookie', adminCookie)
      .send({ add: [perm] });
    expect(addRes.status).toBe(200);
    expect(addRes.body.permissions).toContain(perm);

    const remRes = await request(app)
      .post(`/api/v1/user/admin/user/${global.__TEST_PATIENT_ID}/permissions`)
      .set('Cookie', adminCookie)
      .send({ remove: [perm] });
    expect(remRes.status).toBe(200);
    expect(remRes.body.permissions).not.toContain(perm);
  });
});
