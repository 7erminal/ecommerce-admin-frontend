import axios, { type AxiosInstance, type AxiosResponse } from 'axios';
import { API_BASE_URL } from '../src/config/api.config';
import { authService } from '../src/services/authService';

class Api {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to attach access token
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const accessToken = authService.getAccessToken();
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  async POST_FORM_DATA<T = any>(endpoint: string, formData: FormData): Promise<AxiosResponse<T>> {
    const response = await this.axiosInstance.post<T>(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response;
  }

  async POST_<T = any>(endpoint: string, params?: any): Promise<AxiosResponse<T>> {
    const response = await this.axiosInstance.post<T>(endpoint, params);

    return response;
  }

  async GET_<T = any>(endpoint: string): Promise<AxiosResponse<T>> {
    const response = await this.axiosInstance.get<T>(endpoint);

    return response;
  }

  async PUT_<T = any>(endpoint: string, params?: any): Promise<AxiosResponse<T>> {
    const response = await this.axiosInstance.put<T>(endpoint, params);

    return response;
  }

  async DELETE<T = any>(endpoint: string, params?: any): Promise<AxiosResponse<T>> {
    const response = await this.axiosInstance.delete<T>(endpoint, { data: params });

    return response;
  }
}

export default new Api();
