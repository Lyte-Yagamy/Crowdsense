import mongoose, { mongo } from "mongoose";

const sessionSchema = new mongoose.Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    tokenHash: {type: String, required: true, unique: true},
    familyId: {type: String, required: true, index: true}, // one per login
    expiresAt: {type: Date, required: true, expires: 0}, // auto-deleted after this
    revokedAt: {type: Date, default: null},
});

export default mongoose.model('Session', sessionSchema);