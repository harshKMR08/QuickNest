import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams
} from "react-router-dom";
import { fetchCatalog } from "./api";
import {
  banners,
  categories,
  getProductById,
  getProductsByCategory,
  orderTimeline,
  quickActions
} from "./data";

const AUTH_STORAGE_KEY = "quicknest-user";
const CART_STORAGE_KEY = "quicknest-cart";

function App() {
  return (
    <BrowserRouter>
      <StoreApp />
    </BrowserRouter>
  );
}

function StoreApp() {
  const [catalog, setCatalog] = useState({
    products: [],
    featuredCollections: []
  });
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCatalog().then((response) => {
      setCatalog({
        products: response.products,
        featuredCollections: response.featuredCollections
      });
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return;
    }

    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, [user]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) {
      return catalog.products;
    }

    return catalog.products.filter((product) =>
      [product.name, product.category, product.description].some((value) =>
        value.toLowerCase().includes(term)
      )
    );
  }, [catalog.products, search]);

  const cartSummary = useMemo(() => {
    return Object.entries(cart).reduce(
      (summary, [productId, quantity]) => {
        const item = getProductById(productId);
        if (!item) {
          return summary;
        }

        summary.count += quantity;
        summary.total += item.price * quantity;
        summary.items.push({ ...item, quantity });
        return summary;
      },
      { count: 0, total: 0, items: [] }
    );
  }, [cart]);

  const addToCart = (productId) => {
    setCart((current) => ({
      ...current,
      [productId]: (current[productId] ?? 0) + 1
    }));
  };

  const updateQuantity = (productId, change) => {
    setCart((current) => {
      const nextQuantity = (current[productId] ?? 0) + change;
      if (nextQuantity <= 0) {
        const nextCart = { ...current };
        delete nextCart[productId];
        return nextCart;
      }

      return { ...current, [productId]: nextQuantity };
    });
  };

  const login = (payload) => {
    setUser({
      name: payload.name,
      phone: payload.phone
    });
  };

  return (
    <div className="app-frame">
      <Header
        cartCount={cartSummary.count}
        search={search}
        setSearch={setSearch}
        user={user}
      />
      <div className="shell-grid">
        <main className="main-column">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  cart={cart}
                  addToCart={addToCart}
                  updateQuantity={updateQuantity}
                  filteredProducts={filteredProducts}
                  featuredCollections={catalog.featuredCollections}
                />
              }
            />
            <Route
              path="/categories"
              element={
                <CategoryPage
                  filteredProducts={filteredProducts}
                  cart={cart}
                  addToCart={addToCart}
                  updateQuantity={updateQuantity}
                />
              }
            />
            <Route
              path="/product/:productId"
              element={
                <ProductPage
                  cart={cart}
                  addToCart={addToCart}
                  updateQuantity={updateQuantity}
                />
              }
            />
            <Route path="/account" element={<AccountPage user={user} onLogin={login} />} />
            <Route path="/checkout" element={<CheckoutPage cartSummary={cartSummary} user={user} />} />
          </Routes>
        </main>
        <CartSidebar
          cartSummary={cartSummary}
          updateQuantity={updateQuantity}
          user={user}
        />
      </div>
    </div>
  );
}

function Header({ cartCount, search, setSearch, user }) {
  const location = useLocation();

  return (
    <header className="topbar">
      <Link className="brand-lockup brand-link" to="/">
        <div className="brand-badge">QuickNest</div>
        <div>
          <p className="eyebrow">Fast delivery across the city</p>
          <h1>Chandigarh</h1>
        </div>
      </Link>

      <label className="search-bar">
        <span>🔎</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search for atta, snacks, milk, medicines..."
        />
      </label>

      <nav className="header-actions">
        <NavLink className={({ isActive }) => `nav-chip${isActive ? " active" : ""}`} to="/">
          Home
        </NavLink>
        <NavLink
          className={({ isActive }) => `nav-chip${isActive ? " active" : ""}`}
          to="/categories"
        >
          Categories
        </NavLink>
        <NavLink
          className={({ isActive }) => `nav-chip${isActive ? " active" : ""}`}
          to="/account"
        >
          {user ? user.name.split(" ")[0] : "Login"}
        </NavLink>
        <Link className="cart-pill" to={location.pathname === "/checkout" ? "/" : "/checkout"}>
          Cart
          <strong>{cartCount}</strong>
        </Link>
      </nav>
    </header>
  );
}

function HomePage({
  cart,
  addToCart,
  updateQuantity,
  filteredProducts,
  featuredCollections
}) {
  const visibleCollections = featuredCollections.map((collection) => ({
    ...collection,
    items: collection.items.filter((item) =>
      filteredProducts.some((product) => product.id === item.id)
    )
  }));

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="hero-chip">QuickNest exclusives</p>
          <h2>QuickNest brings everything you need in one fast and polished grocery app.</h2>
          <p className="hero-text">
            A fuller QuickNest experience with browsing, detail pages, account flow,
            offers and a sticky cart that updates instantly.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to="/categories">
              Browse all aisles
            </Link>
            <Link className="secondary-button" to="/account">
              Join in 30 seconds
            </Link>
          </div>
        </div>

        <div className="hero-grid">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={`/categories?name=${encodeURIComponent(action.category)}`}
              className="quick-card"
            >
              <span className="quick-icon">{action.icon}</span>
              <span>{action.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="offers-row">
        {banners.map((banner) => (
          <article key={banner.title} className={`offer-card offer-${banner.accent}`}>
            <p>{banner.title}</p>
            <span>{banner.detail}</span>
          </article>
        ))}
      </section>

      <section className="category-strip">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/categories?name=${encodeURIComponent(category.title)}`}
            className={`category-card tone-${category.tone}`}
          >
            <p>{category.title}</p>
            <span>{category.subtitle}</span>
          </Link>
        ))}
      </section>

      {visibleCollections.map((section) =>
        section.items.length > 0 ? (
          <ProductShelf
            key={section.title}
            title={section.title}
            items={section.items}
            cart={cart}
            addToCart={addToCart}
            updateQuantity={updateQuantity}
          />
        ) : null
      )}
    </div>
  );
}

function CategoryPage({ filteredProducts, cart, addToCart, updateQuantity }) {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const selectedCategory = query.get("name") || categories[0].title;
  const list = filteredProducts.filter((product) => product.category === selectedCategory);

  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <p className="eyebrow">Store aisles</p>
          <h2>{selectedCategory}</h2>
          <p className="hero-text">
            Shop across curated categories with fast delivery promises and deal-led cards.
          </p>
        </div>
      </section>

      <div className="category-layout">
        <aside className="category-menu">
          {categories.map((category) => (
            <Link
              key={category.id}
              className={`category-menu-item ${
                category.title === selectedCategory ? "is-active" : ""
              }`}
              to={`/categories?name=${encodeURIComponent(category.title)}`}
            >
              <strong>{category.title}</strong>
              <span>{category.subtitle}</span>
            </Link>
          ))}
        </aside>

        <section className="category-results">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Products</p>
              <h3>{list.length} items ready to ship</h3>
            </div>
          </div>
          <div className="product-grid">
            {list.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantity={cart[product.id] ?? 0}
                addToCart={addToCart}
                updateQuantity={updateQuantity}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ProductPage({ cart, addToCart, updateQuantity }) {
  const { productId } = useParams();
  const product = getProductById(productId);
  const related = product ? getProductsByCategory(product.category).filter((item) => item.id !== product.id) : [];

  if (!product) {
    return (
      <section className="page-banner">
        <h2>Product not found</h2>
      </section>
    );
  }

  const quantity = cart[product.id] ?? 0;

  return (
    <div className="page-stack">
      <section className="product-hero">
        <div className="product-image-panel">
          <div className="product-emoji">{product.emoji}</div>
          <span className="product-badge">{product.tag}</span>
        </div>
        <div className="product-detail-panel">
          <p className="eyebrow">{product.category}</p>
          <h2>{product.name}</h2>
          <p className="hero-text">{product.description}</p>
          <div className="product-meta-grid">
            <div>
              <span>Delivery</span>
              <strong>{product.deliveryTime}</strong>
            </div>
            <div>
              <span>Rating</span>
              <strong>{product.rating} / 5</strong>
            </div>
            <div>
              <span>Pack size</span>
              <strong>{product.size}</strong>
            </div>
          </div>
          <div className="product-buy-row">
            <div className="detail-price">
              <strong>Rs {product.price}</strong>
              <span>Rs {product.oldPrice}</span>
            </div>
            {quantity === 0 ? (
              <button className="primary-button" onClick={() => addToCart(product.id)}>
                Add to cart
              </button>
            ) : (
              <div className="quantity-picker">
                <button onClick={() => updateQuantity(product.id, -1)}>-</button>
                <span>{quantity}</span>
                <button onClick={() => updateQuantity(product.id, 1)}>+</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <ProductShelf
        title={`More from ${product.category}`}
        items={related}
        cart={cart}
        addToCart={addToCart}
        updateQuantity={updateQuantity}
      />
    </div>
  );
}

function AccountPage({ user, onLogin }) {
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");

  const submit = (event) => {
    event.preventDefault();
    onLogin({
      name: name || "Guest User",
      phone: phone || "+91 99999 99999"
    });
    navigate("/");
  };

  return (
    <div className="page-stack">
      <section className="auth-card">
        <div className="auth-copy">
          <p className="hero-chip">Account</p>
          <h2>{user ? "Welcome back" : "Login or create your account"}</h2>
          <p className="hero-text">
            Use a simple mocked auth screen here and later swap it with Firebase, Supabase
            or your own backend API.
          </p>
          <ul className="auth-points">
            <li>Saved address ready for one-click checkout</li>
            <li>Order history and smart reorders</li>
            <li>Promotions and wallet-style offers</li>
          </ul>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label>
            Full name
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Ali Khan" />
          </label>
          <label>
            Phone number
            <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98765 43210" />
          </label>
          <button className="primary-button" type="submit">
            Continue
          </button>
        </form>
      </section>
    </div>
  );
}

function CheckoutPage({ cartSummary, user }) {
  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <p className="eyebrow">Checkout</p>
          <h2>{user ? `Delivering to ${user.name}` : "Sign in before checkout"}</h2>
          <p className="hero-text">
            This checkout is front-end only for now, but it is wired like a real order summary screen.
          </p>
        </div>
      </section>

      <section className="checkout-grid">
        <div className="checkout-card">
          <h3>Order summary</h3>
          {cartSummary.items.map((item) => (
            <article key={item.id} className="checkout-item">
              <div>
                <strong>{item.name}</strong>
                <span>{item.quantity} x Rs {item.price}</span>
              </div>
              <strong>Rs {item.quantity * item.price}</strong>
            </article>
          ))}
        </div>
        <div className="checkout-card">
          <h3>Order timeline</h3>
          <div className="timeline-list">
            {orderTimeline.map((step, index) => (
              <div key={step} className="timeline-step">
                <span>{index + 1}</span>
                <strong>{step}</strong>
              </div>
            ))}
          </div>
          <div className="checkout-totals">
            <div>
              <span>Subtotal</span>
              <strong>Rs {cartSummary.total}</strong>
            </div>
            <div>
              <span>Delivery fee</span>
              <strong>{cartSummary.total >= 199 ? "FREE" : "Rs 25"}</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductShelf({ title, items, cart, addToCart, updateQuantity }) {
  return (
    <section className="product-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Curated shelves</p>
          <h3>{title}</h3>
        </div>
      </div>
      <div className="product-grid">
        {items.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            quantity={cart[product.id] ?? 0}
            addToCart={addToCart}
            updateQuantity={updateQuantity}
          />
        ))}
      </div>
    </section>
  );
}

function ProductCard({ product, quantity, addToCart, updateQuantity }) {
  return (
    <article className="product-card">
      <Link className="product-link" to={`/product/${product.id}`}>
        <div className="product-visual">
          <span>{product.emoji}</span>
          <small>{product.tag}</small>
        </div>
        <p className="product-time">{product.deliveryTime}</p>
        <h4>{product.name}</h4>
        <p className="product-size">{product.size}</p>
      </Link>
      <div className="price-row">
        <div>
          <strong>Rs {product.price}</strong>
          <span>Rs {product.oldPrice}</span>
        </div>
        {quantity === 0 ? (
          <button className="add-button" onClick={() => addToCart(product.id)}>
            Add
          </button>
        ) : (
          <div className="quantity-picker">
            <button onClick={() => updateQuantity(product.id, -1)}>-</button>
            <span>{quantity}</span>
            <button onClick={() => updateQuantity(product.id, 1)}>+</button>
          </div>
        )}
      </div>
    </article>
  );
}

function CartSidebar({ cartSummary, updateQuantity, user }) {
  return (
    <aside className="cart-drawer">
      <div className="cart-header">
        <div>
          <p className="eyebrow">Your cart</p>
          <h3>{cartSummary.count ? `${cartSummary.count} items ready` : "Start adding items"}</h3>
        </div>
        <span className="delivery-badge">10 min</span>
      </div>

      <div className="cart-status-banner">
        <strong>{user ? `Delivering for ${user.name}` : "Login for faster checkout"}</strong>
        <span>{cartSummary.total >= 199 ? "You unlocked free delivery." : "Add more to unlock free delivery."}</span>
      </div>

      <div className="cart-items">
        {cartSummary.items.length === 0 ? (
          <div className="empty-cart">
            <p>No items yet</p>
            <span>Add products to see totals, delivery updates and checkout summary.</span>
          </div>
        ) : (
          cartSummary.items.map((item) => (
            <article key={item.id} className="cart-item">
              <div>
                <strong>{item.name}</strong>
                <span>{item.size}</span>
              </div>
              <div className="cart-item-meta">
                <span>Rs {item.price * item.quantity}</span>
                <div className="quantity-picker">
                  <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="bill-card">
        <div>
          <span>Subtotal</span>
          <strong>Rs {cartSummary.total}</strong>
        </div>
        <div>
          <span>Delivery</span>
          <strong>{cartSummary.total >= 199 ? "FREE" : "Rs 25"}</strong>
        </div>
        <Link className="checkout-button" to="/checkout">
          Proceed to checkout
          <strong>
            Rs {cartSummary.total + (cartSummary.total >= 199 || cartSummary.total === 0 ? 0 : 25)}
          </strong>
        </Link>
      </div>
    </aside>
  );
}

export default App;
