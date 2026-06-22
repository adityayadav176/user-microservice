import mongoose, { Schema } from "mongoose";

const userProfileSchema = new Schema({

    userId: {
        type: Schema.Types.ObjectId,
        required: true,
        unique: true,
        ref: "User"
    },

    bio: {
        type: String,
        maxlength: 500,
    },

    headline: String,

    skills: [String],

    projects: [
        {
            title: String,
            description: String,
            githubUrl: String,
            liveUrl: String,
            technologies: [String]
        }
    ],

    experience: [
        {
            company: String,
            position: String,
            startDate: Date,
            endDate: Date,
            description: String
        }
    ],

    education: [
        {
            institute: String,
            degree: String,
            startYear: Number,
            endYear: Number,
        }
    ],

    socialLinks: {
        github: String,
        linkedin: String,
        portfolio: String
    },

    resume: {
        url: String,
        public_id: String
    },

    profileCompletion: {
        type: Number,
        default: 0
    },

    location: {
        city: String,
        country: String,
    }

}, { timestamps: true })

userProfileSchema.index({
    bio: "text",
    headline: "text",
    skills: "text",
    "education.degree": "text",
    "education.institute": "text",
    "location.city": "text",
    "location.country": "text"
});
export const UserProfile = mongoose.model("UserProfile", userProfileSchema);