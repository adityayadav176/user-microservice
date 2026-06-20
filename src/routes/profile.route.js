import {Router} from "express";
import { verifyJWT } from "../middleware/verifyJwt.middleware.js";
import { createProfile, deleteProfile, fetchProfile, updateProfile } from "../controller/profile.controller.js";

const router = Router()

router.post("/create", verifyJWT, createProfile);
router.patch("/update", verifyJWT, updateProfile);
router.delete("/delete", verifyJWT, deleteProfile);
router.get("/me", verifyJWT, fetchProfile);
export default router;