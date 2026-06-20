import {Router} from "express";
import { verifyJWT } from "../middleware/verifyJwt.middleware.js";
import { createProfile } from "../controller/profile.controller.js";

const router = Router()

router.post("/create", verifyJWT, createProfile);

export default router;