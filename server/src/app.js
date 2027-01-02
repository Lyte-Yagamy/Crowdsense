import cookieParser from 'cookie-parser';
import express from 'express' ;
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import dns from 'dns';

dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
])

const app = express();

app.use(express.json()); // reads JSON request bodies

app.use(cookieParser());

app.get('/api/health', (req, res) => {
    const dbUp = mongoose.connection.readyState === 1; //1 = connected
    res.status(dbUp? 200 : 503).json({
        status: dbUp? 'ok' : 'degraded',
        database: dbUp? 'connected' : 'disconnected',
        time: new Date().toISOString(),
    });
});

app.use('/api/auth', authRoutes);

// it runs whenever none of the above routes is matched

app.use((req,res) => {
    res.status(404).json({error: 'Route not found'});
});

//Processing error handling middleware

app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || 500;
    res.status(status).json({
        error: status<500 ? 'Bad request' : 'Something went wrong',
    });
    });

    export default app;