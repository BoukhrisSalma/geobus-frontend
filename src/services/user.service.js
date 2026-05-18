import api from './api.client';

const userService = {
    /**
     * Fetch all users (Super Admin only)
     */
    getAllUsers: async () => {
        const response = await api.get('/users');
        return response.data.data;
    },

    /**
     * Update user activation status
     * @param {number} userId 
     * @param {boolean} isActive 
     */
    toggleStatus: async (userId, isActive) => {
        const response = await api.patch(`/users/${userId}/status`, { is_active: isActive });
        return response.data;
    },

    /**
     * Get whitelist emails
     */
    getWhitelist: async () => {
        const response = await api.get('/users/admin/whitelist');
        return response.data.data;
    },

    /**
     * Add an email to the whitelist
     * @param {string} email 
     */
    addToWhitelist: async (email) => {
        const response = await api.post('/users/admin/whitelist', { email });
        return response.data;
    },

    /**
     * Remove an email from the whitelist
     * @param {string} email 
     */
    removeFromWhitelist: async (email) => {
        const response = await api.delete(`/users/admin/whitelist/${email}`);
        return response.data;
    }
};

export default userService;
