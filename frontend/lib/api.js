// Logic for API URL:
// 1. Browser/Client-side: Use public URL (process.env.NEXT_PUBLIC_API_URL or localhost:8000)
// 2. Server-side (SSR / Docker): Use internal Docker container name 'nginx' if available, otherwise default.

const getBaseUrl = () => {
    if (typeof window !== 'undefined') {
        // Client-side (Browser)
        return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    } else {
        // Server-side (Node.js / Docker Container)
        // If we are inside Docker "bandara_frontend", we need to talk to "nginx" container.
        // We assume nginx service name is 'nginx' and port 80 based on docker-compose.
        return 'http://nginx:80/api/v1';
    }
};

const API_URL = getBaseUrl();

const getHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

export async function login(email, password) {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
            const data = await response.json();
            return data;
        } else {
            // Handle non-JSON response (e.g. Nginx 500 HTML)
            const text = await response.text();
            console.error("API Error (Non-JSON):", text);
            return { success: false, message: `Server Error: ${response.status} ${response.statusText}` };
        }
    } catch (error) {
        console.error("Login Fetch Error:", error);
        return { success: false, message: "Network Error: Unable to reach server." };
    }
}

export async function logout() {
    await fetch(`${API_URL}/logout`, {
        method: 'POST',
        headers: getHeaders(),
    });
    localStorage.removeItem('token');
}

export async function getFlights(params = {}) {
    try {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${API_URL}/flights?${queryString}` : `${API_URL}/flights`;
        const response = await fetch(url, {
            headers: getHeaders()
        });

        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
            const data = await response.json();
            if (!response.ok && data.message === 'Unauthenticated.') {
                return { success: false, message: 'Unauthenticated.' };
            }
            return data;
        } else {
            const text = await response.text();
            console.error("API Error (getFlights Non-JSON):", text);
            return { success: false, message: `Server Error: ${response.status} ${response.statusText}` };
        }
    } catch (error) {
        console.error("getFlights Fetch Error:", error);
        return { success: false, message: "Network Error: Unable to connect to API." };
    }
}

export async function getFlightById(id) {
    const response = await fetch(`${API_URL}/flights/${id}`);
    const data = await response.json();
    return data;
}

export async function createFlight(formData) {
    const response = await fetch(`${API_URL}/flights`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(formData),
    });
    const data = await response.json();
    return data;
}

export async function updateFlight(id, formData) {
    const response = await fetch(`${API_URL}/flights/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(formData),
    });
    const data = await response.json();
    return data;
}

export async function deleteFlight(id) {
    const response = await fetch(`${API_URL}/flights/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
    });
    const data = await response.json();
    return data;
}