import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../config/api.config';
import { ApiError, ApiResponse } from '../types/api.types';

class ApiClient {
    private client: AxiosInstance;
    private isRefreshing = false;
    private isLoginAttempt = false;
    private failedQueue: Array<{
        resolve: (value?: any) => void;
        reject: (reason?: any) => void;
    }> = [];

    constructor() {
        this.client = axios.create({
            baseURL: API_CONFIG.BASE_URL,
            timeout: API_CONFIG.TIMEOUT,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.setupInterceptors();
    }

    private setupInterceptors() {
        // Request Interceptor
        this.client.interceptors.request.use(
            (config: InternalAxiosRequestConfig) => {
                const token = this.getToken();
                if (token && config.headers) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error: AxiosError) => {
                return Promise.reject(error);
            }
        );

        // Response Interceptor
        this.client.interceptors.response.use(
            (response: AxiosResponse) => {
                return response;
            },
            async (error: AxiosError) => {
                const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

                // Handle 401 Unauthorized - Token expired
                if (error.response?.status === 401 && !originalRequest._retry) {
                    // Check if this is a login attempt
                    const isLoginEndpoint = originalRequest.url?.includes('/auth/login');

                    if (isLoginEndpoint) {
                        // Don't try to refresh token for login attempts
                        return Promise.reject(this.normalizeError(error));
                    }

                    if (this.isRefreshing) {
                        return new Promise((resolve, reject) => {
                            this.failedQueue.push({ resolve, reject });
                        })
                            .then((token) => {
                                if (originalRequest.headers) {
                                    originalRequest.headers.Authorization = `Bearer ${token}`;
                                }
                                return this.client(originalRequest);
                            })
                            .catch((err) => {
                                return Promise.reject(err);
                            });
                    }

                    originalRequest._retry = true;
                    this.isRefreshing = true;

                    const refreshToken = this.getRefreshToken();

                    if (!refreshToken) {
                        this.handleAuthError();
                        return Promise.reject(error);
                    }

                    try {
                        const response = await this.client.post('/auth/refresh', {
                            refreshToken: refreshToken,
                        });

                        const { tokens } = response.data.data;
                        if (tokens?.access?.token) {
                            this.setToken(tokens.access.token);
                            if (tokens?.refresh?.token) {
                                this.setRefreshToken(tokens.refresh.token);
                            }
                        }

                        // Retry all failed requests in queue
                        this.failedQueue.forEach((prom) => prom.resolve(tokens.access.token));
                        this.failedQueue = [];

                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${tokens.access.token}`;
                        }
                        return this.client(originalRequest);
                    } catch (err) {
                        this.failedQueue.forEach((prom) => prom.reject(err));
                        this.failedQueue = [];
                        this.handleAuthError();
                        return Promise.reject(err);
                    } finally {
                        this.isRefreshing = false;
                    }
                }

                // Handle other errors
                return Promise.reject(this.normalizeError(error));
            }
        );
    }

    private normalizeError(error: AxiosError): ApiError {
        if (error.response) {
            const responseData = error.response.data as any;
            return {
                message: responseData?.message || 'An error occurred',
                status: error.response.status,
                errors: responseData?.errors,
            };
        } else if (error.request) {
            return {
                message: 'Network error. Please check your connection.',
                status: 0,
            };
        } else {
            return {
                message: error.message || 'An unexpected error occurred',
                status: 0,
            };
        }
    }

    private handleAuthError() {
        this.clearTokens();
        // Only redirect if not already on login page and not during login attempt
        if (window.location.pathname !== '/login' && !this.isLoginAttempt) {
            window.location.href = '/login';
        }
    }

    public getToken(): string | null {
        return localStorage.getItem(API_CONFIG.TOKEN_KEY);
    }

    public getRefreshToken(): string | null {
        return localStorage.getItem(API_CONFIG.REFRESH_TOKEN_KEY);
    }

    public setToken(token: string): void {
        localStorage.setItem(API_CONFIG.TOKEN_KEY, token);
    }

    public setRefreshToken(token: string): void {
        localStorage.setItem(API_CONFIG.REFRESH_TOKEN_KEY, token);
    }

    public clearTokens(): void {
        localStorage.removeItem(API_CONFIG.TOKEN_KEY);
        localStorage.removeItem(API_CONFIG.REFRESH_TOKEN_KEY);
    }

    public setLoginAttempt(isLogin: boolean): void {
        this.isLoginAttempt = isLogin;
    }

    // HTTP Methods
    public async get<T = any>(url: string, config = {}): Promise<ApiResponse<T>> {
        const response = await this.client.get<ApiResponse<T>>(url, config);
        return response.data;
    }

    public async post<T = any>(url: string, data?: any, config = {}): Promise<ApiResponse<T>> {
        const response = await this.client.post<ApiResponse<T>>(url, data, config);
        return response.data;
    }

    public async put<T = any>(url: string, data?: any, config = {}): Promise<ApiResponse<T>> {
        const response = await this.client.put<ApiResponse<T>>(url, data, config);
        return response.data;
    }

    public async patch<T = any>(url: string, data?: any, config = {}): Promise<ApiResponse<T>> {
        const response = await this.client.patch<ApiResponse<T>>(url, data, config);
        return response.data;
    }

    public async delete<T = any>(url: string, config = {}): Promise<ApiResponse<T>> {
        const response = await this.client.delete<ApiResponse<T>>(url, config);
        return response.data;
    }

    // File Upload
    public async upload<T = any>(url: string, file: File, onProgress?: (progress: number) => void): Promise<ApiResponse<T>> {
        const formData = new FormData();
        formData.append('file', file);

        const response = await this.client.post<ApiResponse<T>>(url, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent: any) => {
                if (onProgress && progressEvent.total) {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onProgress(percentCompleted);
                }
            },
        });
        return response.data;
    }

    // Download File
    public async download(url: string, filename: string): Promise<void> {
        const response = await this.client.get(url, {
            responseType: 'blob',
        });

        const blob = new Blob([response.data]);
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(link.href);
    }

    // Get raw axios instance for advanced use cases
    public getAxiosInstance(): AxiosInstance {
        return this.client;
    }
}

// Create and export singleton instance
export const apiClient = new ApiClient();
export default apiClient;
