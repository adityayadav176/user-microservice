import {Router} from "express";
import { verifyJWT } from "../middleware/verifyJwt.middleware.js";
import { createProfile, updateProfile } from "../controller/profile.controller.js";

const router = Router()

router.post("/create", verifyJWT, createProfile);
router.patch("/update", verifyJWT, updateProfile);
export default router;