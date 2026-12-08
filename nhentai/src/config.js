// Shared helpers for the nhentai extension.
// nhentai serves HTML pages behind a Cloudflare JS challenge (plain fetch gets 403),
// but /api/v2/* and the image CDN answer normally — so every script talks to the API.
let BASE_URL = "https://nhentai.net";
let API_URL = BASE_URL + "/api/v2";
try {
    if (API_PROXY) API_URL = API_PROXY;
} catch (error) {
}
let IMG_URL = "https://i.nhentai.net";
let THUMB_URL = "https://t.nhentai.net";

let API_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.9",
    "Referer": BASE_URL + "/"
};

function parseJson(response) {
    if (!response) return null;
    let text = "";
    try {
        text = String(response.text() || "").replace(/^\s+/, "");
    } catch (error) {
        return null;
    }
    if (!text || text.charAt(0) !== "{") return null;
    try {
        return JSON.parse(text);
    } catch (error) {
        return null;
    }
}

function extensionCookie() {
    try {
        return String(localCookie.getCookie() || "");
    } catch (error) {
        return "";
    }
}

function browserJson(url) {
    let browser = null;
    try {
        browser = Engine.newBrowser();
        browser.launch(url, 20000);
        let text = String(browser.callJs("document.body ? document.body.innerText : ''", 5000) || "").replace(/^\s+/, "");
        if (!text || text.charAt(0) !== "{") return null;
        return JSON.parse(text);
    } catch (error) {
        return null;
    } finally {
        if (browser) {
            try {
                browser.close();
            } catch (error) {
            }
        }
    }
}

// GET JSON from the API: normal request -> cookie retry -> WebView challenge fallback.
function fetchJson(url) {
    let data = parseJson(fetch(url, { headers: API_HEADERS }));
    if (data) return data;

    let cookie = extensionCookie();
    if (cookie && cookie.indexOf("=") !== -1) {
        let headers = {
            "User-Agent": API_HEADERS["User-Agent"],
            "Accept": API_HEADERS["Accept"],
            "Accept-Language": API_HEADERS["Accept-Language"],
            "Referer": API_HEADERS["Referer"],
            "Cookie": cookie
        };
        data = parseJson(fetch(url, { headers: headers }));
        if (data) return data;
    }

    return browserJson(url);
}

// Rewrite an incoming url's host to BASE_URL, keeping path/query.
function normalizeUrl(url) {
    return String(url).replace(/^https?:\/\/[^\/]+/, BASE_URL);
}

// Gallery id from any /g/<id>/ url.
function galleryId(url) {
    let m = /\/g\/(\d+)/.exec(String(url));
    return m ? m[1] : "";
}

// API results carry flat english_title/japanese_title; gallery detail carries {english,japanese,pretty}.
function galleryTitle(g) {
    if (g.title) return g.title.pretty || g.title.english || g.title.japanese || "";
    return g.english_title || g.japanese_title || "";
}

function imageUrl(path) {
    return IMG_URL + "/" + String(path).replace(/^\//, "");
}

function thumbUrl(path) {
    return THUMB_URL + "/" + String(path).replace(/^\//, "");
}

// One API gallery -> one vBook list item. `thumbnail` is a string in listings, {path} in detail.
function toListItem(g) {
    let thumb = g.thumbnail && g.thumbnail.path ? g.thumbnail.path : (g.thumbnail || "");
    let desc = [];
    if (g.num_pages) desc.push(g.num_pages + " trang");
    if (g.num_favorites) desc.push(g.num_favorites + " \u2665");
    return {
        name: galleryTitle(g),
        link: BASE_URL + "/g/" + g.id + "/",
        cover: thumbUrl(thumb),
        description: desc.join(" \u00b7 "),
        host: BASE_URL
    };
}

// Fetch one listing endpoint and turn it into a vBook page.
function listResult(api, page) {
    let json = fetchJson(api);
    if (!json) return Response.error("Không tải được dữ liệu (Cloudflare?)");
    let result = json.result || [];
    let data = [];
    for (let i = 0; i < result.length; i++) data.push(toListItem(result[i]));
    let cur = parseInt(page, 10) || 1;
    let next = json.num_pages && cur < json.num_pages ? String(cur + 1) : "";
    return Response.success(data, next);
}
