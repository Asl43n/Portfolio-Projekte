// The tasks live in memory until section 4 brings a database.
export const tasks = [
    { id: 1, title: 'Write the project brief', done: true, createdAt: '2026-03-02T09:00:00.000Z', labels: ["office"] },
    { id: 2, title: 'Book the meeting room', done: false, createdAt: '2026-03-03T10:30:00.000Z', labels: ["office"] },
    { id: 3, title: 'Send the invoice', done: false, createdAt: '2026-03-04T14:15:00.000Z', labels: ["money"] },
];

let lastId = tasks.length;

// The id for the next new task: 4, then 5, and so on.
export const nextId = () => {
    lastId += 1;
    return lastId;
};
