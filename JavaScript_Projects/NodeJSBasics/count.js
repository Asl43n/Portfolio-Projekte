import { readFile } from 'node:fs/promises';

const file = process.argv[2] ?? 'notes.json';

console.log('Reading...');
readFile(file, 'utf8')
    .then((text) => {
        console.log(`${JSON.parse(text).length} notes`);
    })
    .catch(() => {
        console.log('No notes yet');
    })
    .finally(() => {
        console.log('Done');
    });
