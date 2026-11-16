export function dayOfYear(text) {
    const date = text ? new Date(text) : new Date();
    if (Number.isNaN(date.getTime())) return null;
    return Math.floor((date - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86400000);
}
