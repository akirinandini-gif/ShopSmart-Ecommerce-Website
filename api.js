
const API_URL = "https://fakestoreapi.com";

export async function getProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        return await response.json();

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

export async function getProductById(id) {
    try {
        const response = await fetch(`${API_URL}/products/${id}`);

        if (!response.ok) {
            throw new Error("Product not found");
        }

        return await response.json();

    } catch (error) {
        console.error("Product Error:", error);
        throw error;
    }
}
