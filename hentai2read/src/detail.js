load('config.js');

function mostViewed(url) {
    let full = url.indexOf("http") === 0 ? url : BASE_URL + url;
    if (full.indexOf("?") !== -1) return full;
    return full.replace(/\/$/, "") + "/most-viewed";
}

function sortName(label) {
    if (label === "List order") return "Mặc định";
    if (label === "Date added") return "Mới thêm";
    if (label === "Recently updated") return "Mới cập nhật";
    if (label === "Title") return "Tên A-Z";
    if (label === "Most viewed") return "Xem nhiều";
    return label;
}

function sortActions(sorts) {
    let actions = [];
    for (let i = 0; i < (sorts || []).length; i++) {
        actions.push({
            title: "Sắp xếp: " + sortName(sorts[i].label),
            input: BASE_URL + sorts[i].url,
            script: "playlist_books.js"
        });
    }
    return actions;
}

function playlistDetail(props, url) {
    let playlist = props.playlist;
    let owner = props.owner || {};
    let info = [];
    if (playlist.visibility) info.push("<b>Quyền xem:</b> " + playlist.visibility);
    if (props.count !== undefined && props.count !== null) info.push("<b>Số truyện:</b> " + props.count);
    if (playlist.views !== undefined && playlist.views !== null) info.push("<b>Lượt xem:</b> " + playlist.views);
    if (playlist.updated) info.push("<b>Cập nhật:</b> " + playlist.updated);

    let playlistUrl = BASE_URL + playlist.url;
    return Response.success({
        name: playlist.name,
        author: owner.username || "",
        cover: playlist.covers && playlist.covers.length ? playlist.covers[0] : "",
        description: playlist.description || "",
        detail: info.join("<br>"),
        url: playlistUrl,
        type: "comic",
        format: "comic",
        ongoing: true,
        nsfw: true,
        locale: "en",
        tags: [],
        genres: [{ title: "Truyện trong playlist", input: playlistUrl, script: "playlist_books.js" }].concat(sortActions(playlist.sorts)),
        suggests: [],
        reviews: [],
        comments: []
    });
}

function historyDetail(props, url) {
    let owner = props && props.auth ? props.auth.username : "";
    return Response.success({
        name: "Lịch sử đọc",
        author: owner,
        cover: "",
        description: "Truyện bạn đã mở gần đây.",
        detail: "",
        url: url,
        type: "comic",
        format: "comic",
        ongoing: true,
        nsfw: true,
        locale: "en",
        tags: [],
        genres: [{ title: "Lịch sử đọc", input: url, script: "playlist_books.js" }],
        suggests: [],
        reviews: [],
        comments: []
    });
}

function loginDetail(url) {
    return Response.success({
        name: "Chưa đăng nhập",
        author: "",
        cover: "",
        description: "Bạn cần đăng nhập hentai2read.com để xem playlist.",
        detail: "Mở hentai2read.com trong trình duyệt của app, đăng nhập, rồi mở lại tab Playlist.",
        url: url,
        type: "comic",
        format: "comic",
        ongoing: true,
        nsfw: true,
        locale: "en",
        tags: [],
        genres: [],
        suggests: [],
        reviews: [],
        comments: []
    });
}

function feedDetail(props, url) {
    return Response.success({
        name: "Playlist",
        author: props && props.owner ? props.owner : "",
        cover: "",
        description: "Bạn chưa có playlist nào.",
        detail: "Tạo playlist trên hentai2read.com rồi mở lại tab Playlist.",
        url: url,
        type: "comic",
        format: "comic",
        ongoing: true,
        nsfw: true,
        locale: "en",
        tags: [],
        genres: [],
        suggests: [],
        reviews: [],
        comments: []
    });
}

function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let data = pageData(response.text());
    let props = data ? data.props : null;
    if (data && data.component === "Auth/Sign") return loginDetail(url);
    if (data && data.component === "Playlists/Index") return feedDetail(props, url);
    if (data && data.component === "History/Index") return historyDetail(props, url);
    if (data && data.component === "Playlists/Show" && props && props.playlist) return playlistDetail(props, url);
    if (!props || !props.book) return Response.error("Không đọc được thông tin truyện");

    let book = props.book;
    let groups = book.groups || [];
    let artists = [];
    let artistActions = [];
    let groupActions = [];
    for (let i = 0; i < groups.length; i++) {
        let group = groups[i];
        let groupTags = group.tags || [];
        for (let j = 0; j < groupTags.length; j++) {
            if (group.type === "artist") {
                artists.push(groupTags[j].name);
                artistActions.push({
                    title: "Artist: " + groupTags[j].name,
                    input: mostViewed(groupTags[j].url),
                    script: "search.js"
                });
            } else {
                groupActions.push({ title: groupTags[j].name, input: mostViewed(groupTags[j].url), script: "search.js" });
            }
        }
    }

    let genres = [];
    for (let a = 0; a < artistActions.length; a++) genres.push(artistActions[a]);
    let bookTags = book.tags || [];
    for (let k = 0; k < bookTags.length; k++) {
        genres.push({ title: bookTags[k].name, input: mostViewed(bookTags[k].url), script: "search.js" });
    }
    for (let b = 0; b < groupActions.length; b++) genres.push(groupActions[b]);

    let stats = props.stats || {};
    let preview = props.preview || {};
    let info = [];
    if (book.type && book.type.label) info.push("<b>Loại:</b> " + book.type.label);
    if (book.status && book.status.label) info.push("<b>Trạng thái:</b> " + book.status.label);
    if (book.year) info.push("<b>Năm:</b> " + book.year);
    if (preview.pageCount) info.push("<b>Số trang:</b> " + preview.pageCount);
    if (stats.views !== undefined && stats.views !== null) info.push("<b>Lượt xem:</b> " + stats.views);
    if (stats.updated) info.push("<b>Cập nhật:</b> " + stats.updated);
    if (book.alt) info.push("<b>Tên khác:</b> " + book.alt);

    let description = book.description;
    if (!description && props.meta) description = props.meta.description;
    description = description || "";

    return Response.success({
        name: book.title,
        author: artists.join(", "),
        cover: book.cover,
        description: description,
        detail: info.join("<br>"),
        url: props.meta && props.meta.url ? props.meta.url : url,
        type: "comic",
        format: "comic",
        ongoing: !(book.status && book.status.label === "Completed"),
        nsfw: true,
        locale: "en",
        tags: [],
        genres: genres,
        suggests: [],
        reviews: [],
        comments: []
    });
}
