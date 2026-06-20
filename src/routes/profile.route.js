import {Router} from "express";
import { verifyJWT } from "../middleware/verifyJwt.middleware.js";
import { createProfile, deleteProfile, fetchProfile, specificProfile, updateProfile } from "../controller/profile.controller.js";

const router = Router()

router.post("/create", verifyJWT, createProfile);
router.patch("/update", verifyJWT, updateProfile);
router.delete("/delete", verifyJWT, deleteProfile);
router.get("/me", verifyJWT, fetchProfile);
router.get("/userProfile/:profileId", verifyJWT, specificProfile);
export default router;