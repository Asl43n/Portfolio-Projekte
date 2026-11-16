import express from 'express';
import { recipes } from './data.js';
import {escapeHtml} from "./html.js"
import {randomUUID} from "node:crypto"
import router, { loadRecipes }from './routes/recipes.js'
import reviewRouter from './routes/reviews.js'
import {dayOfYear} from './day-of-year.js'


const app = express();

app.get('/search', async(req,res)=>{
    const word = req.query.q ?? ''
    const recipes = await loadRecipes()
    const matches = recipes.filter(recipe => recipe.title.toLowerCase().includes(word.toLowerCase()))
    const resultHtml = (word !== "" && matches.length === 0) ? "No recipes found" : matches
                    .map(match => `<li><a href="/recipes/${match.id}">${escapeHtml(match.title)}</a></li>`).join("");

    res.send(`<form action="/search" method="get">
                    <input type="text" name="q" value="${escapeHtml(word)}">
                    <button type="submit">Search</button>
                </form>
            ${resultHtml}`)
})

app.get('/api/today', async (req,res)=>{
    const dOY = dayOfYear(req.query.date)

    if(dOY === null){
        res.status(400).json({error: "Use a date like 2026-03-01"})
    }
    
    const recipes = await loadRecipes()
    res.json(recipes[dOY % recipes.length])
   
})

app.use((req,res,next)=>{
    res.set("X-Request-Id", randomUUID())
    next()
})

app.use((req,res,next)=>{
    console.log(`${req.method} ${req.url}`);
    next()
})
app.use(express.json()) //app.use(express.json()) puts a JSON body in req.body
// here was the mount before
app.use(express.static('public')) // access/loading to certain files 

app.get('/', (req, res) => {
    let list = recipes.map(recipe => `<li><a href="/recipes/${recipe.id}">${escapeHtml(recipe.title)}</a></li>`).join("")
    res.send(`<link rel="stylesheet" href="/style.css"> <h1>Recipe Box</h1><ul>${list}</ul>`);
});

// type('text') sends plain text, so each title shows on its own line.
app.get('/recipes', (req, res) => {
    const { tag } = req.query;
    const list = tag ? recipes.filter((recipe) => recipe.tags.includes(tag)) : recipes;
    res.type('text').send(list.map((recipe) => recipe.title).join('\n'));
});

app.get('/recipes/:id', (req, res) => {
    const recipe = recipes.find((r) => r.id === Number(req.params.id));
    if (!recipe) {
        res.status(404).send('No such recipe');
        return;
    }
    res.send(recipe.title);
});

app.use('/api/recipes', router) // router path mount 
app.use('/api/recipes/:id/reviews', reviewRouter) // mount for reviews

app.get("/menu", (req,res)=>{ //old
    res.redirect(301, "/recipes")
})
app.get("/menu/:id", (req,res)=> { //old
    res.redirect(301, `/recipes/${req.params.id}`)
})

app.get('/about', (req, res) => {
    res.send('Recipe Box collects family recipes.');
});



app.use((req,res)=>{ // 404 handler
    if(req.path.startsWith("/api/")){
        res.status(404).json({error: "Not found"})
    }
    res.status(404).send(`<h1>Page not found</h1><div><a href= '/'> Home</div>`)
})

app.use((err, req, res, next)=>{ // error handler
    console.error(err)
    res.status(500).json({error: "Something went wrong"})
})

app.listen(3000, () => {
    console.log('Recipe Box is running on port 3000');
});


