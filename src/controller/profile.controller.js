import { UserProfile } from "../model/profile.model.js";
import { ApiError } from "../utils/apiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiResponse } from "../utils/apiResponse.js"
import mongoose from "mongoose";


const createProfile = asyncHandler(async (req, res) => {
    const { bio, headline, skills, projects, experience, education, socialLinks, location } = req.body;

    const existingProfile = await UserProfile.findOne({
        userId: req.user.userId
    });

    if (existingProfile) {
        throw new ApiError(400, "Profile Already Exists");
    }

    if (!bio || !headline) {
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
        location: location || {},
    })

    return res.status(201)
        .json(
            new ApiResponse(201, profile, "Profile Created Successfully")
        )
})

const updateProfile = asyncHandler(async (req, res) => {
    const { bio, headline, skills, projects, experience, education, socialLinks, location } = req.body || {};

    const userId = req.user.userId;

    if (!userId) {
        throw new ApiError(400, "UnAuthorized Access Denied");
    }

    const updateData = {};

    if (bio !== undefined) updateData.bio = bio;
    if (headline !== undefined) updateData.headline = headline;
    if (skills !== undefined) updateData.skills = skills;
    if (projects !== undefined) updateData.projects = projects;
    if (experience !== undefined) updateData.experience = experience;
    if (education !== undefined) updateData.education = education;
    if (socialLinks !== undefined) updateData.socialLinks = socialLinks;
    if (location !== undefined) updateData.location = location;

    if(Object.keys(updateData).length == 0) {
        throw new ApiError(400, "At Least One Field Are Required To update")
    }

    const profile = await UserProfile.findOneAndUpdate(
        { userId },
        updateData,
        {
            new: true,
            runValidators: true,
        }
    )

    if (!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
        .json(
            new ApiResponse(200, profile, "Profile Updated Successfully")
        )
})

const deleteProfile = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    if(!userId) {
        throw new ApiError(401, "Unauthorized Access Denied");
    }

    const profile = await UserProfile.findOneAndDelete({userId: userId});

    if(!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
    .json(
        new ApiResponse(200, null, "Profile Deleted Successfully")
    )
})

const fetchProfile = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    if(!userId) {
        throw new ApiError(401, "Unauthorized Access Denied");
    }

    const profile = await UserProfile.findOne({userId});

    if(!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
    .json(
        new ApiResponse(200, profile, "Profile Fetched Successfully")
    )
})

const specificProfile = asyncHandler(async (req, res) => {
    const { profileId } = req.params;

    if(!profileId || !mongoose.isValidObjectId(profileId)) {
        throw new ApiError(400, "Invalid ProfileID");
    }

    const profile = await UserProfile.findById(profileId);

    if(!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
    .json(
        new ApiResponse(200, profile, "Profile Fetched Successfully")
    )
})

const addResume = asyncHandler(async (req, res) => {
    
})

const uploadResume = asyncHandler(async (req, res) => {

})

const updateResume = asyncHandler(async (req, res) => {

})

const deleteResume = asyncHandler(async (req, res) => {

})

const searchProfiles = asyncHandler(async (req, res) => {
    
})
export {
    createProfile,
    updateProfile,
    deleteProfile,
    fetchProfile,
    specificProfile
}