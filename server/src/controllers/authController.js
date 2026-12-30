import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { registerSchema } from '../validators/auth.js';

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