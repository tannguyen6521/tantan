load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = pageProps(response.text());
    if (!props || !props.book) return Response.error("Không đọc được thông tin truyện");

    let book = props.book;
    let groups = book.groups || [];
    let artists = [];
    let genres = [];
    for (let i = 0; i < groups.length; i++) {
        let group = groups[i];
        let tags = group.tags || [];
        for (let j = 0; j < tags.length; j++) {
            if (group.type === "artist") {
                artists.push(tags[j].name);
            } else {
                genres.push({ title: tags[j].name, input: BASE_URL + tags[j].url, script: "search.js" });
            }
        }
    }

    let tags = [];
    let bookTags = book.tags || [];
    for (let k = 0; k < bookTags.length; k++) {
        tags.push({ title: bookTags[k].name, input: BASE_URL + bookTags[k].url, script: "search.js" });
    }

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
        tags: tags,
        genres: genres,
        suggests: [],
        reviews: [],
        comments: []
    });
}
