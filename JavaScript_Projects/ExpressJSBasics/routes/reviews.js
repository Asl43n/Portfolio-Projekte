import express from 'express';
import { recipes } from '../data.js';

// Reviews by recipe id, like { 1: [{ stars: 5, text: 'Lovely' }] }.
const reviews = {};

const hasRecipe = (id) => recipes.some((recipe) => recipe.id === Number(id));

const router = express.Router({mergeParams: true});

// GET / lists a recipe's reviews. POST / adds one.
router.get("/", (req,res)=>{
    const {id} = req.params
    
    if(!hasRecipe(id)){
        res.status(404).json({error: "No such recipe"})
    }
    res.json(reviews[id] ?? [])
})

router.post('/', (req,res)=> {
    const {id} = req.params
    const review = req.body
    reviews[id] = [] 
    if(!hasRecipe(id)){
        res.status(404).json({error: "No such recipe"})
    }
    reviews[id].push(review)
    res.status(201).json(review)
})

export default router;
