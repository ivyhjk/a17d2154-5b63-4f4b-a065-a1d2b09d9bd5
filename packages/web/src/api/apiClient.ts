import HttpClient from './httpClient.js';

const apiClient = new HttpClient(import.meta.env.VITE_API_URL);

export default apiClient;
