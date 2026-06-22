import { UserProfile } from "../model/profile.model.js";
import { ApiError } from "../utils/apiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiResponse } from "../utils/apiResponse.js"
import mongoose from "mongoose";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import cloudinary from "cloudinary"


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

    if (Object.keys(updateData).length == 0) {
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

    if (!userId) {
        throw new ApiError(401, "Unauthorized Access Denied");
    }

    const profile = await UserProfile.findOneAndDelete({ userId: userId });

    if (!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
        .json(
            new ApiResponse(200, null, "Profile Deleted Successfully")
        )
})

const fetchProfile = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    if (!userId) {
        throw new ApiError(401, "Unauthorized Access Denied");
    }

    const profile = await UserProfile.findOne({ userId });

    if (!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
        .json(
            new ApiResponse(200, profile, "Profile Fetched Successfully")
        )
})

const specificProfile = asyncHandler(async (req, res) => {
    const { profileId } = req.params;

    if (!profileId || !mongoose.isValidObjectId(profileId)) {
        throw new ApiError(400, "Invalid ProfileID");
    }

    const profile = await UserProfile.findById(profileId);

    if (!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
        .json(
            new ApiResponse(200, profile, "Profile Fetched Successfully")
        )
})

const uploadResume = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    if (!userId) {
        throw new ApiError(401, "Unauthorized Access Denied");
    }

    const resumeLocalPath = req.file?.path;

    if (!resumeLocalPath) {
        throw new ApiError(400, "Resume File Is Required");
    }

    const uploadedResume = await uploadOnCloudinary(resumeLocalPath);

    if (!uploadedResume) {
        throw new ApiError(500, "Internal Server Error While Uploading Resume Plz Try Again After Some Time");
    }

    const profile = await UserProfile.findOneAndUpdate(
        { userId },
        {
            resume: {
                url: uploadedResume.secure_url,
                public_id: uploadedResume.public_id
            }
        },
        {
            returnDocument: true
        }
    )

    if (!profile) {
        throw new ApiError(404, "Profile Not Found");
    }

    return res.status(200)
        .json(
            new ApiResponse(200, profile, "Resume Uploaded Successfully")
        )
})

const deleteResume = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    if (!userId) {
        throw new ApiError(401, "Unauthorized Access Denied");
    }

    const profile = await UserProfile.findOne({ userId });

    if (!profile) {
        throw new ApiError(400, "profile Not Found");
    }

    if (!profile?.resume?.public_id) {
        throw new ApiError(404, "Resume Not Found");
    }

    await cloudinary.uploader.destroy(
        profile.resume.public_id,
        {
            resource_type: "raw"
        }
    )

    profile.resume = {
        url: "",
        public_id: ""
    }

    await profile.save()

    return res.status(200)
        .json(
            new ApiResponse(200, {}, "Resume Deleted Successfully")
        )
})

const searchProfiles = asyncHandler(async (req, res) => {
    const { q } = req.query;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (!q?.trim()) {
        throw new ApiError(400, "Search Query Required");
    }

    const result = await UserProfile.aggregate([
        {
            $match: {
                $text: {
                    $search: q
                }
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "user"
            }
        },
        {
            $unwind: "$user"
        },
        {
            $addFields: {
                score: {
                    $meta: "textScore"
                }
            }
        },
        {
            $sort: {
                score: {
                    $meta: "textScore"
                }
            }
        },
        {
            $facet: {
                users: [
                    { $skip: skip },
                    { $limit: limit },
                    {
                        $project: {
                            _id: 1,
                            headline: 1,
                            skills: 1,
                            location: 1,
                            profileCompletion: 1,

                            username: "$user.name",
                            avatar: "$user.avatar"
                        }
                    }
                ],
                metadata: [
                    {
                        $count: "totalItems"
                    }
                ]
            }
        }
    ]);

    const users = result[0].users || [];
    const totalItems = result[0].metadata[0]?.totalItems || 0;
    const totalPages = Math.ceil(totalItems / limit);

    if (page > totalPages && totalItems > 0) {
        throw new ApiError(400, "Page does not exist");
    }

    if (page < 1 || limit < 1) {
        throw new ApiError(400, "Invalid page or limit");
    }

    return res.status(200)
        .json(
            new ApiResponse(
                200,
                {
                    users,
                    pagination: {
                        page,
                        limit,
                        totalItems,
                        totalPages,
                        hasNextPage: page < totalPages,
                        hasPrevPage: page > 1
                    }
                },
                "Users Fetched Successfully"
            )
        )
})

const getProfileById = asyncHandler(async (req, res) => {
    const { profileId } = req.params;

    if(!profileId || !mongoose.isValidObjectId(profileId)) {
        throw new ApiError(400, "Invalid ProfileId")
    }
 
    const profile = await UserProfile.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(profileId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "user"
            }
        },
        {
            $unwind: "$user"
        },
        {
            $project: {
                bio: 1,
                headline: 1,
                skills: 1,
                projects: 1,
                experience: 1,
                education: 1,
                resume: 1,
                location: 1,
                socialLinks: 1,
                profileCompletion: 1,

                username: "$user.name",
                avatar: "$user.avatar",
                email: "$user.email"
            }
        }
    ]);

    if (!profile.length) {
        throw new ApiError(404, "Profile not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            profile[0],
            "Profile fetched successfully"
        )
    );
});
export {
    createProfile,
    updateProfile,
    deleteProfile,
    fetchProfile,
    specificProfile,
    uploadResume,
    deleteResume,
    searchProfiles,
    getProfileById
}