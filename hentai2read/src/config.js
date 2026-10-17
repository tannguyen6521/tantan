let BASE_URL = "https://hentai2read.com";
try {
    if (DOMAIN) {
        BASE_URL = DOMAIN;
    }
} catch (error) {
}

function normalizeUrl(url) {
    return url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
}

// The site is a Laravel/Inertia app: every page embeds the data it rendered as
// JSON inside <script data-page="app">. Lists/details/images are only there, so
// read that payload instead of scraping markup.
function pageData(html) {
    var match = html.match(/<script data-page="app" type="application\/json">([\s\S]*?)<\/script>/);
    if (!match) return null;
    try {
        return JSON.parse(match[1]);
    } catch (error) {
        return null;
    }
}

function pageProps(html) {
    var data = pageData(html);
    return data ? data.props : null;
}

function responseData(response) {
    let text = response.text();
    let data = pageData(text);
    if (data) return data;
    try {
        let json = JSON.parse(text);
        if (json && json.props) return json;
    } catch (error) {
    }
    return null;
}

// Fetch an authenticated Inertia page. Returns the page data (component +
// props) when the session is valid, or null when the user is logged out.
// Falls back to the extension cookie store if the HTTP client has no session.
function fetchAuthedPage(url) {
    try {
        let response = fetch(url);
        if (response.ok) {
            let data = responseData(response);
            if (data && data.props && data.props.auth) return data;
        }
    } catch (error) {
    }

    let cookie = "";
    try {
        cookie = String(localCookie.getCookie() || "");
    } catch (error) {
    }
    if (cookie && cookie.indexOf("=") !== -1) {
        try {
            let retry = fetch(url, { headers: { Cookie: cookie } });
            if (retry.ok) {
                let data = responseData(retry);
                if (data && data.props && data.props.auth) return data;
            }
        } catch (error) {
        }
    }
    return null;
}
