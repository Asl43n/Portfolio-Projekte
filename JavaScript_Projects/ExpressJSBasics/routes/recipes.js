import express from 'express';
import {readFile, writeFile} from 'node:fs/promises'

export async function loadRecipes(){
    const text = JSON.parse(await readFile("data/recipes.json", "utf8"))
    return text
}

const router = express.Router();
// Every tag, once, in alphabetical order.
router.get('/tags', async (req, res) => {
    const recipes = await loadRecipes()
    const tags = new Set(recipes.flatMap((recipe) => recipe.tags));
    res.json([...tags].sort());
});


// Inside a router, paths are relative to where it is mounted.
router.get('/', async (req, res) => {
    const recipes = await loadRecipes()
    res.json(recipes);
});

router.post('/', async (req,res)=>{
    const recipes = await loadRecipes()
    const {title} = req.body
    if(!title){
        res.status(400).json({"error": "A recipe needs a title"})
        return
    }
    const {tags} = req.body ?? []
    const id = recipes.length + 1 
    recipes.push({"id": id, "title": title, "tags": tags})
    await writeFile('data/recipes.json', JSON.stringify(recipes))
    res.status(201).json(recipes[id-1])
})

router.get('/:id', async (req, res) => {
    const recipes = await loadRecipes()
    const recipe = recipes.find((r) => r.id === Number(req.params.id));
    if (!recipe) {
        res.status(404).json({ error: 'No such recipe' });
        return;
    }
    res.json(recipe);
});

router.get('/:id/scale', async (req, res)=> {
    const recipes = await loadRecipes()
    const { id } = req.params
    const recipe = recipes.find((r)=> r.id === Number(id))
    const scale = Number(req.query.by)
    
    if(!recipe){
        return res.status(404).json({error: "No such recipe"})
    }
    if(Number.isNaN(scale) || scale <= 0){
        return res.status(400).json({error: "Scale by a positive number"})
    }
    if(!recipe.servings){
        throw new Error(`Recipe ${id} has no servings`)
    }
   
    res.json({title: recipe.title, servings: recipe.servings * Number(scale)})

})


export default router;
