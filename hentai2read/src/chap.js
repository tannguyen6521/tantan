load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = pageProps(response.text());
    if (!props || !props.images || props.images.length === 0) return Response.error("Không tìm thấy ảnh");

    return Response.success(props.images);
}
