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

const USERS_STORAGE_KEY = "quicknest-users";
const SESSION_STORAGE_KEY = "quicknest-session";
const CARTS_STORAGE_KEY = "quicknest-carts";
const PHONE_PATTERN = /^\+?\d[\d\s-]{8,14}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function App() {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setShowIntro(false);
    }, 3000);

    return () => window.clearTimeout(timeoutId);
  }, []);

  if (showIntro) {
    return <SplashScreen />;
  }

  return (
    <BrowserRouter>
      <StoreApp />
    </BrowserRouter>
  );
}

function SplashScreen() {
  return (
    <div className="splash-screen" aria-label="QuickNest loading screen">
      <div className="splash-orb splash-orb-left" />
      <div className="splash-orb splash-orb-right" />
      <div className="splash-rings" />
      <div className="splash-content">
        <p className="splash-kicker">Instant delivery reimagined</p>
        <h1 className="splash-title">QuickNest</h1>
        <div className="splash-shine" />
        <p className="splash-tagline">Fresh groceries, bold speed, seamless doorstep comfort.</p>
      </div>
    </div>
  );
}

function StoreApp() {
  const [catalog, setCatalog] = useState({
    products: [],
    featuredCollections: []
  });
  const [accounts, setAccounts] = useState(() => {
    const saved = localStorage.getItem(USERS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  });
  const [activeUserId, setActiveUserId] = useState(() => {
    return localStorage.getItem(SESSION_STORAGE_KEY) ?? "";
  });
  const [cartsByUser, setCartsByUser] = useState(() => {
    const saved = localStorage.getItem(CARTS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : { guest: {} };
  });
  const [search, setSearch] = useState("");

  const user = activeUserId ? accounts[activeUserId] ?? null : null;
  const activeCartKey = user?.id ?? "guest";
  const cart = cartsByUser[activeCartKey] ?? {};

  useEffect(() => {
    fetchCatalog().then((response) => {
      setCatalog({
        products: response.products,
        featuredCollections: response.featuredCollections
      });
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(CARTS_STORAGE_KEY, JSON.stringify(cartsByUser));
  }, [cartsByUser]);

  useEffect(() => {
    if (activeUserId) {
      localStorage.setItem(SESSION_STORAGE_KEY, activeUserId);
      return;
    }

    localStorage.removeItem(SESSION_STORAGE_KEY);
  }, [activeUserId]);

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

  const registerUser = (payload) => {
    const accountId = createAccountId(payload.email, payload.phone);
    const nextUser = {
      id: accountId,
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      address: payload.address
    };

    setAccounts((current) => ({
      ...current,
      [accountId]: nextUser
    }));

    setCartsByUser((current) => ({
      ...current,
      [accountId]: current[accountId] ?? {}
    }));

    return nextUser;
  };

  const loginUser = (payload) => {
    const normalizedPhone = normalizePhone(payload.phone);
    const normalizedEmail = payload.email.trim().toLowerCase();
    const matchedAccount = Object.values(accounts).find((account) => {
      const phoneMatches =
        normalizedPhone && normalizePhone(account.phone) === normalizedPhone;
      const emailMatches =
        normalizedEmail && account.email?.trim().toLowerCase() === normalizedEmail;
      return phoneMatches || emailMatches;
    });

    if (!matchedAccount) {
      return {
        ok: false,
        message: "No registered QuickNest user matched that phone number or email."
      };
    }

    setActiveUserId(matchedAccount.id);
    setCartsByUser((current) => ({
      ...current,
      [matchedAccount.id]: current[matchedAccount.id] ?? {}
    }));

    return { ok: true, user: matchedAccount };
  };

  const logoutUser = () => {
    setActiveUserId("");
  };

  const saveProfile = (payload) => {
    if (!user) {
      return;
    }

    const accountId = user.id;
    const nextUser = {
      id: accountId,
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      address: payload.address
    };

    setAccounts((current) => ({
      ...current,
      [accountId]: nextUser
    }));
  };

  const addToCart = (productId) => {
    setCartsByUser((current) => {
      const activeCart = current[activeCartKey] ?? {};
      return {
        ...current,
        [activeCartKey]: {
          ...activeCart,
          [productId]: (activeCart[productId] ?? 0) + 1
        }
      };
    });
  };

  const updateQuantity = (productId, change) => {
    setCartsByUser((current) => {
      const activeCart = current[activeCartKey] ?? {};
      const nextQuantity = (activeCart[productId] ?? 0) + change;

      if (nextQuantity <= 0) {
        const nextCart = { ...activeCart };
        delete nextCart[productId];
        return {
          ...current,
          [activeCartKey]: nextCart
        };
      }

      return {
        ...current,
        [activeCartKey]: {
          ...activeCart,
          [productId]: nextQuantity
        }
      };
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
            <Route
              path="/register"
              element={<RegistrationPage user={user} onRegister={registerUser} />}
            />
            <Route
              path="/login"
              element={<LoginPage user={user} onLogin={loginUser} hasAccounts={Object.keys(accounts).length > 0} />}
            />
            <Route
              path="/profile"
              element={<ProfilePage user={user} onSave={saveProfile} onLogout={logoutUser} />}
            />
            <Route
              path="/account"
              element={<ProfilePage user={user} onSave={saveProfile} onLogout={logoutUser} />}
            />
            <Route
              path="/cart"
              element={
                <CartPage
                  cartSummary={cartSummary}
                  updateQuantity={updateQuantity}
                  user={user}
                />
              }
            />
            <Route path="/checkout" element={<CheckoutPage cartSummary={cartSummary} user={user} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function Header({ cartCount, search, setSearch, user }) {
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
          className={({ isActive }) => `cart-pill${isActive ? " active" : ""}`}
          to="/cart"
        >
          Cart
          <strong>{cartCount}</strong>
        </NavLink>
        <NavLink
          className={({ isActive }) => `nav-chip${isActive ? " active" : ""}`}
          to={user ? "/profile" : "/register"}
        >
          {user ? "👤" : "Register"}
        </NavLink>
        {!user && (
          <NavLink className={({ isActive }) => `nav-chip${isActive ? " active" : ""}`} to="/login">
            Login
          </NavLink>
        )}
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
            <Link className="secondary-button" to="/register">
              Register in 30 seconds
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
              <strong> Rs {product.price}</strong>
              <p>{product.oldPrice}</p>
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

function RegistrationPage({ user, onRegister }) {
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [errors, setErrors] = useState({});

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validateRegistrationForm({ name, phone, email, address });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const createdUser = onRegister({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim()
    });
    setErrors({});
    navigate("/login", {
      state: {
        successMessage: user
          ? "Profile updated successfully. Please log in again to continue."
          : `${createdUser.name} registered successfully. You can now log in to QuickNest.`
      }
    });
  };

  return (
    <div className="page-stack">
      <section className="auth-card">
        <div className="auth-copy">
          <p className="hero-chip">Registration</p>
          <h2>{user ? "Your QuickNest registration" : "Register your QuickNest account"}</h2>
          <p className="hero-text">
            Fill in your details to continue shopping faster and use this page later with a
            real authentication backend if needed.
          </p>
          <ul className="auth-points">
            <li>Save your delivery address for quick checkout</li>
            <li>Store phone and email details for future backend integration</li>
            <li>Show registration state directly in the navigation bar</li>
          </ul>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label>
            Full name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ali Khan"
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </label>
          <label>
            Phone number
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+91 98765 43210"
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ali@example.com"
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </label>
          <label>
            Address
            <textarea
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="House no, street, area, Chandigarh"
              rows="4"
            />
            {errors.address && <span className="form-error">{errors.address}</span>}
          </label>
          <button className="primary-button" type="submit">
            {user ? "Update registration" : "Register"}
          </button>
          {!user && (
            <Link className="ghost-link auth-inline-link" to="/login">
              Already registered? Login here
            </Link>
          )}
        </form>
      </section>
    </div>
  );
}

function LoginPage({ user, onLogin, hasAccounts }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const successMessage = location.state?.successMessage ?? "";

  const submit = (event) => {
    event.preventDefault();

    if (!phone.trim() && !email.trim()) {
      setError("Enter your registered phone number or email to log in.");
      return;
    }

    if (phone.trim() && !PHONE_PATTERN.test(phone.trim())) {
      setError("Enter a valid phone number.");
      return;
    }

    if (email.trim() && !EMAIL_PATTERN.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    const result = onLogin({ phone, email });

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setError("");
    navigate("/");
  };

  return (
    <div className="page-stack">
      <section className="auth-card">
        <div className="auth-copy">
          <p className="hero-chip">Login</p>
          <h2>{user ? "Log in to continue" : "Login to your QuickNest account"}</h2>
          <p className="hero-text">
            Use the phone number or email that you entered during registration.
          </p>
          <ul className="auth-points">
            <li>Phone or email based quick login</li>
            <li>Works with your saved registration details</li>
            <li>Shows a success message after registration</li>
          </ul>
        </div>
        <form className="auth-form" onSubmit={submit}>
          {successMessage && <div className="form-success">{successMessage}</div>}
          {error && <div className="form-error-box">{error}</div>}
          {!hasAccounts && (
            <div className="form-error-box">
              No user is registered yet. Create an account first, then log in.
            </div>
          )}
          <label>
            Phone number
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+91 98765 43210"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ali@example.com"
            />
          </label>
          <button className="primary-button" type="submit">
            Login
          </button>
          {!user && (
            <Link className="ghost-link auth-inline-link" to="/register">
              New here? Register first
            </Link>
          )}
        </form>
      </section>
    </div>
  );
}

function ProfilePage({ user, onSave, onLogout }) {
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState("");
  const [activeSection, setActiveSection] = useState("orders");

  if (!user) {
    return (
      <div className="page-stack">
        <section className="page-banner">
          <div>
            <p className="eyebrow">Profile</p>
            <h2>Register first to create your profile</h2>
            <p className="hero-text">
              Complete registration before editing profile details.
            </p>
            <Link className="primary-button" to="/register">
              Go to registration
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validateRegistrationForm({ name, phone, email, address });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSavedMessage("");
      return;
    }

    onSave({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim()
    });
    setErrors({});
    setSavedMessage("Profile updated successfully.");
  };

  return (
    <div className="page-stack">
      <section className="account-shell">
        <div className="account-summary">
          <p className="hero-chip">My Account</p>
          <h2>{user.name}</h2>
          <p className="account-detail">{user.phone}</p>
          <p className="account-detail">{user.email}</p>
          <button className="ghost-link account-logout" type="button" onClick={onLogout}>
            Logout
          </button>
        </div>

        <div className="account-panel">
          <div className="account-menu">
            <button
              className={`account-menu-item${activeSection === "orders" ? " is-active" : ""}`}
              onClick={() => setActiveSection("orders")}
              type="button"
            >
              Your Order
            </button>
            <button
              className={`account-menu-item${activeSection === "address" ? " is-active" : ""}`}
              onClick={() => setActiveSection("address")}
              type="button"
            >
              Address
            </button>
            <button
              className={`account-menu-item${activeSection === "payments" ? " is-active" : ""}`}
              onClick={() => setActiveSection("payments")}
              type="button"
            >
              Payment History
            </button>
            <button
              className={`account-menu-item${activeSection === "wallet" ? " is-active" : ""}`}
              onClick={() => setActiveSection("wallet")}
              type="button"
            >
              Wallet
            </button>
            <button
              className={`account-menu-item${activeSection === "profile" ? " is-active" : ""}`}
              onClick={() => setActiveSection("profile")}
              type="button"
            >
              Update Profile
            </button>
          </div>

          <div className="account-content">
            {activeSection === "orders" && (
              <div className="account-card">
                <h3>Your Order</h3>
                <p className="hero-text">
                  No previous orders are stored yet in this local demo. Once checkout history is
                  added, your latest orders will appear here.
                </p>
              </div>
            )}

            {activeSection === "address" && (
              <div className="account-card">
                <h3>Address</h3>
                <p className="hero-text">{address}</p>
                <p className="hero-text">This is the saved delivery address for your account.</p>
              </div>
            )}

            {activeSection === "payments" && (
              <div className="account-card">
                <h3>Payment History</h3>
                <p className="hero-text">
                  Payment history is empty for now. When online payments are connected, completed
                  payment records will show here.
                </p>
              </div>
            )}

            {activeSection === "wallet" && (
              <div className="account-card">
                <h3>Wallet</h3>
                <p className="wallet-balance">Rs 0</p>
                <p className="hero-text">
                  Wallet balance, cashback, and coupon credits can be shown here in a future version.
                </p>
              </div>
            )}

            {activeSection === "profile" && (
              <div className="account-card">
                <h3>Update Profile</h3>
                <form className="auth-form" onSubmit={submit}>
                  {savedMessage && <div className="form-success">{savedMessage}</div>}
                  <label>
                    Full name
                    <input value={name} onChange={(event) => setName(event.target.value)} />
                    {errors.name && <span className="form-error">{errors.name}</span>}
                  </label>
                  <label>
                    Phone number
                    <input value={phone} onChange={(event) => setPhone(event.target.value)} />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </label>
                  <label>
                    Email
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </label>
                  <label>
                    Address
                    <textarea
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      rows="4"
                    />
                    {errors.address && <span className="form-error">{errors.address}</span>}
                  </label>
                  <button className="primary-button" type="submit">
                    Save profile
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function CartPage({ cartSummary, updateQuantity, user }) {
  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <p className="eyebrow">Cart</p>
          <h2>{cartSummary.count ? "Your QuickNest cart" : "Your cart is empty"}</h2>
          <p className="hero-text">
            Review items, update quantities, and continue to checkout when you are ready.
          </p>
        </div>
      </section>
      <div className="cart-page-shell">
        <CartSidebar
          cartSummary={cartSummary}
          updateQuantity={updateQuantity}
          user={user}
          sticky={false}
        />
      </div>
    </div>
  );
}

function CheckoutPage({ cartSummary, user }) {
  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <p className="eyebrow">Checkout</p>
          <h2>{user ? `Delivering to ${user.name}` : "Register before checkout"}</h2>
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
          <strong>Rs {product.price} </strong>
          <span>  {product.oldPrice}</span>
        </div>
        {quantity === 0 ? (
          <button className="add-button" onClick={() => addToCart(product.id)}>
            Add
          </button>
        ) : (
          <div className="quantity-picker">
            <button onClick={() => updateQuantity(product.id, -1)}>-</button>
            <p>{quantity}</p>
            <button onClick={() => updateQuantity(product.id, 1)}>+</button>
          </div>
        )}
      </div>
    </article>
  );
}

function CartSidebar({ cartSummary, updateQuantity, user, sticky = true }) {
  return (
    <aside className={`cart-drawer${sticky ? "" : " cart-drawer-static"}`}>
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
        {!user && <span>Register to save your address and profile details.</span>}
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

function normalizePhone(value) {
  return value.replace(/[^\d+]/g, "");
}

function createAccountId(email, phone) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = normalizePhone(phone.trim());
  return normalizedEmail ? `email:${normalizedEmail}` : `phone:${normalizedPhone}`;
}

function validateRegistrationForm({ name, phone, email, address }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Full name is required.";
  }

  if (!phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_PATTERN.test(phone.trim())) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!address.trim()) {
    errors.address = "Address is required.";
  } else if (address.trim().length < 10) {
    errors.address = "Address should be a little more detailed.";
  }

  return errors;
}
