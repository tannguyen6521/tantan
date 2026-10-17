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
