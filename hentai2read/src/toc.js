load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = pageProps(response.text());
    if (!props || !props.chapters) return Response.error("Không tìm thấy danh sách chương");

    let chapters = props.chapters;
    let data = [];
    // The site lists chapters newest-first; the app expects reading order.
    for (let i = chapters.length - 1; i >= 0; i--) {
        let c = chapters[i];
        let name = "Chapter " + c.number;
        if (c.title) name = name + ": " + c.title;
        data.push({
            name: name,
            url: BASE_URL + c.url,
            description: c.date || "",
            lock: c.isMembers === true,
            pay: false
        });
    }

    return Response.success(data);
}
