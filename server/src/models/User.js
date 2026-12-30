import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: { type:String, required:true, trim:true },
        email: { type:String, required:true, unique:true, lowercase:true, trim:true },
        passwordHash: { type:String, required:true, select: false},
        role: { type:String, enum: ['passenger', 'driver', 'admin'], default:'passenger' },
        isEmailVerified: { type:Boolean, default:false },
    },
    {
     timestamps: true
    }
);

export default mongoose.model('User', userSchema);