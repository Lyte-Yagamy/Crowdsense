import express from 'express' ;

const app = express();

app.use(express.json()); // reads JSON request bodies

app.get('/api/health', (req, res) => {
    res.json({ status: 'okay' , time: new Date().toISOString() });
});

// it runs whenever none of the above routes is matched

app.use((req,res) => {
    res.status(404).json({error: 'Route not found'});
});

//Processing error handling middleware

app.use((err, req, res, next) => {
    console.err(err);
    const status = err.status || 500;
    res.status(status).json({
        error: status<500 ? 'Bad request' : 'Something went wrong',
    });
    });

    export default app;