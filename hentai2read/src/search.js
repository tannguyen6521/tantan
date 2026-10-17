load('config.js');

function addPage(url, page) {
    if (page === "1") return url;
    // Tag/artist/category pages paginate by path: /most-viewed/page-2
    if (/\/(artist|content|category|parody|character|language|publisher|browse)(\/|$)/.test(url)) {
        let base = url.replace(/[?#].*$/, "").replace(/\/page-\d+$/, "").replace(/\/$/, "");
        return base + "/page-" + page;
    }
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
}

function bookItems(books) {
    let items = [];
    for (let i = 0; i < books.length; i++) {
        let b = books[i];
        let info = [];
        if (b.typeLabel) info.push(b.typeLabel);
        if (b.chapters) info.push(b.chapters + " chương");
        if (b.pageCount) info.push(b.pageCount + " trang");
        items.push({
            name: b.title,
            cover: b.cover,
            link: BASE_URL + b.url,
            description: info.join(" • "),
            tag: b.isNew ? "New" : (b.isHot ? "Hot" : "")
        });
    }
    return items;
}

function execute(query, page) {
    query = query || "";
    page = page || "1";

    let url;
    if (query.indexOf("http") === 0) {
        url = query;
    } else if (query.indexOf("/") === 0) {
        url = BASE_URL + query;
    } else {
        url = BASE_URL + "/search?q=" + encodeURIComponent(query);
    }

    let response = fetch(addPage(url, page));
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = pageProps(response.text());
    if (!props || !props.books) return Response.error("Không đọc được danh sách truyện");

    let books = props.books;
    let next = books.page < books.lastPage ? (parseInt(books.page, 10) + 1).toString() : "";

    return Response.success(bookItems(books.data || []), next);
}
