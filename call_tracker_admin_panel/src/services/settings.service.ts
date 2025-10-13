import apiClient from '../lib/api-client';
import { API_ENDPOINTS } from '../config/api.config';
import {
    UpdateProfileRequest,
    ChangePasswordRequest,
    SystemSettingsRequest,
    User,
} from '../types/api.types';

export const settingsService = {
    /**
     * Update user profile
     */
    async updateProfile(data: UpdateProfileRequest): Promise<User> {
        const response = await apiClient.put<User>(
            API_ENDPOINTS.SETTINGS.PROFILE,
            data
        );
        return response.data;
    },

    /**
     * Change password
     */
    async changePassword(data: ChangePasswordRequest): Promise<void> {
        await apiClient.post(API_ENDPOINTS.SETTINGS.PASSWORD, data);
    },

    /**
     * Update system settings
     */
    async updateSystemSettings(data: SystemSettingsRequest): Promise<any> {
        const response = await apiClient.put(API_ENDPOINTS.SETTINGS.SYSTEM, data);
        return response.data;
    },

    /**
     * Get system settings
     */
    async getSystemSettings(): Promise<any> {
        const response = await apiClient.get(API_ENDPOINTS.SETTINGS.SYSTEM);
        return response.data;
    },
};
