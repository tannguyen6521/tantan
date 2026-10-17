load('config.js');

function notLoggedIn() {
    return Response.success([{
        name: "Chưa đăng nhập",
        cover: "",
        link: BASE_URL + "/login",
        description: "Đăng nhập hentai2read.com để xem playlist của bạn",
        tag: ""
    }]);
}

function readProps(response) {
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

function playlistItems(props) {
    let list = props.playlists || [];
    let data = [];
    for (let i = 0; i < list.length; i++) {
        let p = list[i];
        let info = [];
        if (p.count !== undefined && p.count !== null) info.push(p.count + " truyện");
        if (p.views !== undefined && p.views !== null) info.push(p.views + " lượt xem");
        data.push({
            name: p.name,
            cover: p.covers && p.covers.length ? p.covers[0] : "",
            link: BASE_URL + p.url,
            description: info.join(" • "),
            tag: p.visibility || ""
        });
    }
    if (data.length === 0) {
        data.push({
            name: "Chưa có playlist",
            cover: "",
            link: BASE_URL + "/feed/playlists",
            description: "Tạo playlist trên hentai2read.com",
            tag: ""
        });
    }
    return data;
}

function isLoggedIn(data) {
    return data && data.component !== "Auth/Sign" && data.props && (data.props.auth || data.props.playlists);
}

function execute() {
    let url = BASE_URL + "/feed/playlists";
    let response = fetch(url);
    if (response.status === 401 || response.status === 403) return notLoggedIn();
    if (!response.ok) return Response.error("HTTP " + response.status);

    let data = readProps(response);
    if (isLoggedIn(data)) {
        return Response.success(playlistItems(data.props), "");
    }

    // The app may keep the site session in the extension cookie store instead
    // of the HTTP client's jar; retry with those cookies before giving up.
    let cookie = "";
    try {
        cookie = String(localCookie.getCookie() || "");
    } catch (error) {
    }
    if (cookie && cookie.indexOf("=") !== -1) {
        let retry = fetch(url, { headers: { Cookie: cookie } });
        if (retry.status === 401 || retry.status === 403) return notLoggedIn();
        if (retry.ok) {
            let retryData = readProps(retry);
            if (isLoggedIn(retryData)) {
                return Response.success(playlistItems(retryData.props), "");
            }
        }
    }

    return notLoggedIn();
}
