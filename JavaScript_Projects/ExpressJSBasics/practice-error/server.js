import routes from './routes.js';
import express from 'express';

const app = express();
app.use(routes);

app.use((err, req, res, next)=>{ 
    console.error(err.message)
    res.status(500).json({error: "Try later"})
    next()
})
app.listen(3000);
