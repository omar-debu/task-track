const API_BASE_URL = 'http://localhost:8000/api';

class AuthService {
    constructor() {
        this.token = localStorage.getItem('auth_token');
    }

    // Set auth token
    setToken(token) {
        this.token = token;
        localStorage.setItem('auth_token', token);
    }

    // Get auth token
    getToken() {
        return this.token;
    }

    // Remove auth token
    removeToken() {
        this.token = null;
        localStorage.removeItem('auth_token');
    }

    // Get auth headers
    getAuthHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`,
        };
    }

    // Register user
    async register(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Erreur lors de l\'inscription');
            }

            if (data.success && data.data.token) {
                this.setToken(data.data.token);
            }

            return data;
        } catch (error) {
            console.error('Register error:', error);
            throw error;
        }
    }

    // Login user
    async login(credentials) {
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Erreur lors de la connexion');
            }

            if (data.success && data.data.token) {
                this.setToken(data.data.token);
            }

            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    // Logout user
    async logout() {
        try {
            const response = await fetch(`${API_BASE_URL}/logout`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();

            if (response.ok) {
                this.removeToken();
            }

            return data;
        } catch (error) {
            console.error('Logout error:', error);
            this.removeToken(); // Remove token even if request fails
            throw error;
        }
    }

    // Get current user
    async getCurrentUser() {
        try {
            const response = await fetch(`${API_BASE_URL}/user`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Erreur lors de la récupération des données utilisateur');
            }

            return data;
        } catch (error) {
            console.error('Get current user error:', error);
            throw error;
        }
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token;
    }
}

export default new AuthService(); 