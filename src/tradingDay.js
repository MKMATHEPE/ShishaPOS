// South African working days run from 07:00 to the next day's 06:59:59.999.
const DAY=86400000;
export function tradingDay(value=new Date()) {
  const date=new Date(value);
  if(!Number.isFinite(+date))throw new Error('Invalid order time.');
  // UTC+2 minus the seven-hour cutoff is UTC-5. SA has no daylight saving.
  return new Date(+date-5*3600000).toISOString().slice(0,10);
}
export function tradingBounds(from,to=from) {
  const start=new Date(`${from}T07:00:00+02:00`);
  const end=new Date(+new Date(`${to}T07:00:00+02:00`)+DAY);
  return {from:start.toISOString(),to:new Date(+end-1).toISOString(),until:end.toISOString()};
}
