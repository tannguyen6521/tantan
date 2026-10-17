load('config.js');

function execute() {
    let tabs = [];
    let data = fetchAuthedPage(BASE_URL + "/feed/playlists");
    let playlists = data && data.props ? data.props.playlists : null;

    if (playlists && playlists.length > 0) {
        let max = 10;
        for (let i = 0; i < playlists.length && i < max; i++) {
            tabs.push({
                title: playlists[i].name,
                input: BASE_URL + playlists[i].url,
                script: "playlist_books.js"
            });
        }
        if (playlists.length > max) {
            tabs.push({ title: "Playlist", input: BASE_URL + "/feed/playlists", script: "playlists.js" });
        }
    } else {
        tabs.push({ title: "Playlist", input: BASE_URL + "/feed/playlists", script: "playlists.js" });
    }

    tabs.push({ title: "Mới cập nhật", input: BASE_URL + "/browse", script: "search.js" });
    tabs.push({ title: "Mới đăng", input: BASE_URL + "/browse/newest", script: "search.js" });
    tabs.push({ title: "Trending", input: BASE_URL + "/browse/trending", script: "search.js" });
    tabs.push({ title: "Xem nhiều", input: BASE_URL + "/browse/most-viewed", script: "search.js" });
    tabs.push({ title: "Đánh giá cao", input: BASE_URL + "/browse/top-rated", script: "search.js" });

    return Response.success(tabs);
}
