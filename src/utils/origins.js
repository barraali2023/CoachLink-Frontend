export const apiOrigin = (process.env.REACT_APP_API_ORIGIN || "http://127.0.0.1:8000").replace(/\/+$/, "");
export const socketOrigin = (process.env.REACT_APP_WS_ORIGIN || apiOrigin.replace(/^http/, "ws")).replace(/\/+$/, "");
