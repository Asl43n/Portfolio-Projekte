import {Router} from 'express';
const routes = Router();
routes.get('/broken', () => {throw new Error('Database offline');});
routes.get('/result', (req,res) => res.json({ok:true}));
export default routes;
