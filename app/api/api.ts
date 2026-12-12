import axios from "axios";
import { getBackendApiEnv } from '@/lib/env';

const { NEXT_PUBLIC_BACKEND_API_URL: baseURL } = getBackendApiEnv();

export const api = axios.create({
  baseURL: baseURL,
  withCredentials: true,
});
