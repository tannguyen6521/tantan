load('config.js');

function execute(url, page) {
    url = normalizeUrl(url);
    page = page || "1";

    let fetchUrl = url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    let response = fetch(fetchUrl);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = pageProps(response.text());
    if (!props || !props.books) return Response.error("Không đọc được playlist");

    let books = props.books;
    let list = books.data || [];
    let data = [];
    for (let i = 0; i < list.length; i++) {
        let b = list[i];
        let info = [];
        if (b.typeLabel) info.push(b.typeLabel);
        if (b.chapters) info.push(b.chapters + " chương");
        if (b.readAgo) info.push("Đã mở " + b.readAgo);
        data.push({
            name: b.title,
            cover: b.cover,
            link: BASE_URL + b.url,
            description: info.join(" • "),
            tag: b.isNew ? "New" : (b.isHot ? "Hot" : "")
        });
    }

    let next = books.page < books.lastPage ? (parseInt(books.page, 10) + 1).toString() : "";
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
    return Response.success(data, next);
}
