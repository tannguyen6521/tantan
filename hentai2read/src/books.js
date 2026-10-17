function playlistBookItems(books) {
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
    return data;
}

function playlistNextPage(books) {
    return books.page < books.lastPage ? (parseInt(books.page, 10) + 1).toString() : "";
}
