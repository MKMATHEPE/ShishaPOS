const prefix='chill-pipe:stock-count:v1:';
export function readStockCount(storage,ownerId) {
 if(!ownerId)return null;
 const raw=storage.getItem(prefix+ownerId);
 if(!raw)return null;
 const value=JSON.parse(raw);
 if(value.version!==1||value.ownerId!==ownerId||!Array.isArray(value.baseline)||!value.baseline.length||!value.draft||typeof value.draft!=='object'||Array.isArray(value.draft))throw new Error('The saved stock count cannot be restored. Discard it to start again.');
 if(value.baseline.some(row=>!row||typeof row.key!=='string'||typeof row.name!=='string'||!Number.isFinite(row.quantity)||row.quantity<0))throw new Error('The saved stock count is invalid. Discard it to start again.');
 return value;
}
export function writeStockCount(storage,ownerId,record) {
 if(!ownerId)throw new Error('Sign in before saving a stock draft.');
 storage.setItem(prefix+ownerId,JSON.stringify({...record,version:1,ownerId}));
}
export function clearStockCount(storage,ownerId) {if(ownerId)storage.removeItem(prefix+ownerId);}
