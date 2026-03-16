export function isValidCedulaFormat(cedula){
    if(!cedula) return false;
    // allow strings of digits of length 10
    return /^\d{10}$/.test(String(cedula));
}

// Luhn algorithm implementation (generic checksum used by many ID schemes)
function luhnCheck(numberStr){
    let sum = 0;
    let shouldDouble = false;
    for (let i = numberStr.length - 1; i >= 0; i--) {
        let digit = parseInt(numberStr[i], 10);
        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
}

function isValidCedulaChecksum(cedula, algorithm = 'luhn'){
    if(!cedula) return false;
    const s = String(cedula);
    if(algorithm === 'luhn'){
        return luhnCheck(s);
    }
    // add other algorithms here if needed in the future
    return true;
}

// Main validation function.
// Behavior is configurable via env var `CEDULA_CHECKSUM`:
// - 'none' or unset: only format (10 digits) is validated
// - 'luhn' : validate format AND luhn checksum
// Keep a simple boolean-returning function to preserve existing imports.
export function isValidCedula(cedula){
    const checksumMode = (process && process.env && process.env.CEDULA_CHECKSUM) ? process.env.CEDULA_CHECKSUM.toLowerCase() : 'none';
    if(!isValidCedulaFormat(cedula)) return false;
    if(checksumMode === 'none' || checksumMode === '') return true;
    return isValidCedulaChecksum(cedula, checksumMode);
}

// New helper that returns a detailed result useful for controller error messages
export function validateCedula(cedula){
    if(!cedula) return { valid: false, message: 'Número de identificación es requerido.' };
    if(!isValidCedulaFormat(cedula)){
        return { valid: false, message: 'Número de identificación inválido. Debe contener exactamente 10 dígitos.' };
    }
    const checksumMode = (process && process.env && process.env.CEDULA_CHECKSUM) ? process.env.CEDULA_CHECKSUM.toLowerCase() : 'none';
    if(checksumMode === 'none' || checksumMode === ''){
        return { valid: true };
    }
    const ok = isValidCedulaChecksum(cedula, checksumMode);
    if(!ok){
        return { valid: false, message: 'Número de identificación inválido. Falló la verificación de checksum.' };
    }
    return { valid: true };
}
