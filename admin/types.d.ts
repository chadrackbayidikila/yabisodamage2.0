export interface Product { id: string; name: string; category: string; price_xaf: number; available: boolean }
export interface Order { id: string; status: string; total_xaf: number; created_at: string }
export interface Payment { id: string; status: string; amount_xaf: number; reference: string; mode: string }
export interface Statistics { revenue_xaf: number; order_count: number; average_xaf: number; top_products: { name: string; quantity: number }[] }
export interface AdminData {
 listProducts(): Promise<Product[]>;
 createProduct(p: Omit<Product,'id'>): Promise<void>;
 updateProduct(id: string,p: Partial<Omit<Product,'id'>>): Promise<void>;
 deleteProduct(id: string): Promise<void>;
 listOrders(): Promise<Order[]>;
 updateOrderStatus(id: string,status: string): Promise<void>;
 listPayments(): Promise<Payment[]>;
 getStatistics(): Promise<Statistics>;
}