const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (n) => usd.format(n);
export const percentOff = (price, compareAt) => Math.round((1 - price / compareAt) * 100);
