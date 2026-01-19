import axios from 'axios';

export const axiosInstance = axios.create({
  timeout: 3000, // 3 seconds timeout
});
