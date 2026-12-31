import jwt from 'jsonwebtoken';

export function requireAuth(req,res,next) {
    const [scheme,token] = (req.headers.authorization || '').split(' ');
    if(scheme !== 'Bearer' || !token){
        return res.status(401).json({error: 'Login Required'});
    }
    try{
        const payload = jwt.verify(token,process.env.JWT_ACCESS_SECRET, {algorithms: ['HS256']});
        req.user = { id: payload.sub, role: payload.role};
    }catch{
        return res.status(401).json({error: 'Invalid or expired token'});
    }
    next();
}