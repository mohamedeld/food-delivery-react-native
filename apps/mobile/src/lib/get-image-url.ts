const API_URL = 'http://192.168.1.2:3010'
export const getImageUrl = (imageUrl: string | null) => {
    if (!imageUrl) return null;

    if (imageUrl.startsWith("http")) return imageUrl;

    return `${API_URL.replace(/\/$/, "")}/${imageUrl.replace(/^\//, "")}`;
};