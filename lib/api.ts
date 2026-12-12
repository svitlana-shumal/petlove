import axios from 'axios';
import { getApiEnv } from '@/lib/env';

const { NEXT_PUBLIC_API_URL } = getApiEnv();

export const nextServer = axios.create({
  baseURL: `${NEXT_PUBLIC_API_URL}/api`,
  withCredentials: true,
});
