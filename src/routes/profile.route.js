import {Router} from "express";
import { verifyJWT } from "../middleware/verifyJwt.middleware.js";
import { createProfile, deleteProfile, deleteResume, fetchProfile, getProfileById, searchProfiles, specificProfile, updateProfile, uploadResume } from "../controller/profile.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router()

router.post("/create", verifyJWT, createProfile);
router.patch("/update", verifyJWT, updateProfile);
router.delete("/delete", verifyJWT, deleteProfile);
router.get("/me", verifyJWT, fetchProfile);
router.get("/userProfile/:profileId", verifyJWT, specificProfile);
router.patch("/resume/upload", verifyJWT, upload.single("resume"), uploadResume);
router.delete("/resume/delete", verifyJWT, deleteResume);
router.get("/search", verifyJWT, searchProfiles);
router.get("/:profileId", verifyJWT, getProfileById);
export default router;