import Session from '../models/Session.js';
import { sendTokens, hashToken, cookieOptions } from '../utils/session.js';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { registerSchema, loginSchema} from '../validators/auth.js';

//Dummy hash is useful when the user enters the email which doesnt exist so that we can check password and give same time of error
const DUMMY_HASH = await bcrypt.hash('dummy-password',12);


export async function register(req, res){
    const result = registerSchema.safeParse(req.body);
    if(!result.success){
        return res.status(400).json({
            error: 'Invalid Input',
            details: result.error.issues.map((i) => ({field: i.path[0], message: i.message})),
        });
    }

    const { name, email, password } = result.data;
    const passwordHash = await bcrypt.hash(password, 12);

    try{
        const user = await User.create({ name, email, passwordHash });
        res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role});
    }catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ error: 'Email already registered'});
        }
        throw err; // Express 5 passes this to your error handler 
    }
}

export async function login(req,res){
 const result = loginSchema.safeParse(req.body);
 if(!result.success) return res.status(400).json({error: 'Invalid Input'});

 const { email, password} = result.data;
 const user = await User.findOne({email}).select('+passwordHash');
 const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

 if(!user || !matches){
    return res.status(401).json({error: 'Invalid email or password'});
 }
    await sendTokens(res, user);
}

export async function me(req,res){
const user = await User.findById(req.user.id);
if(!user) return res.status(404).json({error: 'User not found'});
res.json({id: user.id, name: user.name, email: user.email, role: user.role});
}

export async function refresh(req, res){
    const token = req.cookies.refreshToken;
    if(!token) return res.status(401).json({ error: 'Login Required'});
    const tokenHash = hashToken(token);

    //find and revoke in one operation so a token cant be used twice
    const session = await Session.findOneAndUpdate(
        { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
        { revokedAt: new Date() }
    );

    if(!session){
        const used = await Session.findOne({ tokenHash});
        if(used) await Session.updateMany({familyId: used.familyId}, { revokedAt: new Date()});
        return res.status(401).json({ error: 'Login Required'});
    }
    const user = await User.findById(session.userId);
    if(!user) return res.status(401).json({ error: 'Login Required'});
    await sendTokens( res, user, session.familyId);
}

export async function logout(req,res){
    const token = req.cookies.refreshToken;
    if(token){
        await Session.updateOne({ tokenHash: hashToken(token)}, { revokedAt: new Date()});  
    }
    res.clearCookie('refreshToken', cookieOptions);
    res.status(204).end();
}