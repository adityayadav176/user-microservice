import { UserProfile } from "../model/profile.model.js";
import {ApiError} from "../utils/apiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiResponse } from "../utils/apiResponse.js"


const createProfile = asyncHandler(async(req, res) => {
    const {bio, headline, skills, projects, experience, education, socialLinks, resume, location} = req.body;

    const existingProfile = await UserProfile.findOne({
        userId: req.user.userId
    });

    if (existingProfile) {
        throw new ApiError(400, "Profile Already Exists");
    }

    if(!bio || !headline) {
        throw new ApiError(400, "Bio and headline are required");
    }

    const profile = UserProfile.create({
        userId: req.user.userId,
        bio,
        headline,
        education: education || [],
        skills: skills || [],
        projects: projects || [],
        experience: experience || [],
        socialLinks: socialLinks || {},
        resume: resume || {},
        location: location || {},
    })

    return res.status(201)
    .json(
        new ApiResponse(201, profile, "Profile Created Successfully")
    )
})

export {
    createProfile
}