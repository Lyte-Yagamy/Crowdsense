import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

await connectDB(); // don't accept the requests untill the database is ready


app.listen(PORT, (error) => {
    if(error) throw error;
    console.log('Server running on http://localhost: ${PORT}');
});
