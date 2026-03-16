describe('cedulaValidator', () => {
  let isValidCedulaFormat, isValidCedula, validateCedula;
  beforeAll(async () => {
    const mod = await import('../utils/cedulaValidator.js');
    isValidCedulaFormat = mod.isValidCedulaFormat;
    isValidCedula = mod.isValidCedula;
    validateCedula = mod.validateCedula;
  });

  test('format: accepts 10 digit strings', () => {
    expect(isValidCedulaFormat('1234567890')).toBe(true);
    expect(isValidCedulaFormat(1234567890)).toBe(true);
    expect(isValidCedulaFormat('0123456789')).toBe(true);
  });

  test('format: rejects wrong lengths or non-digits', () => {
    expect(isValidCedulaFormat('1234')).toBe(false);
    expect(isValidCedulaFormat('abcdefghij')).toBe(false);
    expect(isValidCedulaFormat('123456789')).toBe(false);
    expect(isValidCedulaFormat('12345678901')).toBe(false);
  });

  test('validateCedula returns message when empty', () => {
    expect(validateCedula(null).valid).toBe(false);
    expect(validateCedula(undefined).valid).toBe(false);
  });

  test('when checksum mode none, isValidCedula accepts format', () => {
    // simulate env off
    process.env.CEDULA_CHECKSUM = 'none';
    expect(isValidCedula('1234567890')).toBe(true);
  });

  test('luhn checksum: runs and returns boolean', () => {
    process.env.CEDULA_CHECKSUM = 'luhn';
    expect(validateCedula('123456789a').valid).toBe(false);
    const maybeValid = '1234567893';
    const res = isValidCedula(maybeValid);
    expect(typeof res).toBe('boolean');
  });
});
