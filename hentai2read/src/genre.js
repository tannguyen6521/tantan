load('config.js');

function execute() {
    let response = fetch(BASE_URL + "/tags");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = pageProps(response.text());
    if (!props) return Response.error("Không đọc được danh sách thể loại");

    let genres = [
        { title: "Doujinshi", input: BASE_URL + "/browse/doujinshi", script: "search.js" },
        { title: "Original", input: BASE_URL + "/browse/original", script: "search.js" },
        { title: "Image sets", input: BASE_URL + "/browse/imageset", script: "search.js" }
    ];

    let wall = props.wall || [];
    for (let i = 0; i < wall.length; i++) {
        genres.push({
            title: wall[i].name,
            input: BASE_URL + wall[i].url,
            script: "search.js"
        });
    }

    return Response.success(genres);
}
