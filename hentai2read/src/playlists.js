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

function execute() {
    let data = fetchAuthedPage(BASE_URL + "/feed/playlists");
    if (!data || !data.props || !data.props.auth) return notLoggedIn();
    return Response.success(playlistItems(data.props), "");
}
