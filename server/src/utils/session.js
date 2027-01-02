import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import Session from '../models/Session.js';


const WEEK = 7 * 24 * 60 * 60 * 1000;

export const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path : '/api/auth',
};

//hash the refresh token
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export async function sendTokens(res,user, familyId= crypto.randomUUID()) { 
    const refreshToken = crypto.randomBytes(32).toString('hex');
 
    await Session.create({
        userId: user._id,
        tokenHash: hashToken(refreshToken),
        familyId,
        expiresAt: new Date(Date.now() + WEEK),
    });

    const accessToken = jwt.sign(
        { sub: user.id, role: user.role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: '15m'}
    );

    res.cookie('refreshToken', refreshToken, {...cookieOptions, maxAge: WEEK} );
    res.json({accessToken});
}