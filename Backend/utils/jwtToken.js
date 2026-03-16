export const generateToken = (user, message, statusCode, res)=>{
    const token = user.generateJsonWebToken();
    let cookieName = "patientToken";
    if (user.role === "Admin") cookieName = "adminToken";
    if (user.role === "Doctor") cookieName = "doctorToken";
    const expiresDays = Number(process.env.JWT_EXPIRES) || 7;
    const cookieOptions = {
        expires: new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000),
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: process.env.NODE_ENV === 'production'
    };

    // Clear any existing role cookies that don't match the current role to avoid
    // role-conflict when multiple session cookies exist in the browser.
    const roleCookies = ["adminToken", "doctorToken", "patientToken"];
    roleCookies.forEach((c) => {
        if (c !== cookieName) {
            // clear with same options so browser removes the exact cookie
            res.clearCookie(c, { httpOnly: true, sameSite: cookieOptions.sameSite, secure: cookieOptions.secure });
        }
    });

    res.status(statusCode).cookie(cookieName, token, cookieOptions).json({
        success: true,
        message,
        user,
        token
    })

}