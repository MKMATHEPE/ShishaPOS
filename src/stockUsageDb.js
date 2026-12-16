import {supabase} from './supabase';
async function movements(table,from,to) {
 const result=[];
 for(let offset=0;;offset+=500) {
  const {data,error}=await supabase.from(table).select('*').gt('recorded_at',from).lte('recorded_at',to).order('recorded_at').order('id').range(offset,offset+499);
  if(error)throw error;
  result.push(...data);if(data.length<500)return result;
 }
}
export async function fetchStockUsage(from,to) {
 const [purchases,receipts,tracking]=await Promise.all([movements('pos_review_stock_movements',from,to),movements('pos_stock_receipts',from,to),supabase.from('pos_review_tracking').select('started_at').eq('id',true).single()]);
 if(tracking.error)throw tracking.error;
 return {movements:purchases,receipts,trackingStart:tracking.data.started_at,complete:true};
}
