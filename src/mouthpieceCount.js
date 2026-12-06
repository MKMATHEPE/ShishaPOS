export function mouthpieceTotal(full,loose,capacity) {
 if(![50,100].includes(capacity)||![full,loose].every(n=>Number.isInteger(Number(n))&&Number(n)>=0))throw new Error('Enter whole bags and pieces.');
 const total=Number(full)*capacity+Number(loose);
 if(total>10000000)throw new Error('Count is too large.');
 return String(total);
}
