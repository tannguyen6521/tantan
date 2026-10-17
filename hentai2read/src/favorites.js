load('config.js');
load('books.js');

function favoriteItem() {
    return {
        name: "Chưa có Favorites",
        cover: "",
        link: BASE_URL + "/feed/playlists",
        description: "Tạo playlist trên hentai2read.com",
        tag: ""
    };
}

function notLoggedIn() {
    return Response.success([{
        name: "Chưa đăng nhập",
        cover: "",
        link: BASE_URL + "/login",
        description: "Đăng nhập hentai2read.com để xem Favorites",
        tag: ""
    }]);
}

function findFavorites(props) {
    let list = props.playlists || [];
    let byName = null;
    for (let i = 0; i < list.length; i++) {
        let url = list[i].url || "";
        if (url.indexOf("-favorites") !== -1) return list[i];
        if (!byName && (list[i].name || "").toLowerCase() === "favorites") byName = list[i];
    }
    if (byName) return byName;
    return list.length > 0 ? list[0] : null;
}

function execute(input, page) {
    page = page || "1";

    let index = fetchAuthedPage(BASE_URL + "/feed/playlists");
    if (!index || !index.props) return notLoggedIn();

    let favorites = findFavorites(index.props);
    if (!favorites) return Response.success([favoriteItem()], "");

    let url = BASE_URL + favorites.url;
    let fetchUrl = url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    let response = fetch(fetchUrl);
    if (response.status === 401 || response.status === 403) return notLoggedIn();
    if (!response.ok) return Response.error("HTTP " + response.status);

    let data = pageData(response.text());
    if (data && data.component === "Auth/Sign") return notLoggedIn();
    let props = data ? data.props : null;
    if (!props || !props.books) return Response.error("Không đọc được Favorites");

    let items = playlistBookItems(props.books);
    let next = playlistNextPage(props.books);
    if (items.length === 0) {
        items.push(favoriteItem());
        next = "";
    }
    return Response.success(items, next);
}
