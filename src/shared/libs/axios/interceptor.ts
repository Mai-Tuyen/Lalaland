import axios, { type AxiosError, type AxiosInstance, type AxiosResponse, type InternalAxiosRequestConfig } from "axios"
import { getLocalStorage, setLocalStorage } from "@/shared/utils/localStorage"
import { toastCatchError } from "@/shared/libs/toast"
export interface ConsoleError {
  status: number
  data: unknown
}

export const requestInterceptor = (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  const token = getLocalStorage("accessToken")
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`)
    config.headers["Access-Control-Allow-Credentials"] = true
  }

  // Only set Content-Type to application/json if it's not already set and data is not FormData
  if (!config.headers["Content-Type"] && !(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json"
  }
  return config
}

export const successInterceptor = (response: AxiosResponse): AxiosResponse => {
  return response
}

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

const logout = () => {
  setLocalStorage("accessToken", "")
  setLocalStorage("refreshToken", "")
  window.location.href = "/auth/login"
}

export const errorInterceptor = async (error: AxiosError, axiosInstance: AxiosInstance): Promise<AxiosResponse> => {
  const originalRequest = error.config as RetryableRequestConfig | undefined

  if (!originalRequest) {
    return Promise.reject(error)
  }

  if (error.response?.status === 401 && !originalRequest?._retry) {
    originalRequest._retry = true // Mark the request as retried to avoid infinite loops.
    try {
      const refreshToken = getLocalStorage<string>("refreshToken") // Retrieve the stored refresh token.
      if (!refreshToken) {
        logout()
        return Promise.reject(error)
      }

      const response = await axios.post(import.meta.env.VITE_AUTH_REFRESH_ENDPOINT ?? "/auth/refresh", { refreshToken })
      const { accessToken, refreshToken: newRefreshToken } = response.data

      // Store the new access and refresh tokens.
      setLocalStorage("accessToken", accessToken)
      if (newRefreshToken) {
        setLocalStorage("refreshToken", newRefreshToken)
      }

      // Update the authorization header with the new access token.
      axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`
      return axiosInstance(originalRequest) // Retry the original request with the new access token.
    } catch (refreshError) {
      // Handle refresh token errors by clearing stored tokens and redirecting to the login page.
      logout()
      return Promise.reject(refreshError)
    }
  }

  if (error?.response?.status !== 401) {
    toastCatchError(error)
  }

  return Promise.reject(error) // For all other errors, return the error as is.
}
