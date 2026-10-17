load('config.js');
load('books.js');

function listPage(books) {
    let data = playlistBookItems(books);
    let next = playlistNextPage(books);
    if (data.length === 0) {
        data.push({
            name: "Playlist trống",
            cover: "",
            link: BASE_URL + "/feed/playlists",
            description: "Chưa có truyện trong playlist này",
            tag: ""
        });
        next = "";
    }
    return { data: data, next: next };
}

function execute(url, page) {
    url = normalizeUrl(url);
    page = page || "1";

    let fetchUrl = url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    let response = fetch(fetchUrl);
    if (response.status === 401 || response.status === 403) return notLoggedIn();
    if (!response.ok) return Response.error("HTTP " + response.status);

    let data = pageData(response.text());
    if (data && data.component === "Auth/Sign") return notLoggedIn();
    let props = data ? data.props : null;
    if (!props || !props.books) return Response.error("Không đọc được playlist");

    let result = listPage(props.books);
    return Response.success(result.data, result.next);
}

function notLoggedIn() {
    return Response.success([{
        name: "Chưa đăng nhập",
        cover: "",
        link: BASE_URL + "/login",
        description: "Đăng nhập hentai2read.com để xem playlist",
        tag: ""
    }]);
}
