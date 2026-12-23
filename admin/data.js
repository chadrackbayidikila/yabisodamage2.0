// Integration contract: replace the adapter with an application-provided data client.
// No network requests or sample records are made by this module.
export const config = { supabaseUrl: "", supabasePublicKey: "" };
export class NotConnected extends Error {}
const unavailable = async () => { throw new NotConnected("Aucune donnée connectée"); };
export const data = {
  listProducts: unavailable, createProduct: unavailable, updateProduct: unavailable, deleteProduct: unavailable,
  listOrders: unavailable, updateOrderStatus: unavailable, listPayments: unavailable,
  getStatistics: unavailable
};