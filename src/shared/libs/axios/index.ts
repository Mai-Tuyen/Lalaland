import { errorInterceptor, requestInterceptor, successInterceptor } from "@/shared/libs/axios/interceptor"
import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios"

const axiosRequestConfig: AxiosRequestConfig = {
  baseURL: import.meta.env.VITE_BASE_URL_API,
  responseType: "json",
  headers: {
    "Access-Control-Allow-Origin": "*"
  }
  // withCredentials: true
}

const api: AxiosInstance = axios.create(axiosRequestConfig)

api.interceptors.request.use(requestInterceptor)
api.interceptors.response.use(successInterceptor, (error) => errorInterceptor(error, api))

export { api }
