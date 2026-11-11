// Your notes tool starts here.
import { rmSync } from 'node:fs';
import path from 'node:path';
import { formatNote } from './format.js';
import stats from './legacy/stats.cjs';
import store from './store.js';
import pkg from './package.json' with { type: 'json' };


const [command, ...words] = process.argv.slice(2);
const text = words.join(' ');

const noteNumber = (word) => {
    const n = Number(word);
    if (!Number.isInteger(n) || n < 1 || n > store.notes.length) {
        console.error(`No note ${word}`);
        process.exit(1);
    }
    return n;
};

store.on("added", (text, number) => console.log(`Safed note ${number}.`))

if (command === 'add') {
    // store.js should announce each new note. Print Saved note n. from a listener.
    await store.add(text);
} else if (command === 'list') {
    const owner = process.env.NOTES_OWNER ?? 'you';
    console.log(`Notes for ${owner}`);
    if (store.notes.length === 0) {
        console.log('No notes yet');
    }
    const lines = store.notes.map((note, i) => formatNote(i + 1, note));
    if (store.settings.sort === 'newest') {
        lines.reverse();
    }
    lines.forEach((line) => console.log(line));
} else if (command === 'where') {
    const file = path.join(process.cwd(), 'notes.json');
    console.log(file);
    console.log(path.basename(file));
} else if (command === 'stats') {
    console.log(`${store.notes.length} notes, ${stats.countWords(store.notes)} words`);
} else if (command === 'done') {
    const removed = await store.remove(noteNumber(words[0]));
    console.log(`Done: ${removed}`);
} else if (command === 'remind') {
    const note = store.notes[noteNumber(words[0]) - 1];
    let count = 3;
    const timer = setInterval(() => {
        if (count > 0) {
            console.log(count);
            count -= 1;
        } else {
            console.log(note);
            clearInterval(timer);
        }
    }, 200);
} else if (command === 'clear') {
    rmSync('notes.json', { force: true });
    console.log('Deleted notes.json');
} else if (command === "import"){
    let input = ""
    for await (const i of process.stdin){
        input += i
    }
    let lines = input.split("\n").filter((line)=> line != "")
    for (let i of lines) {
        await store.add(i)
    }
    console.log(`Imported ${lines.length} notes.`)
} else if (command === "version"){
    console.log(`${pkg.name} ${pkg.version}`)
} else if (command == "search"){
    let searchWord = words[0].toLowerCase()
    let hit = 0
    store.notes.forEach((note, i) => {
        if(note.toLowerCase().includes(searchWord)){
            console.log(formatNote(i + 1, note))
            hit++
        }
    })
    if (hit === 0){
            console.log(`No notes match ${searchWord}`)
    }
} else if (command === "tags"){
    let notes = store.notes  
    const counts = {}
    for(let el of notes){ 
            if(el.includes('#')){
                let words = el.split(" ")
                for(let word of words){
                    if(word.includes("#")){
                        let tag = word.slice(1)
                        counts[tag] = (counts[tag] ?? 0) + 1
                    }    
                }
            } 
    }
    
    Object.keys(counts).sort().forEach((tag) => console.log(`${tag}: ${counts[tag]}`)) 
    if(Object.keys(counts).length === 0){
        console.log("No tags yet")
    }
}
else {  
    if (command) {  
        console.error(`Unknown command: ${command}`);
    }
    console.error('Usage: node notes.js <command> [words]');
    process.exit(1);
}
