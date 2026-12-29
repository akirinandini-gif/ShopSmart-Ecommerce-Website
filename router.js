
export function getRoute() {
    const hash = window.location.hash || "#/";

    const parts = hash.slice(1).split("/").filter(Boolean);

    if (parts.length === 0) {
        return { page: "home" };
    }

    if (parts[0] === "cart") {
        return { page: "cart" };
    }

    if (parts[0] === "product" && parts[1]) {
        return {
            page: "product",
            id: parts[1]
        };
    }

    return { page: "notfound" };
}
