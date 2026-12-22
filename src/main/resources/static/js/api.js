/**
 * Sends a request to the server with the logged-in user's token.
 * Sends the user to the login page when the server answers 401.
 *
 * @param url    the path to call, for example "/expenses"
 * @param method the HTTP method, for example "GET" or "POST"
 * @param body   optional object to send as JSON
 * @return the server's response
 */
async function sendRequest(url, method, body) {
    const token = sessionStorage.getItem("token");

    const options = {
        method: method,
        headers: { "Authorization": "Bearer " + token }
    };

    if (body !== undefined) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    if (response.status === 401) {
        logout();
    }
    return response;
}

/**
 * Forgets the token and sends the user to the login page.
 */
function logout() {
    sessionStorage.removeItem("token");
    window.location.href = "login.html";
}