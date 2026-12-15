import express from 'express';
import { sendError } from './errors.js';
import taskRoutes from './routes/tasks.js';
import {config} from "./config.js"
import {tasks} from "./store.js"
const BOARD_ORIGIN = 'https://board.example.com';

const app = express();
const port = config.port

// Lets pages on BOARD_ORIGIN call this API from the browser.
app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', BOARD_ORIGIN);

    if (req.method === 'OPTIONS') {
        res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        res.set('Access-Control-Allow-Headers', 'Content-Type');
        return res.status(204).end();
    }
    next();
});

app.use(express.json());

app.use(express.static('public'));

app.use('/api/v1/tasks', taskRoutes);

app.get("/api/v1/labels", (req, res)=> {
    const counts = Object.create(null) // statt {} ;So vermeidet man wohl Konflikte mit geerbten Properties wie constructor oder toString
    
    for(const task of tasks){
        for(const label of new Set(task.labels)){
            // counts[label] = counts[label] ? counts[label ] + 1 : 1
            counts[label] = (counts[label] ?? 0) + 1           
        }
    }

    const result = Object.entries(counts).map(([key, value]) => {return {label: key, count: value} })
                .sort((a, b) => a.label.localeCompare(b.label))

    res.status(200).json(result)
    }
)

// The old paths moved to /api/v1. 308 keeps the method and the body.
app.use('/api/tasks', (req, res) => {
    res.redirect(308, req.originalUrl.replace('/api/', '/api/v1/'));
});

app.get("/health", (req, res)=> {
    res.status(200).json({status: "ok"})
})



// Errors from the routes end here. A body that is not valid JSON is the
// client's mistake (400); anything else is ours (500).
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return sendError(res, 400, 'invalid_json', 'The body is not valid JSON');
    }
    console.error(err);
    sendError(res, 500, 'server_error', 'Something went wrong');
});

app.listen(port, () => {
    console.log(`Task tracker API on port ${port}`);
});
