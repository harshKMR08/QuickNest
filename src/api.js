import { categories, getFeaturedCollectionsFromProducts, products } from "./data";

const wait = (value) =>
  new Promise((resolve) => {
    window.setTimeout(() => resolve(value), 120);
  });

export function fetchCatalog() {
  return wait({
    categories,
    products,
    featuredCollections: getFeaturedCollectionsFromProducts(products)
  });
}

export function fetchProduct(productId) {
  return wait(products.find((product) => product.id === Number(productId)) ?? null);
}
