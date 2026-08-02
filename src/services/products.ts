import { createService, FIREBASE_COLLECTIONS, DOC_IDS } from "@/services/firestore";
import type { Product, Category } from "@/types";
import { productSchema, categorySchema } from "@/lib/validation";

export const productService = createService<Product>(FIREBASE_COLLECTIONS.products);
export const categoryService = createService<Category>(FIREBASE_COLLECTIONS.categories);

export const productSchemaForForm = productSchema;
export const categorySchemaForForm = categorySchema;

export { FIREBASE_COLLECTIONS, DOC_IDS };
