// An older module, written the CommonJS way.
function countWords(notes) {
    return notes.join(' ').split(' ').filter((word) => word !== '').length;
}

module.exports = { countWords };