load('config.js');

function execute() {
    return Response.success([
        { title: "Playlist", input: BASE_URL + "/feed/playlists", script: "playlists.js" },
        { title: "Favorites", input: "", script: "favorites.js" },
        { title: "History", input: BASE_URL + "/feed/history", script: "playlist_books.js" },
        { title: "Mới cập nhật", input: BASE_URL + "/browse", script: "search.js" },
        { title: "Mới đăng", input: BASE_URL + "/browse/newest", script: "search.js" },
        { title: "Trending", input: BASE_URL + "/browse/trending", script: "search.js" },
        { title: "Xem nhiều", input: BASE_URL + "/browse/most-viewed", script: "search.js" },
        { title: "Đánh giá cao", input: BASE_URL + "/browse/top-rated", script: "search.js" }
    ]);
}
