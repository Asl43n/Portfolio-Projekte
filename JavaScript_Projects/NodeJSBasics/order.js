// Make these lines print in number order without moving them.
// Wrap them in queueMicrotask and setTimeout instead.
setTimeout(() => console.log('4 timeout later'), 100);
setTimeout(() => console.log('3 timeout'), 0);
queueMicrotask(() => console.log('2 microtask'));
console.log('1 sync');