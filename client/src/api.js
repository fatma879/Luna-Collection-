import axios from "axios"
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })
api.interceptors.request.use((config) => {
const token = localStorage.getItem("luna_token")
console.log("API CALL:", config.url, "| token found:", Boolean(token))
if (token) {
    config.headers.Authorization = `Bearer ${token}`
}
return config
})
export const money = (n) => `${Number(n).toFixed(2)} TND`
export const DELIVERY_FEE = 8
export default api