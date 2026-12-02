import type { ExperienceResponse } from "../Experience/experience.types";

export interface ProfileHobbyRequest {
    hobbyText: string;
}

export interface ProfileHobbyResponse {
    profileHobbyID: number;
    hobbyText: string;
}

export interface ProfileInterestRequest {
    interestText: string;
}

export interface ProfileInterestResponse {
    profileInterestID: number;
    interestText: string;
}

export interface ProfileRequest {
    name: string;
    education: string;
}

export interface ProfileResponse {
    profileID: number;
    name: string;
    profilePicLocation: string;
    education: string;
    experience: ExperienceResponse[];
    hobbies: ProfileHobbyResponse[];
    interests: ProfileInterestResponse[];
}